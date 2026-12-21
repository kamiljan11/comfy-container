# Design: /slowniczek — dictionary of hard AI and IT words (PWA) + "suggest a word" form

Tier: T3 (risk-tier z diffu: formularz z e-mailem + podpis linku + service worker; repo floor T2) · Data: 2026-12-21 · Autor: Claude (session for Kamil) · Status: szkic

## 1. Problem

Kamil's video series "Słowniczek EJ AJ" (one hard word per short, 280 words catalogued in
`~/Dane/avatar-test/scenariusz/KATALOG-SLOWNICZEK.tsv`) has no home on kamiljan.com. Viewers who hear
a word in a video cannot look it up, and nobody can tell Kamil which word to explain next.

## 2. Cele i kryteria akceptacji

- **G1** `/slowniczek` lists every entry A–Z (Polish order), with search (marks ignored), category and level
  filters, a word of the day and a "random word" button. Sprawdzenie: `e2e/slowniczek.spec.ts` + `logic.test.ts`.
- **G2** `/slowniczek/<slug>` shows one entry: definitions, why it matters, 2–3 weak/better prompts with Copy.
  Sprawdzenie: e2e opens an entry, copies a prompt.
- **G3** Installable PWA limited to `/slowniczek`, readable offline after the first visit.
  Sprawdzenie: e2e (mobile project) goes offline and reloads an entry.
- **G4** Form: suggest a word or report an error; optional e-mail needs a ticked consent and a click in a
  confirmation mail before it is stored. Sprawdzenie: `slowniczekSuggest.server.test.ts`.
- **G5** Entries are data: adding a word = adding one JSON file; a bad file fails `npm test`.

Metryka: liczba zgłoszeń słów (maile do Kamila, kontakty z `slownik_zrodlo`). Brak analityki na stronie (polityka).

## 3. Non-goals

Own database, accounts, comments, English version, admin panel, auto-import of the whole 280-word catalogue
(words land with their videos), push notifications.

## 4. Sciezka uzytkownika (CUJ)

1. Viewer of a short opens kamiljan.com/slowniczek on a phone, sees today's word at once (SSR, no JS needed).
2. Types "halucyn" -> the entry; taps it, copies the better prompt into the chat.
3. "Losuj" -> another word. Installs the app; on the bus without signal it still opens.
4. Misses a word -> form, word + optional e-mail + consent -> "dziękuję" + confirmation mail.
   Stany: no search result (message + link to the form), offline (cached pages), form errors (inline, role=alert).

## 5. Plan per plik

| Plik                                                                                   | Zmiana                                                                       |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `src/content/slowniczek/hasla/*.json`                                                  | entries (data)                                                               |
| `src/lib/slowniczek/entry.ts`                                                          | zod schema, categories, levels, `parseEntries`                               |
| `src/lib/slowniczek/logic.ts`                                                          | search, Polish A–Z, word of the day, random                                  |
| `src/content/slowniczek/index.ts`                                                      | loads the JSON files (import.meta.glob)                                      |
| `src/content/slowniczek/pl.ts`                                                         | UI copy, consent text + its version                                          |
| `src/routes/slowniczek.index.tsx`, `slowniczek.$slug.tsx`, `slowniczek_.potwierdz.tsx` | pages                                                                        |
| `src/components/slowniczek/*`                                                          | entry card, suggest form, SW registration                                    |
| `src/slowniczek.css`                                                                   | route stylesheet (retro dictionary)                                          |
| `src/server/signedToken.ts`                                                            | generic signed link (extracted from `waitlistToken.ts`, behaviour unchanged) |
| `src/server/slowniczekSuggest.server.ts` + `src/lib/slowniczek.functions.ts`           | form server side                                                             |
| `public/slowniczek-sw.js`, `public/slowniczek.webmanifest`, icons                      | PWA                                                                          |
| `src/data/privacy.ts`, `src/data/siteMap.ts`, `public/sitemap.xml`                     | policy section, menu, sitemap                                                |
| `docs/adr/0013-...`, `docs/GLOSSARY.md`, `CHANGELOG.md`                                | docs                                                                         |

## 6. Alternatywy (odrzucone)

- Entries in one TS file: a typo breaks the build, a diff of a new word is noisy. JSON per file + schema test is simpler to edit.
- CMS / Supabase: a new service and privacy entry for data that changes a few times a week through PRs.
- Site-wide PWA: a service worker on every page risks stale /kurs and blog pages; scoped to /slowniczek only.
- New mail/list provider: Resend contacts and the signed link from /kurs already exist (ADR 0011).

## 7. Zalozenia, ktore ta zmiana uniewaznia

| Zalozenie                                                               | `rg`                                     | Trafienia                    |
| ----------------------------------------------------------------------- | ---------------------------------------- | ---------------------------- |
| privacy.ts: "no newsletter in use" / site collects only lead + waitlist | `rg -n "newsletter" src/data/privacy.ts` | header comment + new section |
| AboutItem `to` union lists all menu pages                               | `rg -n "AboutItem" src`                  | `siteMap.ts`                 |
| waitlistToken.ts owns the HMAC code                                     | `rg -n "hmacKey" src`                    | moved to signedToken.ts      |

## 8. Ryzyka

- Stale SW cache -> network-first for pages, cache-first only for hashed /assets, versioned cache name, scope /slowniczek.
- Form abuse (mail to a stranger, spam to Kamil) -> honeypot, per-IP/per-recipient/global limits, the mail to a
  given address never repeats the submitted text, word limited to 60 chars of a narrow alphabet.
- Consent proof -> contact stores consent date and text version (`slownik_zgoda`, `slownik_zgoda_wersja`).
- PII: e-mail to Resend (USA, already listed processor). Context text only in Kamil's mailbox.

## 9. Niezmienniki

Site has no own database (unchanged). Lead contacts stay unsubscribed (unchanged; dictionary contacts are a separate
opt-in list like the waitlist).

## 10. Weryfikacja

`npm test`, `npm run lint`, `npx tsc -b`, `npx playwright test e2e/slowniczek.spec.ts e2e/slowniczek.mobile.spec.ts`,
visual-loop 390/768/1440.

## 11. Wdrozenie i rollback

Vercel: PR -> preview -> merge by Kamil. Rollback = revert the PR; the SW unregisters itself when
`/slowniczek-sw.js` returns the kill version (documented in RUNBOOK). New env (optional): `SLOWNIK_SEGMENT_ID`.

## Status recenzji

| Kiedy      | Kto                                                                 | Werdykt                                                                                                                                  | Otwarte punkty                                                                                                                           |
| ---------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-21 | pg-review T3 (code, security, data, ops, ux, product + weryfikator) | REQUEST CHANGES -> 3 must_fix naprawione (testy wrapperów, polityka prywatności, błędy przy polach) + 13 note naprawionych               | otwarte (decyzja Kamila): ponowny zapis po wypisaniu, wspólna flaga wypisu z /kurs, osobny sekret do podpisu linków, globalny limit 60/h |
| 2026-12-21 | pg-review T3 runda 2 (6 działów + weryfikator)                      | REQUEST CHANGES -> 2 must_fix naprawione: kliknięcie nie cofa wypisu (`resubscribe: false`), otwarte decyzje w `docs/quality/BACKLOG.md` | 4 decyzje Kamila w BACKLOG (§ /slowniczek)                                                                                               |
