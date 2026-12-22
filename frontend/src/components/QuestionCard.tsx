import { useLayoutEffect, useRef } from "react";
import { LETTERS, signed } from "../format";
import { K } from "../i18n";
import type { Choice, Marks, Question } from "../types";
import Icon from "./Icon";
import { Combination, isMatching, MatchLists } from "./Matching";
import RichText from "./RichText";

interface Props {
  q: Question;
  index: number;
  marks: Marks;
  sel: Choice | null;
  busy: boolean;
  onSelect: (c: Choice) => void;
  onSave: () => void;
  onLater: () => void;
}

export default function QuestionCard({ q, index, marks, sel, busy, onSelect, onSave, onLater }: Props) {
  const card = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    // Saving a tall question or jumping from the palette can leave the prompt offscreen.
    if (card.current && card.current.getBoundingClientRect().top < 0) {
      card.current.scrollIntoView({ block: "start" });
    }
  }, [q.id]);

  const matching = isMatching(q);
  const OptionText = matching ? Combination : RichText;
  const option = (key: Choice, badge: string, extra?: string) => (
    <button key={String(key)} type="button" role="radio" aria-checked={sel === key}
      className={`opt${sel === key ? " on" : ""}${key === "E" ? " e" : ""}`} onClick={() => onSelect(key)}>
      <span className="badge">{badge}</span>
      <span className="otext">
        {key === "E"
          ? <><b>{K.dec}</b><em className="tag">Option E</em><small>{K.eNote(signed(marks.decline).replace("+", ""))}</small></>
          : <><OptionText content={q.options[key]} />
              {extra && (!matching || extra !== q.options[key]) && <> (<RichText content={extra} />)</>}</>}
      </span>
      <span className="radio">{sel === key && <Icon n="check" size={14} />}</span>
    </button>
  );

  return (
    <section ref={card} className={matching ? "card qcard matching" : "card qcard"}>
      <div className="qtop">
        <span className="qnum">{index + 1}</span>
        <span className="topic">{q.topic_label}</span>
        <span className="marks">
          <em className="c ok">{signed(marks.correct)} {K.right}</em>
          <em className="c bad">{signed(marks.wrong)} {K.wrong}</em>
          <em className="c grey">{signed(marks.blank)} {K.blankShort}</em>
        </span>
      </div>
      <div className="qtext">{!matching && `${index + 1}. `}<RichText content={q.question} /></div>
      {q.question_en && <div className="qen"><RichText content={q.question_en} /></div>}
      {q.matching && <MatchLists lists={q.matching} />}
      {matching && <p className="match-instruction" id="match-instruction">{K.combination}</p>}
      <div className="opts" role="radiogroup" aria-labelledby={matching ? "match-instruction" : undefined}>
        {q.options.map((_, i) => option(i, LETTERS[i], q.options_en[i]))}
        <div className="divider"><span>{K.eDivider}</span></div>
        {option("E", "E")}
      </div>
      <div className="actions">
        <button type="button" className="btn soft" onClick={onLater}><Icon n="bookmark" />{K.later}</button>
        <div className="save">
          <button type="button" className="btn pri" disabled={sel === null || busy} onClick={onSave}>
            {K.save}<Icon n="arrow" />
          </button>
          <p className="lock"><Icon n="lock" size={13} />{K.lockNote}</p>
        </div>
      </div>
      <p className="keys">
        {K.keyboard} <code>{K.keyPick}</code> {K.keyPickT} · <code>Enter</code> {K.keySaveT} · <code>L</code> {K.keyLaterT} · <code>← / →</code> {K.keyMoveT}
      </p>
    </section>
  );
}
