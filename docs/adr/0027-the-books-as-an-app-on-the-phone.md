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
- **The build writes a list** (`scripts/books/offline-list.ts` -> `/ksiazki-files.json`): every script, style and picture of the books with its
  hash, every page, and one version for all of it, the text included. A saving (`src/lib/reader/pack.ts`) follows this list and not the code
  of the open tab, which may be of an older release. Every file is checked against its hash, whichever cache has answered on the way.
- **A page has no hash of its own.** The server makes it anew for every visitor; two copies differ only in the time they were made at (tested).
  Its key is the version of the list, and it is taken only when it carries both marks of that release: the name of its script, and the mark of
  the text of the books (`textId.ts`), because a release that corrects only the text may keep every file name. The text as data carries the
  same mark. Each language is a page of its own.
- **One cache, one entry that is the set.** Files lie in `kjb-set-v1` under address and hash and are never written over. The entry
  `/ksiazki/-/set.json` names them and is written last, after a look that every file is there: that one write is the change from the old set
  to the new. A renewal fetches only what is new. Files no entry names are swept out at every start,
  only under the lock.
- **An app that is open while its set is renewed** goes on running the code of before, and may load a part of it only later. The entry names
  that code beside its own files (`before`), and the first start with the new code lets it go.
- **A renewal nobody has asked for** that found no room, or no typefaces, is tried again after a day or for the next release, not at every start.
- **A deploy in the middle** shows as a file with another hash or a 404: the saving asks for the list again and starts once more by itself.
  When that fails too, the reader is told that the site has just been renewed, with a button that reloads it.
- **One tab saves at a time** (`navigator.locks`, Safari from 15.4; without them the books are not offered for keeping). The other tabs show
  the same progress and look for themselves when it ends or the tab is closed. Every request has a time limit, body included.
- **"You can read them without the net" is said only after the worker has answered** that it can open this very set. A worker that ends itself,
  one of an older release, or none at all gives no such answer, and then nothing is fetched either.
- The page fills the set, not the worker, so progress and the true cause of a failure can be said. An installed app does it by itself, everybody
  else with a button; with data saving on only the button does.
- **The worker**: with a set, the net first and the set when the net is gone or silent for four seconds, and then the set at once for a minute;
  nothing is kept beside it. Without a set it goes on as on the live site, with the same caches, so nobody loses a chapter he has. An answer
  of the net always goes to the page first; keeping it may fail on a full device.
- **In the app** the line at the top of the reader stays, because there is no "back" button. A link to the rest of the site opens in the
  browser beside the app; on an iPhone the PDF does too.

## Alternatives considered

- Finding the files by reading the pages and the open tab (the first form of this decision, 26.12.2026): two reviews found case after case in which
  an older cache, tab or release answered in the place of the newest. A list with hashes has none of them.
- The worker fetches the set (as in the dictionary): it cannot say how far it is, and an iPhone may stop it on the way.
- Only the data of the books and one empty page for all addresses: less to fetch, but a page made on the server for another address does not
  fit the one that is opened, and a mistake there shows only on a plane.
- `viewport-fit=cover`: the page would run under the notch and the home bar and would have to keep clear of them everywhere, also in the
  header of the site. Without it the system keeps them clear.

## Consequences

- An app on an iPhone has storage of its own: bookmarks and notes made in Safari are not in it. The steps say so and offer the file of ADR 0023.
- `PACK_MB` is what the button says; `e2e/books-app.spec.ts` compares it with the real size.
- **Switch:** `KEEP_BOOKS = false` in `src/lib/reader/offline.ts`. The list then says "off", every opened page gives the room back, the offer is gone.
- **Going back to a release before this one deletes the sets**: its worker removes caches it does not know. An app then has only what is opened
  again. So switch off first and say so, then go back (docs/RUNBOOK.md).
- Not tried on a real iPhone.
