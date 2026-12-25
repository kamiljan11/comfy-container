import type { ToolsCopy } from "../../../lib/reader/toolsCopy";

/** The hint of the first visit (useHint.ts). */
export function Hint({ w, onAway }: { w: ToolsCopy; onAway: () => void }) {
  return (
    <aside className="rd-notice rd-hint">
      <p>
        {w.hint} <span>{w.hintBack}</span>
      </p>
      <button type="button" onClick={onAway}>
        {w.hintOk}
      </button>
    </aside>
  );
}
