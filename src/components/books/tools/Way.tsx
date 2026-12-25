import { Link } from "@tanstack/react-router";
import { memo } from "react";
import type { ReaderCopy } from "../../../lib/reader/copy";
import { nameInBar, sentenceCase } from "../../../lib/reader/flow";
import type { PageInfo } from "../../../lib/reader/pages";
import type { BookInfo } from "../../../lib/reader/reader.functions";
import type { ToolsCopy } from "../../../lib/reader/toolsCopy";

/** The chapter before or after, beside the steps in the bar: a sign, on a wide screen with its name. */
export const Way = memo(function Way({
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
  const full = to.number !== null ? `${to.number}, ${to.title}` : name;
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
        <path d={rel === "next" ? "M7 5l7 7-7 7M17.5 5v14" : "M17 5l-7 7 7 7M6.5 5v14"} />
      </svg>
      <span className="rd-way-name" aria-hidden="true">
        {sentenceCase(name)}
      </span>
    </Link>
  );
});
