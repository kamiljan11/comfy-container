# kamiljan.com — Personal Site

**Live:** [kamiljan.com](https://kamiljan.com) · **Status:** production · **Built by** [Kamil Jan](https://kamiljan.com)

Personal site and CV: what I build, what it is running in production, and how to get hold of
me. The public front for the work in the rest of this account.

## What it does

- **Home** (`/`) — what I do, in one screen, with an AI chat widget that answers questions about
  the work and forwards real leads by email
- **Case studies** (`/case-studies`) — the systems behind the products, written for someone
  deciding whether to work with me
- **CV** (`/cv`) — background and contact
- **`/claude`** — how the AI/agent tooling behind this account is actually built (skills,
  quality gates, the secrets vault)
- **`/uslugi`, `/obszary`** — services, and the same work seen by part of the company, in Polish and
  English, in the header and the footer
- **`/blog`, `/kurs`, `/slowniczek`, `/ksiazki`** — posts, the Claude course (Polish only), the AI
  dictionary, two free books

See `docs/ARCHITECTURE.md` for the module map and `docs/adr/` for the decisions behind the stack.

## Stack

React 19 + TypeScript · Vite 7 · TanStack Start/Router (file-based routing + server functions) ·
Tailwind CSS 4 + shadcn/ui (Radix) · Anthropic Claude (`@ai-sdk/anthropic`) for the chat bot and
AI-written lead briefs (the model is named in `src/server/model.ts`) · Resend for outbound mail · hosted on Vercel, deployed on every push to
`main`.

No database — there is nothing to migrate or back up. The chat bot, lead capture, the course
waitlist and dictionary suggestions all run as stateless TanStack Start server functions (`src/server/*.server.ts`)
that call Anthropic/Resend directly per request; contacts are kept at Resend.

## Running locally

```bash
npm install
npm run dev
```

```bash
npm run lint
npx tsc -b        # this repo has no project references, but -b still typechecks it fully
npm test          # vitest: helpers, data, and the gate of the blog
npm run build
node scripts/check-chat-facts.mjs   # which facts of the chat nobody has confirmed for 90 days
node scripts/check-higher-mind.mjs  # does /claude name the release the public repository names
npm run blog:receipt -- verify <slug>   # what a blog post still needs before it may be published
```

A new or edited blog post goes through the steps of `docs/BLOG.md`. The language step needs `python3` and two
checkers from outside this repository; their paths can be set in `HUMANIZER_CHECK` and `LANGUAGE_TOOL_CHECK`.

What the chat knows comes from the data of the pages (`src/server/bot.facts.ts`, ADR 0016). How to
correct a fact: `docs/RUNBOOK.md`, section "Fakty czatu".

End-to-end tests (Playwright). The required CI check "E2E smoke (Playwright)" runs the same thing:

```bash
npx playwright install chromium   # once
npx playwright test               # builds the site as a Node server, runs e2e/*.spec.ts
```

Why a Node-server build: `docs/adr/0004-e2e-against-node-server-build.md`.

## Environment variables

Everything is optional in dev — see `.env.example` for the full list with comments. Nothing here
ever reaches the browser; each key is read only inside `src/server/*.server.ts`. Without any of
them the site still runs: the bot returns a graceful "unconfigured" state and mail is only
console-logged (stub transport).

| Variable             | Used by                                                                                                                                                                                               | Without it                                                                                                         |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `ANTHROPIC_API_KEY`  | chat bot, AI lead brief                                                                                                                                                                               | bot answers "unconfigured"; lead email sends without an AI summary                                                 |
| `GLOBAL_CONFIG`      | chat model name without a deploy (`src/server/chatModel.ts`): connection string of the Vercel configuration store, with a read token; `EDGE_CONFIG` works too                                         | the built-in model from `src/server/model.ts` answers                                                              |
| `RESEND_API_KEY`     | chat lead capture + `/kontakt` (direct to Resend in `lead.server.ts`); `/kurs` waitlist (direct to Resend in `waitlist.server.ts`, logs `[waitlist]`); `contact.functions.ts` (via `email.server.ts`) | leads return `unconfigured` and log `[lead] RESEND_API_KEY missing`; the other forms fall back to the console stub |
| `EMAIL_PROVIDER`     | selects the transport in `email.server.ts`                                                                                                                                                            | defaults to `stub`                                                                                                 |
| `RESEND_FROM`        | overrides the lead email's From header                                                                                                                                                                | falls back to a pre-verified sender, see `docs/adr/`                                                               |
| `LEAD_TO`            | overrides where lead emails land                                                                                                                                                                      | defaults to `hello@kamiljan.com`                                                                                   |
| `KURS_FROM`          | `/kurs` confirmation email sender (must be on a domain verified in Resend)                                                                                                                            | falls back to `Kamil Jan <leads@mountaincar.is>`                                                                   |
| `KURS_SEGMENT_ID`    | Resend segment the `/kurs` signups join                                                                                                                                                               | contacts are saved without a segment (filter by property `kurs_zrodlo`)                                            |
| `SLOWNIK_SEGMENT_ID` | Resend segment the confirmed `/slowniczek` contacts join                                                                                                                                              | contacts are saved without a segment (filter by property `slownik_zrodlo`)                                         |
| `KURS_SITE_URL`      | origin used in the `/kurs` confirmation link (set it on a Vercel preview to test there)                                                                                                               | `https://kamiljan.com`                                                                                             |

## How security is handled

No database means no data at rest to leak, but the AI keys and mail credentials above are real
secrets — they live only in Vercel's environment variables, never in the repo. Every push triggers
build, lint, typecheck, Semgrep static analysis and a Gitleaks secret scan, with a pre-commit hook
blocking credential-shaped strings before they're ever committed.

## Licence

Proprietary. All rights reserved. See `LICENSE`.
