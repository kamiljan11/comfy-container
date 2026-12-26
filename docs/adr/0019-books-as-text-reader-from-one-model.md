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
  one chapter at a time, so the first text is there soon.
- A lost net must not take the book away. Three layers, each for what the one before cannot do:
  1. When a chapter is on the screen and the browser is idle, the whole book comes down as data (35 KB short, 95 KB
     full on the wire; `src/lib/reader/held.ts`). Next, contents and search then need no net. With "save data" on, only
     the next chapter comes.
  2. A link whose page is not there yet is held back (`useSteadyLinks.ts`): the text stays, a line above the bar says that
     there is no net, and the page opens when it is back, unless the reader has scrolled on.
  3. A service worker of its own, `public/ksiazki-sw.js` with scope `/ksiazki`, is only for a start without the net (a
     reload, a phone that dropped the page): it keeps opened pages, the next one, their files and pictures.
- After a change of page the focus stands at the title, or at the found words, which the browser marks (CSS Custom
  Highlight API), so the author's text is not touched (`arrival.ts`).
- Text size, spacing, typeface, colours and the place stay in `localStorage` (`src/lib/reader/storage.ts`), nothing is sent.
  An inline script sets the look before the first paint.
- The place is the number of a paragraph (`#b12`), not pixels, so it survives another text size and can be shared.
- `kamiljan.com/#beyond`, the address printed in the books and on cards, leads to `/ksiazki`: an inline script in the head
  of the home page (`src/lib/reader/anchor.ts`), because a server never sees what follows the `#`.
- The reader's last page also has the list of exercises, the picture credits and the imprint
  (`src/lib/books/matter.ts`, `Book.imprint`), so every form of the book has the same map.
- That last page opens with a panel of the frame, in the reader's language and not in the author's words: the book ends,
  and four quiet steps (the other book, the files, the exercises, the page to pass on). The exercises stand before the
  author's disclaimer. In a list, grey marks only the line the edition added (`EDITORS_NOTE` in
  `src/lib/reader/pages.ts`); a short name a chapter does not explain may be a link to the place that does (`nameLinks`).
- The author's decisions are tables on top of the captured text (`scripts/books/slips.ts` of 24.12.2026,
  `scripts/books/decisions.ts` of 25.12.2026), each line with its reason; British spelling is a rule
  (`scripts/books/british.ts`) made to the finished model. A test lets no other difference through.
- The address of a chapter was given out on 24.12.2026 and does not follow a later title: "Practise Deep Reflection" of
  the short book stays at `/ksiazki/short/engage-in-deep-reflection`.
- The covers (Kamil Jan, 25.12.2026: the direction with the picture) are drawn by `scripts/books/cover/`: `build.py front`
  makes the shop picture, the art for the first page of the PDF and the places of its letters, `jacket.mjs` the cover
  for print, whose spine follows the page count of the print file.
- The EPUB is written by `scripts/books/epub/` without new packages and checked by our own `check.py`.
- Its pictures are made for the weakest reader (`pictures.mjs`): baseline JPEG for photos, opaque PNG on the dark ground
  for the drawings, so that nothing depends on SVG support, on CSS or on the colour of the page, and a dark page gets no
  white box. Dark ink on a clear ground was the other way; it is lost on a dark page. `grey.mjs` measures them in 16 greys.
- The flipbook stayed for windows of 900 px and more until 25.12.2026; the shelf now only leads into the reader and to the files.

## Alternatives considered

- PDF.js, or an EPUB reader library in the page: large downloads, and their text is still not ours to style or to index.
- The whole book as one page: 36 000 words, a heavy page, no address for a chapter.
- One service worker for the dictionary and the books: the one of `/slowniczek` (ADR 0013) has its scope, its start page as
  the answer to everything unknown, and a four second limit also for pages it has never seen; widening its scope would
  put the whole site under it. The books have the same recipe in a file of their own, with cache names of their own.
- Only a service worker, without the first two layers: it does not run for a visitor who came from another page of the
  site, nor on the first visit before it is installed.

## Consequences

- A changed text or drawing means: rebuild the model, then `node scripts/books/reader-figures.mjs` and
  `node scripts/books/epub/build.mjs`, then the PDF (also with `--print`), then `node scripts/books/cover/jacket.mjs`.
- A renamed chapter id is a changed address, and a saved place in it is forgotten.
- Everything kept on the device lies in caches named `kjb-*` and in `localStorage`; the privacy page says so.
- Kill switch of the worker: replace `public/ksiazki-sw.js` by one that calls `self.registration.unregister()` and deletes
  the caches starting with `kjb-`. The reader works without it.
- Since 26.12.2026 the worker also answers from a whole set of both books (ADR 0027).
- Rollback: revert the PR; the PDFs do not depend on the reader.
