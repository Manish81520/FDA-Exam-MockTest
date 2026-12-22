import type { MatchItem, Matching, Question } from "../types";
import RichText from "./RichText";

function MatchCell({ item }: { item?: MatchItem }) {
  return (
    <td>
      {item && (
        <div className="match-item">
          <span className="match-label">{item.label}</span>
          <div>
            <RichText content={item.text} />
            {item.text_en && <small lang="en">(<RichText content={item.text_en} />)</small>}
          </div>
        </div>
      )}
    </td>
  );
}

export function MatchLists({ lists }: { lists: Matching }) {
  const { left, right, left_title, right_title } = lists;
  return (
    <table className="match-lists">
      <thead>
        <tr>
          <th scope="col">List I{left_title && " · " + left_title}</th>
          <th scope="col">List II{right_title && " · " + right_title}</th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: Math.max(left.length, right.length) }, (_, i) => (
          <tr key={i}>
            <MatchCell item={left[i]} />
            <MatchCell item={right[i]} />
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Only split a full sequence of pairs. Preserve free text and rich markup verbatim.
function pairs(content: string) {
  const parts = content.trim().replace(/\s+/gu, " ").replace(/ ?[-–—] ?/gu, "–").split(/[ ,;]+/u);
  return parts.length > 1 && parts.every((part) => /^[\p{L}\p{M}\d]+–[\p{L}\p{M}\d]+$/u.test(part))
    ? parts : null;
}

export function isMatching(q: Question) {
  // Older uploads can contain a table directly in either language.
  return !!q.matching || (/<table\b/i.test(q.question + q.question_en) && q.options.every(pairs));
}

export function Combination({ content }: { content: string }) {
  const parts = pairs(content);
  if (!parts) return <RichText content={content} />;
  return (
    <span className="match-pairs">
      {parts.map((pair, i) => <span key={i}>{pair}</span>)}
    </span>
  );
}
