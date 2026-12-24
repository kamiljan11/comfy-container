# Quality backlog — deliberately deferred (PG v3 github-ready pass, 2026-09-05)

Everything below was found during the github-ready pass and intentionally NOT fixed in that PR,
per scope discipline (small PR, root causes only, no drive-by refactors). Each item names what,
why deferred, and the risk of leaving it.

## Content

- **`src/server/email.server.ts`'s `welcomeSequence[0].body` links a dead route, and this one IS
  live** (corrected after checking callers — an earlier pass of this file wrongly called it inert).
  It points at `https://kamiljan.com/spirituality`, which doesn't exist as a route (see the
  orphaned-content item below) — the real files are served at
  `/books/Simplified-Practical-Spirituality.pdf` (used correctly elsewhere: `src/routes/index.tsx`,
  `src/routes/__root.tsx`). `welcomeSequence[0]` sends immediately (only _additional_ future
  messages need the not-yet-built scheduler, per this file's own comment) and IS wired: every
  newsletter signup (`src/lib/newsletter.functions.ts` `subscribeToNewsletter` ->
  `startWelcomeSequence`) sends it to the real subscriber address, via whichever transport is
  active — a real email via Resend if `RESEND_API_KEY`/`EMAIL_PROVIDER=resend` are set in Vercel
  (unverified from the repo whether they are), or just a console log otherwise. A content/link fix
  was drafted and then reverted out of this PR (docs/CI-only scope, per explicit instruction to
  keep this pass to type/log/const/test changes) — recommend a one-line follow-up PR to fix the
  URL; low severity (cosmetic dead link, not a security/data issue) but worth doing soon since it
  is reachable today, not hypothetical.
- **`src/content/spirituality/*.md` (6 files) is orphaned.** The `/spirituality/*` route section
  was built (see `migration/STATUS.md`, 2026-05-21) and later removed — commits `815d069` (drop 13
  dead `/spirituality` 404s from the sitemap) and `ea811cc` (remove orphaned spirituality
  components). The markdown source files were never deleted. Risk: low (dead weight, not served
  anywhere). Action needed: Kamil decides — delete, or keep as an archive for a future revival.
- **`migration/STATUS.md` and `.lovable/plan.md` are stale planning docs**, not live
  documentation — they describe a mid-migration state (Lovable auto-deploy, in-progress
  spirituality routes) that no longer matches `main`. Left as historical record rather than
  deleted or "corrected", per the no-rewriting-history-docs rule. `docs/adr/0001-*.md` explicitly
  flags this so a future reader doesn't trust them by mistake.

## Tests / CI

- **`e2e/smoke.spec.ts` imports `@playwright/test`, which is not a dependency** and has no
  `playwright.config.ts`. `.github/workflows/quality.yml`'s `e2e` job guards on
  `hashFiles('playwright.config.ts', ...)` so it silently no-ops rather than failing red — but the
  test cannot actually be run today (`npx playwright test` would error on a missing package). Real
  fix (add `@playwright/test` devDependency + a minimal config) is infra, not "polish" — out of
  scope for this PR's 25-file/root-cause budget. Recommendation: separate small PR.
- **`fleet-metrics.js` reports `catchBlocks: 11 total / 11 silent`.** Manually reviewed all 11
  (`ChatBot.tsx` x6, `bot.server.ts`/`lead.server.ts` x3, `email.server.ts` x1 has a named catch
  already) during this pass: every one either returns a typed `{ ok: false, error }` result or
  guards a non-critical `sessionStorage`/`localStorage` call where there's nothing meaningful to
  log. Not "fixed" by adding `console.error` everywhere — that would be gaming the metric, not
  improving reliability. Flagging here so the number's context isn't lost.
- **`docs/adr/0000-template.md`, `tsconfig.base.json`, `eslint.config.mas-strict.mjs`** were
  dropped in by the PG v3 bootstrap script as create-only proposals. `tsconfig.json` already has
  `"strict": true` (no gap to close), and the existing `eslint.config.js` was left as the live
  config per the bootstrap's own "don't overwrite a Lovable-origin config" rule. Nobody has
  compared the strict-baseline proposal against the live config yet.

- **Mutation testing skips five `/kurs` components (PR #148, 2026-12-18):** `PageThread`, `HeroXray`,
  `ThreadBot`, `RobotFigure`, `WaitlistForm` (and `ClaudeDancers`, PR #152) are on `.github/mutation-exclude.txt`. Their logic is in
  tested `src/lib` modules and e2e covers behaviour, but vitest runs in `node` (no DOM), so the
  client-side wiring is not mutation-tested. `WaitlistForm`'s submit/status handling is the riskiest
  of them (the signup path). Return to it when a DOM test environment (jsdom + testing-library) is
  added; then take them off the list.

## Structure (files over the size guideline — not split in this PR, per the "don't split >1000-line files here" rule in `~/.claude/pg/github-ready.md`)

| File                                | LOC        | Why not split now                                                               |
| ----------------------------------- | ---------- | ------------------------------------------------------------------------------- |
| `src/data/caseStudies.ts`           | ~1540      | Content (case-study copy as data), not logic density                            |
| `src/data/services.ts`              | ~1389      | Same — service-page copy as data                                                |
| `src/content/claude/en.ts`, `pl.ts` | ~1000 each | Content (the /claude article as data, ADR 0008); the route itself is ~270 lines |

`src/routes/index.tsx`'s `HomePage` component is ~585 lines (over the 60-line-function
guideline) — same reasoning: a single marketing page, not control-flow complexity. Splitting any
of these is a real refactor with real regression risk on carefully-worded, adversarially-reviewed
copy; do it as its own PR with a diff a reviewer can actually read, not folded into a docs pass.

## /slowniczek — open decisions for Kamil (pg-review 2026-12-21, PR feat/slowniczek)

- **Re-joining after an unsubscribe.** A confirmation click never flips an existing contact back to
  subscribed (`resubscribe: false` in `contactFor`): Resend has one flag per contact, shared with /kurs,
  and the link is reusable for 7 days. Cost: someone who unsubscribed and later suggests a word with a
  fresh consent stays unsubscribed until Kamil re-adds them. Options: keep; one-time link (nonce store).
- **Separate signing secret.** Links are signed with `RESEND_API_KEY` (as /kurs, ADR 0011/0013): a key
  rotation voids unclicked links; a leaked key could forge confirmations. Option: `CONFIRM_LINK_SECRET`.
- **Global cap 60/h is per instance and shared.** A few IPs can block the form for an hour; the
  per-recipient cap (2/day) is per serverless instance. Option: shared store (KV) if abuse shows up.
- **E-mail in the confirmation URL.** `?t=` carries the e-mail base64-encoded (signed, not encrypted):
  it lands in request logs and browser history. Option: opaque id + server store.

## Tracking

- **`ANTHROPIC_API_KEY` paid-API usage**: this repo calls Anthropic directly for the chat bot and
  lead brief (see `docs/adr/0002-anthropic-for-bot-and-lead-brief.md`). If the key is set in the
  live Vercel project, this repo is a paid-API consumer alongside `mas-warsztat-app` — worth
  reconciling with whatever tracks that fleet-wide (not verified from inside this repo).
- **Mixed lockfiles**: `bun.lock`, `bun.lockb`, and `package-lock.json` are all committed. CI
  (`quality.yml`) runs `npm ci` against `package-lock.json`; the two bun lockfiles look like local
  dev tooling (not touched here — could be intentional if Kamil uses bun locally).
- **`npm install`/`npm ci` silently overrides the global MAS git hooks for this repo.** The tracked
  `prepare` script (`scripts/setup-hooks.mjs`) runs `git config core.hooksPath scripts/git-hooks`
  on every install, which is a _local_ (repo-scoped) override that wins over the global
  `core.hooksPath` (`~/.claude/git-hooks/`) set up for the Senior Quality Pipeline. Confirmed on
  this worktree: `git config core.hooksPath` reads `scripts/git-hooks` after `npm ci`, not the
  global path. The local `scripts/git-hooks/pre-commit` only checks for smart-quote/encoding
  breakage (`scripts/check-encoding.mjs`) — it does **not** run the global secret scan, lint,
  typecheck, or Conventional Commits message check. Net effect: any commit made in a normal
  clone of this repo (after `npm install`) skips the fleet-wide pre-commit gates and only gets the
  narrower repo-local one. Not changed here — this predates the PG pass and removing/renaming a
  build-safety guard "by the way" is exactly the kind of drive-by change this PR avoids. Risk:
  medium (secrets could reach a local commit unscanned before CI's Gitleaks job catches them on
  push) — flagging for Kamil to decide whether `scripts/setup-hooks.mjs` should chain to the global
  hooks instead of replacing them.
- "koordynator wniosków" (catalogue, Lv2 role): no definition anywhere; Kamil to say what the role does, then add the entry.
- When to stop adding words (owner asked 2026-12-22): three signals, all measurable. (1) Steps from the core (`graph.ts`): a candidate lands one step past the closest entry it would link with (`candidateSteps()`), and above `MAX_STEPS` (4) it is out of scope; at 666 entries the rings hold 95 / 101 / 249 / 208 / 13, nothing is further and nothing is cut off (a test keeps it so). (2) Share of duplicates in a new search: 19 % in round 3 (48 of 249); above one half the search no longer pays. (3) Holes in the network: words used in many entries that have no entry of their own; not measured yet (needs a script over the entry texts).
- Word search 2026-12-22: `docs/slowniczek/gap-candidates-2026-12-22.tsv` holds 517 scored candidates (columns: slug, headword, English, level, category, score 3-5, where the reader meets it, source pass, count). Scores 5 and 4 are written (77 + 201 entries); 48 were duplicates of existing entries (`gap-dropped-2026-12-22.tsv`). The 205 candidates with score 3 are left out on purpose (rarely met by the reader); the next search starts from new reader situations, not from that list.
- ROOT CAUSE of "the site falls apart after a push" (measured 2026-12-22 in the owner's browser): the Vercel project has Skew Protection on, and the Nitro Vercel preset set `__vdpl=<deployment id>` on page navigations. The cookie was stale there, so /assets/ requests were pinned to an older deployment: 404 with cookies, 200 with `credentials: "omit"`. Fixed in `vite.config.ts` (no cookie, and a route that deletes old ones). Still open: (1) a missing /assets/ file answers 404 with `cache-control: public, max-age=31536000, immutable` (the generated route puts the header before the filesystem check), so browsers and the edge keep the 404; (2) why the cookie did not refresh on navigation in that browser was not explained; (3) the owner may also switch Skew Protection off in the Vercel project, then the cookie is ignored at once.
- Deploy window (assets 404 right after a deploy, 3 s to more than 20 s; docs/RUNBOOK.md › Okno po deployu): the page now reloads itself (`src/lib/assetReload.ts`), the window stays. Owner decision: turn on Skew Protection in the Vercel project (plan-dependent) and send the deployment id with asset requests; until then measure the window at each large deploy.
- PRECACHE_MAX raised 400 -> 800 on 2026-12-22 (src/lib/slowniczek/pwa.ts and the same number in public/slowniczek-sw.js, kept equal by pwa.test.ts). Reason: at 388 entries the next batch of words would cross 400, and above the cap no entry page is stored up front, so "works offline" would quietly stop being true. Cost: up to ~16 MB on the phone (estimate: 800 x ~20 KB, not measured), skipped on Save-Data. Kamil to confirm or pick the other option (store only the list, entries on visit) when the dictionary nears 800.
- /slowniczek EN: done 2026-12-22 (ADR 0014): en.ts, one English file per entry, a test that fails when one is missing, e2e that ?lang=en shows no Polish outside lang="pl". Left open on purpose: (1) the server still renders Polish and the page switches in the browser only for a reader who picked English (an English browser alone gets an offer, not a switch: a search engine's browser reports English), so search engines see only Polish and there is no hreflang; an indexable English version needs its own addresses or server rendering by `?lang=`; (2) the English form takes no e-mail address: the confirmation mail and the stored consent version are Polish only. To open it, record the language with the consent and send an English mail (T3: consent and PII); (3) offline: the English entries are a lazy chunk the service worker stores only after an online visit in English, and `slw-assets` is never pruned, so each deploy that changes them leaves an old 1.35 MB file on the phone until `VERSION` is bumped; there is no "loading" line while the chunk downloads and no signal to us when it fails (console only); (4) share cards (`public/og/slowniczek/`) and page titles are Polish; (5) a new Polish entry needs its English file in the same PR (the test says which).
- /slowniczek with 300+ entries (PR D): done for the list in #182 (measured 41 875 px on a 390 px phone; Kamil picked category tiles, now 4 550 px). Still open: measure precache over mobile data.
- /slowniczek, for Kamil to decide: keep or drop "recenzja-wielodzialowa" and "tier-ryzyka" (terms from our own PG process, not industry terms); "dług technologiczny" or "dług techniczny"; a lawyer to read rodo, ai-act, cookies, kary-umowne, prawa-autorskie, nda, wyciek-danych (RODO art. 33, 72 h), anonimizacja and scraping.
- /slowniczek `przyAi`: the test checks only that the note exists. On 2026-12-22 reviewers found 30 overstated or invented claims in 388 notes (fixed). New entries: the note goes through the same fresh-context review as the rest of the entry (recipe.md).

## /slowniczek/mapa: motion (2026-12-23, ADR 0015)

1. Not measured on a real phone or a slow laptop: only in a headless browser without a graphics card, with the processor slowed down 4 and 6 times (ADR 0017).
2. A pen does not drag (only hovers): `touch-action` on the drawing was not tried on a device with a stylus.
3. `MapView.tsx` is 592 lines (limit 400): move the drawing (`nameWishes`, `useScene`, `Drawing`, `Dots`, `Focus`, `Name`) and the card to their own files, as a change of its own. `useMapMotion` is 98 lines (limit 60).
   Browsers without `:has()` (Firefox before 121) get the site's dark colours on the whole dictionary, because the paper colours hang on `html:has(.slw-page)`. The build targets Firefox 104 and newer, so this is Firefox 104-120 only.
4. No error reporting from visitors' browsers (no Sentry or similar): a script error in the map's motion would not reach us.

## Blog gate (2026-12-24, ADR 0019)

1. The two ways that make posts outside this repository have to learn the receipt steps, or they stop at the test: `publish_post.py` in video-pipeline (it also still edits the static sitemap that is gone; the patch is with the owner's orchestrator notes of 2026-12-24) and the monthly AI news task (first run in January 2027; the text is in the same place). Remove this line when both are in.
2. The 666 dictionary entries are not in `/sitemap.xml`, and `/kurs` neither; every post shares the home page's picture instead of its own cover. Decide and add in `src/lib/sitemap.ts` / `blogSeo.ts`.
3. `claude-od-zera-darmowy-kurs` stays exempt: on 2026-12-24 a reader without background found about 80 terms per language that it does not explain ("co-work", "app password", "cron", "terminal" ...), so a receipt means rewriting it. Known wording to fix then: "5 times more than Pro" does not say more of what (the usage limit); the Desktop Commander box stands before the tool is introduced; "a paid plan is most probably needed" for scheduled tasks can be said for sure.
