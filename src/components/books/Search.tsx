import { Link } from "@tanstack/react-router";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import type { ReaderCopy } from "../../lib/reader/copy";
import { searchHeld } from "../../lib/reader/held";
import { pageName } from "../../lib/reader/copy";
import type { Hit } from "../../lib/reader/pages";
import type { BookInfo } from "../../lib/reader/reader.functions";

/** Finds a word in the whole book; a result opens the chapter at that place, with the word marked. The
 *  field stands above the contents (`children`); found places take their room until it is empty again. */
export function Search({
  book,
  t,
  onPick,
  children,
}: {
  book: BookInfo;
  t: ReaderCopy;
  onPick: () => void;
  children: ReactNode;
}) {
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ q: string; hits: Hit[] } | null>(null);
  const [error, setError] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(false);
    if (q.trim().length < 2) return setFound(null);
    try {
      setFound({ q, hits: await searchHeld(book.key, q) });
      list.current?.scrollTo(0, 0);
    } catch (err) {
      console.error("[reader] search failed", err);
      setFound(null);
      setError(true);
    }
  }

  return (
    <>
      <div className="rd-search" role="search">
        <form onSubmit={onSubmit}>
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              if (!e.target.value) setFound(null);
            }}
            placeholder={t.searchFor}
            aria-label={t.searchFor}
            enterKeyHint="search"
            autoComplete="off"
          />
          <button type="submit">{t.search}</button>
        </form>
        <p className="rd-search-n" role="status">
          {error ? t.searchFailed : found ? t.found(found.hits.length) : ""}
        </p>
      </div>
      <div className="rd-sheet-scroll" ref={list}>
        {found?.hits.length ? (
          <ul className="rd-hits" role="list">
            {found.hits.map((h, i) => {
              const page = book.pages.find((p) => p.id === h.id);
              return (
                <li key={i}>
                  <Link
                    to="/ksiazki/$book/$chapter"
                    params={{ book: book.key, chapter: h.id }}
                    hash={h.block > 0 ? `b${h.block}` : undefined}
                    state={{ find: found.q }}
                    onClick={onPick}
                  >
                    <b lang={page?.kind === "chapter" ? "en" : undefined}>
                      {page && (page.short || pageName(page, t))}
                    </b>
                    <span lang="en">
                      {h.before}
                      <mark>{h.hit}</mark>
                      {h.after}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          children
        )}
      </div>
    </>
  );
}
