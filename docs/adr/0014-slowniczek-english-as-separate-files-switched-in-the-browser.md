# 0014. /slowniczek in English: separate files per entry, switched in the browser

Date: 2026-12-22
Status: accepted

## Context

Kamil asked for an English version of every dictionary entry instead of a note that English is missing
(2026-12-22). The dictionary has 666 entries (2.7 MB of JSON) and grows with the video series. The site has
one language switch (`hooks/useLang`): the server renders a fixed language per path (Polish for
`/slowniczek`) and the page switches in the browser.

## Decision

1. The English text of an entry is its own file, `src/content/slowniczek/hasla-en/<slug>.json`, with only
   the texts a reader reads (`haslo`, `inaczej`, `krotko`, `dluzej`, `poCo`, `przyAi`, `prompty`, `glebiej`)
   under the same field names. Category, level, links, sources and dates stay in the Polish file, so each is
   changed in one place.
2. `localizeAll()` pairs the two. An entry without a usable translation stays Polish and is reported;
   `en.test.ts` asserts zero reports, so a missing or broken translation fails CI, never the page.
3. The English entries are a separate module loaded on demand (`useDict()`), so Polish readers do not
   download them. Texts and entries switch together when the file arrives; until then, and when the download
   fails, the page stays Polish (with a "try again" note on failure).
4. English is shown only to a reader who picked it: `?lang=en`, a saved choice, or the header switch
   (`useLangChosen()` in `hooks/useLang.ts`). A browser that merely reports English keeps the Polish
   dictionary and gets one line offering English. Reason: a search engine renders pages in a browser that
   reports English; if the dictionary followed the browser, 666 Polish addresses with Polish titles would be
   indexed with English text.
5. UI texts live in `pl.ts` and `en.ts` with one shape (`Texts`); the type fails the build when a text is
   missing in English.
6. Links between entries in English text use an English rule (whole word or plural), not the Polish
   case-ending rule.

## Alternatives

- English fields inside the Polish files: one file per entry, but every Polish reader would download both
  languages, and translators would edit the files that are the source of truth.
- English addresses (`/en/dictionary/<slug>`) rendered on the server: indexable by search engines and the
  right next step if English traffic matters, but it needs new routes, a second sitemap and hreflang. Not
  now: the rest of the site switches language in the browser the same way.

## Consequences

- A new Polish entry needs its English file in the same PR.
- Search engines see the Polish page only (docs/quality/BACKLOG.md › /slowniczek EN).
- A reader with an English browser who lands on a dictionary page needs one click to get English; after that
  the choice is saved. Other Polish-first pages of the site still follow the browser language.
- The English form takes suggestions without an e-mail address. The server stores one consent version (the
  Polish text) and sends a Polish confirmation mail, so the e-mail field and the consent stay Polish-only
  until the server records the language of a consent (BACKLOG).
- Recurring cost: no new service. Each new or changed Polish entry needs its English file written and read
  against the Polish one in the same PR (minutes per entry; the 666 existing ones took two review rounds,
  docs/slowniczek/en-review-2026-12-22.md). Nothing counts how many readers pick English: no metric yet.
