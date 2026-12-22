import json
import sqlite3
import unittest
from pathlib import Path

from pydantic import ValidationError

from app import attempts, db
from app.exams import Exam


class MatchingTest(unittest.TestCase):
    def setUp(self):
        example = Path(__file__).resolve().parents[1] / "examples/match-the-following.json"
        self.data = json.loads(example.read_text(encoding="utf-8"))
        self.question = self.data["questions"][0]

    def test_attempt_and_review(self):
        exam = Exam.model_validate(self.data)
        conn = sqlite3.connect(":memory:")
        self.addCleanup(conn.close)
        conn.row_factory = sqlite3.Row
        conn.executescript(db.SCHEMA)

        attempt = attempts.start(conn, exam)
        question = attempt["questions"][0]
        self.assertEqual(question["matching"], self.question["matching"])
        self.assertNotIn("correct_index", question)
        self.assertNotIn("explanation", question)

        aid = attempt["id"]
        attempts.save_answer(conn, aid, question["id"], "1")
        snapshot = attempts.load(conn, aid)
        attempts.finalize(conn, snapshot, auto=False)
        self.assertEqual(json.loads(snapshot["result"])["review"][0]["outcome"], "correct")
        self.assertEqual(attempts.payload(conn, snapshot)["questions"][0], question)

    def test_ordinary_question_without_lists(self):
        del self.question["matching"]
        self.assertIsNone(Exam.model_validate(self.data).questions[0].matching)

    def test_invalid_lists(self):
        for items in ([], [{"label": "P", "text": "State"}] * 2,
                      [{"label": "P", "text": "State"}, {"label": "Q", "text": " "}]):
            with self.subTest(items=items), self.assertRaises(ValidationError):
                self.question["matching"]["left"] = items
                Exam.model_validate(self.data)
