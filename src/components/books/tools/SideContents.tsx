import { useEffect, useRef } from "react";
import type { ReaderCopy } from "../../../lib/reader/copy";
import type { Section } from "../../../lib/reader/pages";
import type { BookInfo } from "../../../lib/reader/reader.functions";
import type { ToolsCopy } from "../../../lib/reader/toolsCopy";
import { Contents } from "../Contents";

/** The contents beside the text, where a window is wide enough (reader.css). Quiet: it only follows the
 *  chapter that is read. Folded away it leaves a small button at the same corner. */
export function SideContents({
  book,
  t,
  w,
  here,
  inside,
  read,
  shown,
  onFold,
}: {
  book: BookInfo;
  t: ReaderCopy;
  w: ToolsCopy;
  here: string;
  inside: Section[];
  read: ReadonlySet<string>;
  shown: boolean;
  onFold: (shown: boolean) => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = list.current;
    const now = el?.querySelector("[aria-current], [data-now]");
    if (!el || !now || !shown) return;
    const [a, b] = [el.getBoundingClientRect(), now.getBoundingClientRect()];
    // only when it has gone out of sight, and only the column: the text does not move
    if (b.top < a.top || b.bottom > a.bottom) el.scrollTop += b.top - a.top - a.height / 3;
  }, [here, shown]);
  return (
    <aside className="rd-side-toc" aria-label={t.contents}>
      <button
        type="button"
        className="rd-side-fold"
        aria-expanded={shown}
        onClick={() => onFold(!shown)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={shown ? "M14 6l-6 6 6 6" : "M10 6l6 6-6 6"} />
        </svg>
        {shown ? w.fold : t.contents}
      </button>
      <div className="rd-side-list" ref={list}>
        <Contents
          book={book}
          t={t}
          mark={{ id: here, label: t.here }}
          inside={inside}
          read={read}
        />
      </div>
    </aside>
  );
}
