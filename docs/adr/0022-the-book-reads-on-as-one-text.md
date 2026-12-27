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
- With JavaScript the other chapters come to the one that was opened, below and above it, before anybody gets there
  (`useFlow.ts`; which one is being read is a rule without a page in `src/lib/reader/flow.ts`). When a chapter fills more than half of
  the window the address, the title, the contents mark, the progress and the kept place go over to it. This is an ordinary
  navigation of the router with `replace`, marked with a `step`, so everything that depends on the open chapter follows by itself; a
  link or "back" opens a page of its own.
- **Under a finger as little as possible happens.** The address goes over when the finger is up and nothing has moved for 250 ms; with a
  wheel or a key at once. A chapter is set below while the text moves only when less than four windows are left. The paragraphs of a
  chapter are drawn once; when it becomes the one being read, only their addresses change (`Chapter.tsx`).
- One reading is one entry in the browser's history: "back" leaves the book, it does not go through its chapters.
- **What is on the page stays there, and at rest the whole book comes** (27.12.2026; before that at most four chapters stood there, the
  others were taken out at rest, and nothing was set above the chapter somebody had opened). Below, 20 windows of text are ready at any
  moment, also while it scrolls, because what is added below moves nothing. Above, a chapter is added only at rest: nothing has moved for
  250 ms and no finger is on the glass. The scroll goes on by the same number of pixels in the same moment. During a fling this would
  end the momentum on an iPhone, so all chapters above come early, one by one, the nearest first.
- A chapter out of sight is told its measured height and left alone by the browser (`tall.ts`, `content-visibility`). Without it every
  chapter added, and every change of the title, styled all of the page anew: with the 23 pages of the full guide 0.5 to 0.9 s at a time
  on a processor four times slower, 0.1 to 0.4 s with it. When the letters or the width change, the heights are measured again at rest.
- What gets another height later (faces that load, a phone that is turned) leaves the line being read in its place (`line.ts`). Most
  browsers do this themselves, Safari from version 27 on. The pictures have their room before they come.
- Only the chapter being read carries the ids `b1`, `b2`, ..., so a link to a paragraph means the chapter in the address.
- A height in pixels says nothing when chapters are set above. For a reload and for "back" the paragraph and the
  share of it already read are kept per entry of the history, in `sessionStorage` (`spot.ts`).
- The end of a chapter is a large button that names what comes ("Continue reading: chapter 1 of 18") only while nothing stands below: without
  JavaScript, or when the next chapter is still on its way. As soon as it is there the button goes.
- "Continue" on the shelf and on the title page uses one rule (`resumeAt`): a page read to its end leads to the start of the next one.

## Alternatives considered

- The whole book as one page from the server: rejected in 0019 for its weight, and a chapter would have no address. Now the page is still
  one chapter; the others are added when it is there.
- Chapters taken out and put back while one reads (the first form of this decision): going up, a hand that did not pause came to the
  top of what was left and stood still; above the chapter that was opened nothing came at all.
- To set chapters above while the text moves: a scroll set by script during a fling may end it on an iPhone. Not tried.
- Only a larger button: cheaper, but the reader would still meet an end every few minutes.
- `history.replaceState` past the router: no second render, but the title, the canonical address, the offline copy and the
  contents would each need code of their own to follow.

## Consequences

- What looks for "the text" on the page must take the chapter being read (`[data-here]`), not the first one.
- The ids move to another chapter while one reads; nothing may keep an element by its id for longer than a moment.
- The height of the scroll says nothing about how far somebody has read: whoever needs that asks where the chapter stands (`textTop()`,
  in the tests `e2e/readerPlace.ts`). Home and End go to the beginning and the end of the chapter, not of the page.
- In the CSS of the reader no attribute and no `:not()` stands inside `:has()`, and no `*` after `html:has(...)`: each of them makes the
  browser style the whole page anew with every chapter that is added. The root of the reader carries a class for them instead
  (`rd-look-night`, `rd-alone`, `rd-paged`). A test reads the rules.
- Tests: `e2e/reader-endless.spec.ts` follows a paragraph on every frame through four chapters, down and up, by finger and by wheel.
- Rollback: revert the commit. Kept places stay valid.
