import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { ReaderCopy } from "../../../lib/reader/copy";
import type { BookInfo } from "../../../lib/reader/reader.functions";
import type { ToolsCopy } from "../../../lib/reader/toolsCopy";
import { Files } from "../BookPage";

/** What does not fit into the bar, by name. Loaded when "More" is opened for the first time. */
export function MorePanel({
  book,
  t,
  w,
  leftBook,
}: {
  book: BookInfo;
  t: ReaderCopy;
  w: ToolsCopy;
  /** Time to the end of the book, in words. */
  leftBook: string;
}) {
  return (
    <div className="rd-sheet-scroll rd-more">
      <p className="rd-more-left">{w.leftBook(leftBook)}</p>
      <ul role="list">
        <FullScreen w={w} />
        <li>
          <Link to="/ksiazki/$book" params={{ book: book.key }} activeOptions={{ exact: true }}>
            {t.contentsOf(book.edition)}
          </Link>
        </li>
      </ul>
      <h3>{t.files}</h3>
      <Files book={book.key} />
    </div>
  );
}

/** Only where the browser can do it (not on an iPhone). */
function FullScreen({ w }: { w: ToolsCopy }) {
  const [on, setOn] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const read = () => setOn(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", read);
    return () => document.removeEventListener("fullscreenchange", read);
  }, []);
  if (!document.fullscreenEnabled) return null;
  const change = () => {
    const done = on ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    done.catch((err: unknown) => console.warn("[reader] no full screen", err));
  };
  return (
    <li>
      <button type="button" onClick={change}>
        {on ? w.fullEnd : w.full}
      </button>
    </li>
  );
}
