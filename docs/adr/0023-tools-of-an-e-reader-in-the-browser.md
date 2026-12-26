# 0023 — The tools of an e-reader, kept in the reader's browser

- Status: proposed
- Date: 2026-12-25
- Extends: 0019 (the text reader), 0022 (one text)

## Context

Kamil asked for what an e-reader has: bookmarks, the size of the letters, auto-scroll and the like (25.12.2026). The size
existed, but behind a small "Aa" he had not found. He also asked for calm: comfort, no effects.

## Decision

- **The bar shows its tools.** Contents, bookmark, search, "Aa", A−, A+, auto-scroll, more: a sign each, on a computer with a word
  under it, 44 px on a phone, where the line that says how much is left stands above them. A hint names them once.
- **The way on and the way out are always at hand.** The chapter before and after stand in the bar and on the arrow keys; a line at
  the top leads home, to the books and to the menu of the site, and leaves and comes back with the bar. From 1100 px up the
  contents stand beside the text; the room for them is kept free by the stylesheet from the first paint, the list comes with the
  script, so the text does not jump and a phone does not carry a second list.
- **After a look somewhere else one tap leads back** (`useReturn.ts`): the entry of the history one was reading in is
  remembered when a link into the contents, a found word or a note is followed; the next and the previous chapter are no look
  somewhere else.
- **Nothing moves by itself** except the text during auto-scroll, which somebody has started. A page, a chapter and the bar are there at
  once.
- **Everything a reader makes stays in the browser** (`localStorage`): `kj-reader-notes-<book>` (bookmarks, marked words, notes), next
  to the place and the look. No account, nothing is sent. "Save to a file / load from a file" moves it to another device; loading
  only adds (`src/lib/reader/backup.ts`), so a mark deleted after the file was saved comes back; the panel says so beside the button.
- **An edit names what it changes** (`editNotes`: entries set by their id, ids taken away) and is applied to what is on the device at
  that moment, never to a list held in memory: two tabs do not erase each other. An entry this version does not know stays
  untouched, a value nobody can read is put aside (`…-damaged`), and an edit the device did not take is said to the reader.
- **The place that comes with a file** for the book that is open is kept beside (`kj-reader-loaded-<book>`), because the next page turned
  would write over it; the list offers it until the reader goes there or has read past it.
- **An entry knows the words of its paragraph**, not only its number, and is looked for again in every version of the text
  (`findAgain`, `findQuote` in `src/lib/reader/notes.ts`): the same words, then the paragraph most like them, then the number.
- **Marked words are painted by the browser** (CSS Custom Highlight API), like found words in 0019: the author's text is not touched.
  A browser without it does not offer marking.
- **One menu for selected words** (`tools/Highlights.tsx`). It has room (`children`) for the guru's "ask about this passage"
  (ADR 0020), so there will not be two of them.
- **Auto-scroll goes by words a minute** (`pace.ts`), counted from the paragraphs on the screen, so larger letters do not make anybody
  read faster. It stops at a touch, a key, a wheel, an open window or a page in the background.
- **Reading aloud uses only English voices that live on the device** (`localService`): some browsers also offer voices that send the
  text to a server. Without one the tool is not shown. An iPhone lets a page speak only after a first `speak()` inside a tap, so the tap
  that asks for the voice says an empty sentence at once (`allowVoice`); the reading begins when its part has loaded.
- What is not needed for the first text loads when it is used (`useLoaded`): "more", the list, auto-scroll, marking, reading aloud. Bookmarks are in the first load, because they must also work without the net.

## Alternatives considered

- An account, to have the notes everywhere: personal data on a server, for a book that is free and needs no sign-up. The file does it.
- A mode that turns pages like an e-reader: left out here, decided and built in 0026.
- `speechSynthesis.pause()`: on phones it loses the voice. A pause stops, and going on says the same sentence again.

## Consequences

- A browser that clears its data, or a private window, forgets the notes; the list says where they are and offers the file.
- A tool loaded on demand does not come without the net; the reader says so, and the text and the bookmarks go on working.
- Rollback: revert the commits; the saved notes stay in the browsers and are ignored.
