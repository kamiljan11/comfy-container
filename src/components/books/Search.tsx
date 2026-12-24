import { Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import type { ReaderCopy } from "../../lib/reader/copy";
import type { Hit } from "../../lib/reader/pages";
import { searchBook, type BookInfo } from "../../lib/reader/reader.functions";

/** Finds a word in the whole book; a result opens the chapter at that paragraph. */
export function Search({ book, t, onPick }: { book: BookInfo; t: ReaderCopy; onPick: () => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [error, setError] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(false);
    if (q.trim().length < 2) return setHits(null);
    try {
      setHits(await searchBook({ data: { book: book.key, q } }));
    } catch (err) {
      console.error("[reader] search failed", err);
      setHits(null);
      setError(true);
    }
  }

  return (
    <div className="rd-search" role="search">
      <form onSubmit={onSubmit}>
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            if (!e.target.value) setHits(null);
          }}
          placeholder={t.searchFor}
          aria-label={t.searchFor}
          enterKeyHint="search"
          autoComplete="off"
        />
        <button type="submit">{t.search}</button>
      </form>
      <p className="rd-search-n" role="status">
        {error ? t.searchFailed : hits ? t.found(hits.length) : ""}
      </p>
      {hits && hits.length > 0 && (
        <ul role="list" lang="en">
          {hits.map((h, i) => (
            <li key={i}>
              <Link
                to="/ksiazki/$book/$chapter"
                params={{ book: book.key, chapter: h.id }}
                hash={h.block > 0 ? `b${h.block}` : undefined}
                onClick={onPick}
              >
                <b>{book.pages.find((p) => p.id === h.id)?.short}</b>
                <span>
                  {h.before}
                  <mark>{h.hit}</mark>
                  {h.after}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
