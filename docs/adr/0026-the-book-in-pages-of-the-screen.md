# 0026 — The book in pages of the size of the screen

- Status: proposed
- Date: 2026-12-25; since 2026-12-27 pages are the second way, chosen in the switch
- Extends: 0022 (one text), 0023 (tools)

## Context

Kamil, 25.12.2026: "there should be the navigation, so that the pages go in turn, or back". Pages become the normal way to
read, scrolling the second one. He also asked for calm: no curl, no slide.

On 27.12.2026, with the book live, he took this back: the book should scroll without an end, "not such jumping". Scrolling is the
normal way since then (0022), and pages stay for whoever chooses them.

## Decision

- **A page is a place of the text that scrolls.** The chapter is measured once (`pages/measure.ts`: every line and picture) and
  cut into pages by a rule without a browser (`src/lib/reader/leaf.ts`): nothing that fits on a page is divided, a heading or the
  words that lead into a list never stand last, nor does a line that ends with a colon, a picture stays with its caption. Turning moves the window there at once; what
  belongs to the pages around lies under two covers in the colour of the paper.
- So everything that knows paragraphs (the kept place, bookmarks, marked words, search, links, the voice, the guru) works in both
  ways without knowing of pages: wherever something moves the text, the page around that place is shown.
- The chapters before and after stand on the page as in 0022, now on both sides, so the last page of a chapter leads to the first
  of the next one and back to the last of the one before.
- The first thing on a page is remembered (`Anchor`); after a change of the letters, the window or the faces the page around it is
  shown. It changes only when the reader turns a page, so making letters larger and smaller again leads back.
- The size of a page does not depend on whether the bars are shown.
- Scrolling is the default and stands first in the switch in the line at the top; the choice is `kj-reader-turn` in `localStorage`, and
  whoever has chosen the pages keeps them. The server
  sends the text that scrolls, so nothing changes without JavaScript. In a window too low for a page (zoom of 400 %) it scrolls too.
- **"Back" and "Next" are always there** (`useSteps.ts`), in the bar, in both ways of reading, also when a tap has hidden the tools. In the
  text that scrolls they move it by a screen. The first page of a book leads back to its title page, the last one to the panel of the end
  page, so there is no button that does nothing.
- Auto-scroll belongs to scrolling: it switches there and says so.
- One comfortable column, also on a wide screen.

## Alternatives considered

- **CSS columns**, one column a screen, moved sideways: the browser cuts, but it lays the whole chapter out anew for every change, an
  opener over the full width does not fit into a column, how `break-inside` and `break-after: avoid` are kept is left to each browser
  (not measured here), and a paragraph gets a second coordinate, so the place, the bookmarks and the scrolling way would each need a
  second form.
- One element for every page: the paragraphs would be divided in the document, and marks and links with them.
- Two pages side by side on a wide screen: a second text on the screen for this method. Left out, as agreed.

## Consequences

- Whoever asks what is in sight asks `edgeOf()`, not the height of the window.
- Text under a cover is still text for a screen reader, which reads on without pages; the focus of a keyboard brings its page.
- Tests: `leaf.test.ts` (the rule), `e2e/reader-pages.spec.ts` (every page of the short book, both ways, sizes, speed). They ask for
  pages (`turn` in `e2e/fixtures.ts`); the other reader specs read as a visitor does, by scrolling.
- "Next" on the last page of a chapter that is followed by one still on its way says so at once, and says that there is no net when it does
  not come (`useMissing.ts`); the page turns by itself as soon as the chapter is there.
- Enlarged with two fingers, one finger moves the page about and turns nothing.
- **Next step, not done yet** (review of 25.12.2026): two functions have grown too long to be taken over in a day. `Reader()` (about 400
  lines) should give its five sheets and the strips over the bar to components of their own; `usePages()` (340) should leave
  taps, keys, wheel and swipes to a hook beside it and keep the cutting and the turning. (`useFlow()` was the third: since 27.12.2026 whose
  hand moves the text, the place that stays and the fetching are parts of their own in `src/components/books/flow/`.) Behaviour stays, the browser tests of the reader are the net.
- Pages as the normal way again: the default in `src/lib/reader/turn.ts`.
