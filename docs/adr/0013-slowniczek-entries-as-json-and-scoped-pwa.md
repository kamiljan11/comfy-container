# ADR 0013: /slowniczek entries as JSON files, PWA scoped to the dictionary

- Status: proposed
- Date: 2026-12-21

## Context

Kamil's "Słowniczek EJ AJ" video series explains one hard AI/IT word per short; the catalogue has 280
words and grows with every video. The site needs a dictionary that Kamil can extend without touching
code, that works on a phone offline, and a form where people suggest words (with an optional e-mail).

## Decision

- One JSON file per entry in `src/content/slowniczek/hasla/`, validated by a zod schema
  (`src/lib/slowniczek/entry.ts`). A bad file is skipped at runtime and fails `npm test`.
- A service worker (`public/slowniczek-sw.js`) registered with scope `/slowniczek` only: network-first for
  pages, cache-first for hashed `/assets/`, versioned cache name. The rest of the site stays without one.
- The form reuses the /kurs mechanism: signed confirmation link (HMAC code moved to
  `src/server/signedToken.ts`, the waitlist keeps its key prefix so links already sent stay valid),
  Resend contacts (`upsertContact`), in-memory rate limits. A contact is stored only after the person ticks
  the consent and clicks the link; consent date and text version go into its properties.

## Alternatives considered

- One TypeScript file for all entries: noisy diffs, a typo breaks the build.
- A CMS or Supabase table: a new service and privacy entry for a few edits a week.
- A site-wide service worker: risks stale /kurs and blog pages for every visitor.

## Consequences

- Adding a word = one file + PR. The word of the day changes order when words are added (acceptable).
- Rolling back the PWA needs a "kill" service worker deployed at the same URL (RUNBOOK).
- Dictionary contacts are subscribed (opt-in list for important news and products), unlike leads (ADR 0012).
- Recurring cost: none new. Mail and contacts run on the Resend account already used by /kurs (a suggestion sends at
  most 2 mails, capped by the rate limits); the service worker and the JSON entries are static files on the same
  hosting. Upkeep = adding entries and, when caching rules change, bumping `VERSION` in `public/slowniczek-sw.js`.
- The link signing secret is `RESEND_API_KEY`, as for the /kurs waitlist (ADR 0011): rotating the key invalidates
  confirmation links already sent (they expire after 7 days anyway).
- Amendment 2026-12-21 (Kamil): a contact is saved only after TWO clicks: the person confirms the address
  (link in the thank-you mail, purpose `slowniczek-confirm`), which mails Kamil an "add to the list" link
  (purpose `slowniczek-approve`, valid 7 days from that confirmation); his click on /slowniczek/dodaj saves
  the contact. The consent date stored is the person's confirmation date. Unsubscribing never touches the
  dictionary entries (they are JSON files Kamil adds by PR).
