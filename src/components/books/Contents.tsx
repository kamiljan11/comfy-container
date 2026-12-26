import { Link } from "@tanstack/react-router";
import type { BookInfo } from "../../lib/reader/reader.functions";
import { pageName, type ReaderCopy } from "../../lib/reader/copy";
import { minutes, type PageInfo, type Section } from "../../lib/reader/pages";
import { Breakable, Inline } from "./Inline";

/** The contents of a book, grouped by part; the same list on the book's page (`deep`) and in the reader. */
export function Contents({
  book,
  t,
  mark,
  deep = false,
  inside,
  read,
  onPick,
}: {
  book: BookInfo;
  t: ReaderCopy;
  mark?: { id: string; label: string };
  /** The headings inside every page too; without it only those of the marked page and the last one. */
  deep?: boolean;
  /** The headings to jump to inside the marked page, when the reader has made a list of its own. */
  inside?: Section[];
  /** Pages read to their end. */
  read?: ReadonlySet<string>;
  onPick?: () => void;
}) {
  const groups: { part: number | null; pages: PageInfo[] }[] = [];
  for (const page of book.pages) {
    const last = groups.at(-1);
    if (last && last.part === page.part) last.pages.push(page);
    else groups.push({ part: page.part, pages: [page] });
  }
  return (
    <div className="rd-toc">
      {groups.map((g, i) => (
        <section key={i}>
          {g.part !== null && (
            <h3 className="rd-toc-part">
              <span>{t.part(g.part)}</span>
              <span lang="en">
                <Inline text={book.parts[g.part - 1]?.title ?? ""} />
              </span>
            </h3>
          )}
          <ul role="list">
            {g.pages.map((p) => {
              const current = mark?.id === p.id;
              const sections = current && inside ? inside : p.sections;
              return (
                <li key={p.id}>
                  <Link
                    to="/ksiazki/$book/$chapter"
                    params={{ book: book.key, chapter: p.id }}
                    onClick={onPick}
                    data-now={current ? "" : undefined}
                  >
                    <span className="rd-toc-n">{p.number}</span>
                    <span className="rd-toc-t">
                      <span lang={p.kind === "chapter" ? "en" : undefined}>
                        <Breakable text={pageName(p, t)} />
                      </span>
                      {current && <em className="rd-toc-mark">{mark.label}</em>}
                      {!current && read?.has(p.id) && (
                        <em className="rd-toc-read">
                          <span aria-hidden="true">✓</span> {t.readDone}
                        </em>
                      )}
                    </span>
                    <span className="rd-toc-m">{t.minutes(minutes(p.words))}</span>
                  </Link>
                  {sections && sections.length > 0 && (deep || current || p.kind === "back") && (
                    <ul className="rd-toc-in" role="list" lang="en">
                      {sections.map((s) => (
                        <li key={s.hash}>
                          <Link
                            to="/ksiazki/$book/$chapter"
                            params={{ book: book.key, chapter: p.id }}
                            hash={s.hash}
                            activeOptions={{ includeHash: true }}
                            onClick={onPick}
                          >
                            {s.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
