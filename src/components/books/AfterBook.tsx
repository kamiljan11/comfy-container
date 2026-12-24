import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { editionLines } from "../../lib/reader/imprint";
import { CREDITS, EDITION, EXERCISES, type ReaderPage } from "../../lib/reader/pages";
import type { ExerciseGroup } from "../../lib/reader/places";
import type { BookInfo } from "../../lib/reader/reader.functions";
import { Inline } from "./Inline";

/** From this many exercises on a chapter is folded, so that the list stays a list. */
const FOLD = 8;

/** What stands after the author's last words: the exercises, where the pictures come from, the imprint.
 *  Not part of the text, but in its language. */
export function AfterBook({ book, page }: { book: BookInfo; page: ReaderPage }) {
  return (
    <div className="rd-back" lang="en">
      {page.exercises && (
        <Part at={EXERCISES}>
          {page.exercises.map((g) => (
            <ExercisesOf key={g.id} group={g} book={book} />
          ))}
        </Part>
      )}
      {page.sources && (
        <Part at={CREDITS}>
          <Lines lines={page.sources} />
        </Part>
      )}
      <Part at={EDITION}>
        <Lines lines={editionLines(book, !!page.sources)} />
      </Part>
    </div>
  );
}

function Part({ at, children }: { at: { title: string; hash: string }; children: ReactNode }) {
  return (
    <section id={at.hash} aria-labelledby={`${at.hash}-h`}>
      <h2 id={`${at.hash}-h`}>{at.title}</h2>
      {children}
    </section>
  );
}

function Lines({ lines }: { lines: string[] }) {
  return (
    <ul role="list">
      {lines.map((line) => (
        <li key={line}>
          <Inline text={line} />
        </li>
      ))}
    </ul>
  );
}

function ExercisesOf({ group, book }: { group: ExerciseGroup; book: BookInfo }) {
  const list = (
    <ul className="rd-ex" role="list">
      {group.items.map((e) => (
        <li key={e.hash}>
          <Link
            to="/ksiazki/$book/$chapter"
            params={{ book: book.key, chapter: group.id }}
            hash={e.hash}
          >
            {e.title}
            {e.note && <small>{e.note}</small>}
          </Link>
        </li>
      ))}
    </ul>
  );
  if (group.items.length <= FOLD) {
    return (
      <>
        <h3>{group.chapter}</h3>
        {list}
      </>
    );
  }
  return (
    <details>
      <summary>
        <h3>{group.chapter}</h3> <small>{group.items.length}</small>
      </summary>
      {list}
    </details>
  );
}
