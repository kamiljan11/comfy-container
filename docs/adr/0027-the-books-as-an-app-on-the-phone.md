# 0027 — The books as an app on the phone, kept as a whole

- Status: proposed
- Date: 2026-12-26
- Extends: 0019 (the reader and its worker), 0013 (the dictionary as an app)

## Context

Kamil, 26.12.2026: people should be able to install the books on their phone. The reader worked without the net, but only for what
had been opened; an installed app is expected to have the book in it.

## Decision

- **An app of its own**: `public/ksiazki.webmanifest` with id, scope and start `/ksiazki`, linked only by the three routes of the books
  (`src/lib/reader/app.ts`), as the dictionary has its own. It starts on the shelf, whose button already says "Continue reading"; there is no
  second memory of the place.
- **The sign** is the doorway of the covers with the lamp in it (`scripts/books/cover/icon.mjs`). The man who carries it is left out: at
  48 px his lines run together. The maskable form keeps the drawing inside the circle a launcher may cut.
- **Installing is offered, never pushed** (`app/BookApp.tsx`): a card on the shelf and on the title page, an entry under "More". Chrome and
  Edge open their own dialog; an iPhone gets the steps in the words of Apple's and Google's help pages of 26.12.2026 (Safari, Chrome); a page
  inside another app (Facebook, Instagram) and a browser that offers nothing get no button.
- **One module for both apps** (`src/lib/pwa/`). An install event belongs to the manifest of the page it came to, so the offer of the books
  is never used by the dictionary.
- **Both books are kept as one set** (`src/lib/reader/pack.ts`): every page, picture, script and typeface in a cache `kjb-pack-<version>`, about
  10 MB. The page fills it, not the worker, so progress and failure can be said. An installed app does it by itself, everybody else with a
  button; with data saving on only the button does. What an attempt that was cut off has brought stays.
- **The version of a set** is made of the text of the books, the code of the site and the language. Once in twelve hours, and at once after a
  new version of the site, the set is compared; a new one is filled beside the old one and takes its place when it is complete.
- With the net the pages still come from the net first; the set answers only without it, or after four seconds of silence.
- **Which copy is the newest** (review of 26.12.2026). The set is filled past the worker, from what the site has now. When it is whole, the
  caches of single pages and pictures are emptied, so whatever lies in them later is newer than the set and is asked first. A kept page is
  shown only when its scripts are here too, else the next one. A picture comes at once from the device and is compared with the site behind it.
- **A picture has no version in its name**, so `scripts/books/picture-mark.mjs` writes one mark for all of them (`pictures.json`), which is part
  of the version of a set. A test fails when it was not run after a change.
- **One tab at a time changes the sets** (`navigator.locks`). A browser without locks deletes only sets that are older than its own, and nothing
  is deleted before the new set is seen to be there. "Saved" is said after that look, not after the last file. A tab still running the code
  of an older release does not replace a newer set.
- **In the app** the line at the top of the reader stays, because there is no "back" button. A link to the rest of the site opens in the
  browser beside the app; on an iPhone the PDF does too.

## Alternatives considered

- The worker fetches the set (as in the dictionary): it cannot say how far it is, and an iPhone may stop it on the way.
- Only the data of the books and one empty page for all addresses: less to fetch, but a page made on the server for another address does not
  fit the one that is opened, and a mistake there shows only on a plane.
- `viewport-fit=cover`: the page would run under the notch and the home bar and would have to keep clear of them everywhere, also in the
  header of the site. Without it the system keeps them clear.

## Consequences

- An app on an iPhone has storage of its own: bookmarks and notes made in Safari are not in it. The steps say so and offer the file of ADR 0023.
- A new tool of the reader that loads on demand belongs in `tools/all.ts`, else it is missing on a plane.
- `PACK_MB` is what the button says; `e2e/books-app.spec.ts` compares it with the real size.
- The caches keep their names (`v1`) with the new rules, so readers of the live site lose none of the chapters they have. A new number is
  only for another form of what is kept.
- An open tab of the release before loses the kept copy of tools it has not used yet when a new set takes the place of its own.
- Kill switch: as in ADR 0019; the set begins with `kjb-` too. Without the button: take `BookApp` out of the three places.
- Not tried on a real iPhone.
