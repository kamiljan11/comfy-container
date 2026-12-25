import type { Turn } from "../../../lib/reader/turn";
import type { ToolsCopy } from "../../../lib/reader/toolsCopy";

/** What does not fit whole on the page lies under these two (reader.css); a tap on them turns the page like
 *  one beside the text. */
export function Covers() {
  return (
    <>
      <div className="rd-over rd-over-top" aria-hidden="true" />
      <div className="rd-over rd-over-end" aria-hidden="true" />
    </>
  );
}

const ARROW = { prev: "M15 5l-7 7 7 7", next: "M9 5l7 7-7 7" } as const;

/** Page back and on: large beside the text on a computer (`beside`), in the bar on a phone. */
export function PageArrow({
  to,
  beside = false,
  w,
  end,
  onTurn,
}: {
  to: "prev" | "next";
  beside?: boolean;
  w: ToolsCopy;
  /** The first page of the book has nothing before it, the last one nothing after. */
  end: boolean;
  onTurn: (by: 1 | -1) => void;
}) {
  return (
    <button
      type="button"
      className={beside ? `rd-turn rd-turn-${to}` : `rd-way rd-way-${to} rd-leaf`}
      aria-label={to === "next" ? w.pageNext : w.pagePrevious}
      aria-disabled={end}
      onClick={() => !end && onTurn(to === "next" ? 1 : -1)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={ARROW[to]} />
      </svg>
    </button>
  );
}

const SIGN: Record<Turn, string> = {
  pages:
    "M12 6C10 4.500 7 4.200 4 4.500v13c3-.3 6 0 8 1.500 2-1.500 5-1.800 8-1.500v-13c-3-.3-6 0-8 1.500zM12 6v13",
  scroll: "M7 4h10v16H7zM10 9h4M10 12h4M10 15h4",
};

/** Pages or scrolling: both words in sight on a computer, two signs on a phone. */
export function TurnSwitch({
  turn,
  w,
  onChange,
}: {
  turn: Turn;
  w: ToolsCopy;
  onChange: (next: Turn) => void;
}) {
  return (
    <div className="rd-switch" role="group" aria-label={w.turn}>
      {(["pages", "scroll"] as const).map((t) => (
        <button key={t} type="button" aria-pressed={turn === t} onClick={() => onChange(t)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={SIGN[t]} />
          </svg>
          <span>{w.turns[t]}</span>
        </button>
      ))}
    </div>
  );
}
