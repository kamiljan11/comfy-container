# 0019 — The books as a text reader on the site, and as EPUB, from one model

- Status: proposed
- Date: 2026-12-24
- Narrows: 0005 (flipbook of pre-rendered pages)

## Context

`/ksiazki` showed pictures of A5 pages in a page-turning widget. On a 390 px phone a letter was about 9 px high, could
not grow, was no text for a screen reader or a search engine, and the place was lost on reload. Kamil asked (2026-12-24)
for an easier way to read on small screens, with the author's words untouched.

## Decision

- Both books live in `src/data/books/{short,full}.json` (types: `src/lib/books/model.ts`); PDF, reader and EPUB are made
  from it.
- The reader is a set of routes: `/ksiazki/<book>` (title page, contents) and `/ksiazki/<book>/<chapter>`. The text is
  rendered on the server and works without JavaScript. Server functions (`src/lib/reader/reader.functions.ts`) hand out
  one chapter at a time; the whole book never reaches the browser.
- Text size, spacing, typeface, colours and the place stay in `localStorage` (`src/lib/reader/storage.ts`), nothing is sent.
  An inline script sets the look before the first paint.
- The place is the number of a paragraph (`#b12`), not pixels, so it survives another text size and can be shared.
- The EPUB is written by `scripts/books/epub/` without new packages and checked by our own `check.py`.
- The flipbook stays for windows of 900 px and more and loads only on a click.

## Alternatives considered

- PDF.js, or an EPUB reader library in the page: large downloads, and their text is still not ours to style or to index.
- The whole book as one page: 36 000 words, a heavy page, no address for a chapter.
- A service worker for reading offline: the only one covers `/slowniczek` (ADR 0013); a second one needs its own rules
  and kill switch. The EPUB covers this need.

## Consequences

- A changed text or drawing means: rebuild the model, then `node scripts/books/reader-figures.mjs` and
  `node scripts/books/epub/build.mjs`, then the PDF.
- A renamed chapter id is a changed address, and a saved place in it is forgotten.
- Rollback: revert the PR; the PDFs do not depend on the reader.
