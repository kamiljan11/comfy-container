import { Link } from "@tanstack/react-router";
import type { ReaderCopy } from "../../../lib/reader/copy";
import type { BookInfo } from "../../../lib/reader/reader.functions";
import type { ToolsCopy } from "../../../lib/reader/toolsCopy";
import type { Turn } from "../../../lib/reader/turn";
import { TurnSwitch } from "../pages/PageParts";

/** The line above the text: home, the books, which book and chapter this is, and the menu of the site. It
 *  goes away while one reads on and comes back with the bar below. */
export function TopLine({
  book,
  place,
  t,
  w,
  turn,
  onTurn,
  onMenu,
}: {
  book: BookInfo;
  /** "Chapter 3 of 18". */
  place: string;
  t: ReaderCopy;
  w: ToolsCopy;
  turn: Turn;
  onTurn: (next: Turn) => void;
  onMenu: () => void;
}) {
  const word = /^\D+(?=\d)/.exec(place)?.[0] ?? "";
  return (
    <div className="rd-top">
      {/* a page of its own: moved to by the router the home page often stays at the height of the text */}
      <Link to="/" reloadDocument className="rd-top-home" aria-label={w.home}>
        <img src="/signature.webp" alt="" width={95} height={40} />
      </Link>
      <Link to="/ksiazki" activeOptions={{ exact: true }}>
        {t.shelf}
      </Link>
      <Link
        to="/ksiazki/$book"
        params={{ book: book.key }}
        activeOptions={{ exact: true }}
        className="rd-top-t"
        aria-label={`${book.title}, ${place}`}
      >
        <span lang="en">{book.title}</span>
        <span>
          {/* a phone has room for "3 of 18"; cut short, "Chapter 1…" could be any of ten */}
          {word && <i>{word}</i>}
          {place.slice(word.length)}
        </span>
      </Link>
      <TurnSwitch turn={turn} w={w} onChange={onTurn} />
      <button type="button" className="rd-top-menu" aria-haspopup="dialog" onClick={onMenu}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <span>{w.menu}</span>
      </button>
    </div>
  );
}
