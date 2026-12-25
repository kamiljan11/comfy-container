# 0022 — The book reads on as one text, chapter below chapter

- Status: proposed
- Date: 2026-12-25
- Extends: 0019 (the text reader)

## Context

Kamil read the introduction on the live site and asked why the site gives only the first two pages (25.12.2026). The
whole book was there, one address per chapter, but an introduction of one minute ended in a small grey link and "End of
the chapter", and "Continue" led back to the last lines of what he had read.

## Decision

- Every chapter keeps its own address, title and server-rendered page; without JavaScript nothing changed.
- With JavaScript the next chapter is set below the text one window before its end (`useFlow.ts`; rules without a page in
  `src/lib/reader/flow.ts`). When it fills more than half of the window the address, the title, the contents mark, the
  progress and the kept place go over to it. This is an ordinary navigation of the router with `replace`, marked with a
  `step`, so everything that depends on the open chapter follows by itself; a link or "back" opens a page of its own.
- One reading is one entry in the browser's history: "back" leaves the book, it does not go through its chapters.
- At most four chapters stand on the page: one before the one being read, and up to two after it. The others are taken out when
  the text rests, and the scroll is set by the same number of pixels, so nothing moves. Only the chapter being read carries the
  ids `b1`, `b2`, ..., so a link to a paragraph means the chapter in the address.
- A height in pixels says nothing when the chapters above may be gone. For a reload and for "back" the paragraph and the
  share of it already read are kept per entry of the history, in `sessionStorage` (`spot.ts`).
- The end of every chapter is a large button that names what comes ("Continue reading: chapter 1 of 18"), for whoever reads page by
  page. "Continue" on the shelf and on the title page uses one rule (`resumeAt`): a page read to its end leads to the
  start of the next one.

## Alternatives considered

- The whole book as one page: rejected in 0019 for its weight, and a chapter would have no address.
- Only a larger button: cheaper, but the reader would still meet an end every few minutes.
- `history.replaceState` past the router: no second render, but the title, the canonical address, the offline copy and the
  contents would each need code of their own to follow.

## Consequences

- What looks for "the text" on the page must take the chapter being read (`[data-here]`), not the first one.
- The ids move to another chapter while one reads; nothing may keep an element by its id for longer than a moment.
- Rollback: revert the commit. Kept places stay valid.
