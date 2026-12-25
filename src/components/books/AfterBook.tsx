import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { ExerciseGroup } from "../../lib/books/matter";
import type { ReaderCopy } from "../../lib/reader/copy";
import {
  BACK_ID,
  CREDITS,
  EDITION,
  EXERCISES,
  hashOf,
  isCapsName,
  otherBook,
  sentences,
  type ReaderPage,
} from "../../lib/reader/pages";
import type { BookInfo } from "../../lib/reader/reader.functions";
import { Files } from "./BookPage";
import { Inline } from "./Inline";

/** From this many exercises on a chapter is folded, so that the list stays a list. */
const FOLD = 8;

/** The last page of a book. On top a panel of the frame: the book is finished, and what one can do
 *  next. Then the exercises, the author's small print (`children`), where the pictures come from, the
 *  imprint. Only the small print is the author's text; the rest is in its language, but ours. */
export function AfterBook({
  book,
  page,
  t,
  children,
}: {
  book: BookInfo;
  page: ReaderPage;
  t: ReaderCopy;
  children: ReactNode;
}) {
  return (
    <>
      <NextSteps book={book} t={t} exercises={!!page.exercises} />
      {page.exercises && (
        <div className="rd-back" lang="en">
          <Part at={EXERCISES}>
            {page.exercises.map((g) => (
              <ExercisesOf key={g.id} group={g} book={book} />
            ))}
          </Part>
        </div>
      )}
      {children}
      <div className="rd-back" lang="en">
        {page.sources && (
          <Part at={CREDITS}>
            <Lines lines={page.sources} />
          </Part>
        )}
        {page.edition && (
          <Part at={EDITION}>
            <Lines lines={page.edition} />
          </Part>
        )}
      </div>
    </>
  );
}

/** "What next?": the other book, the files, the exercises, the page to pass on. Quiet lines, no offer. */
function NextSteps({ book, t, exercises }: { book: BookInfo; t: ReaderCopy; exercises: boolean }) {
  const other = otherBook(book.key);
  return (
    <section className="rd-end" aria-labelledby="rd-end-h">
      <h2 id="rd-end-h">{t.endTitle}</h2>
      <p>{t.endLead}</p>
      <ul role="list">
        <li>
          <Link to="/ksiazki/$book" params={{ book: other }}>
            <b>{t.endOther[other][0]}</b>
            <small>{t.endOther[other][1]}</small>
          </Link>
        </li>
        <li>
          <b>{t.files}</b>
          <Files book={book.key} />
        </li>
        {exercises && (
          <li>
            <Link
              to="/ksiazki/$book/$chapter"
              params={{ book: book.key, chapter: BACK_ID }}
              hash={EXERCISES.hash}
            >
              <b>{t.endExercises[0]}</b>
              <small>{t.endExercises[1]}</small>
            </Link>
          </li>
        )}
        <li>
          <Link to="/ksiazki" activeOptions={{ exact: true }}>
            <b>{t.endShare[0]}</b>
            <small>{t.endShare[1]}</small>
          </Link>
        </li>
      </ul>
    </section>
  );
}

/** A paragraph of the small print, one sentence a line; a name in capitals that opens it is its heading. */
export function SmallPrint({ text }: { text: string }) {
  return sentences(text).map((s, i) =>
    i === 0 && isCapsName(s) ? (
      <h2 className="rd-print-h" key={i}>
        <Inline text={s} heading />
      </h2>
    ) : (
      <p key={i}>
        <Inline text={s} />
      </p>
    ),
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
        <li key={hashOf(e)}>
          <Link
            to="/ksiazki/$book/$chapter"
            params={{ book: book.key, chapter: group.id }}
            hash={hashOf(e)}
          >
            {e.title}
            {e.kind && <small>{e.kind}</small>}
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
