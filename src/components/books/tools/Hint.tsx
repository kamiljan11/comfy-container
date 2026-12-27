import type { ToolsCopy } from "../../../lib/reader/toolsCopy";

/** The hint of the first visit (useHint.ts). */
export function Hint({ w, paged, onAway }: { w: ToolsCopy; paged: boolean; onAway: () => void }) {
  return (
    <aside className="rd-notice rd-hint">
      <p>
        {w.hint} {paged ? w.hintPages : w.hintScroll} {!paged && <span>{w.hintBack}</span>}
      </p>
      <button type="button" onClick={onAway}>
        {w.hintOk}
      </button>
    </aside>
  );
}
