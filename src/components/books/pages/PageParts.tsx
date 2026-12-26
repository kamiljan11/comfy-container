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

/** "Back" and "Next": in the bar at every moment, also when the tools are hidden, and in both ways of reading
 *  (Kamil, 25.12.2026). Among pages they turn one, in the text that scrolls they move it by a screen. */
export function StepButton({
  to,
  w,
  onStep,
}: {
  to: "prev" | "next";
  w: ToolsCopy;
  onStep: (by: 1 | -1) => void;
}) {
  return (
    <button
      type="button"
      className={`rd-step rd-step-${to}`}
      onClick={() => onStep(to === "next" ? 1 : -1)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={ARROW[to]} />
      </svg>
      <span>{to === "next" ? w.stepNext : w.stepBack}</span>
    </button>
  );
}

/** The same, large, beside the pages on a computer. Only for the hand: a keyboard and a screen reader have
 *  the buttons of the bar. */
export function SideArrow({ to, onStep }: { to: "prev" | "next"; onStep: (by: 1 | -1) => void }) {
  return (
    <button
      type="button"
      className={`rd-turn rd-turn-${to}`}
      aria-hidden="true"
      tabIndex={-1}
      // it takes no focus: Space after it has to turn the next page, not to press it again
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => onStep(to === "next" ? 1 : -1)}
    >
      <svg viewBox="0 0 24 24">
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
