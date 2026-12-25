import { Link } from "@tanstack/react-router";
import type { ReaderCopy } from "../../../lib/reader/copy";
import { nameInBar } from "../../../lib/reader/flow";
import type { PageInfo } from "../../../lib/reader/pages";
import type { BookInfo } from "../../../lib/reader/reader.functions";
import type { ToolsCopy } from "../../../lib/reader/toolsCopy";

/** The chapter before or after, always at hand in the bar: an arrow with its number, on a computer its name. */
export function Way({
  book,
  to,
  rel,
  t,
  w,
}: {
  book: BookInfo;
  /** Nothing before the first page and after the last one: the place stays empty. */
  to: PageInfo | undefined;
  rel: "prev" | "next";
  t: ReaderCopy;
  w: ToolsCopy;
}) {
  if (!to) return <span className={`rd-way rd-way-${rel}`} />;
  const name = nameInBar(to, t);
  const full = to.number !== null ? `${name}, ${to.title}` : name;
  return (
    <Link
      className={`rd-way rd-way-${rel}`}
      to="/ksiazki/$book/$chapter"
      params={{ book: book.key, chapter: to.id }}
      rel={rel}
      aria-label={`${rel === "next" ? w.next : w.previous}: ${full}`}
      title={full}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={rel === "next" ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />
      </svg>
      <span className="rd-way-n" aria-hidden="true">
        {to.number}
      </span>
      <span className="rd-way-name" aria-hidden="true">
        {name}
      </span>
    </Link>
  );
}
