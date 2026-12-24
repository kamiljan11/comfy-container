# 0020 — The guru: a chat about the two books, with its own look, limits and ledger

- Status: proposed
- Date: 2026-12-24
- Builds on: 0002 (Anthropic), 0016 (facts from data), 0019 (books as text)

## Context

Kamil asked (2026-12-24) for a chat bot that knows the whole book, falls back on sources close to it in thought, really
works, costs little, and cannot be milked for tokens. Questions about faith and health are sensitive data.

## Decision

- **Knowledge in two steps.** Every prompt has the rules, the contents of the book and the helper sources (9 500 tokens,
  kept in the model's cache). A first call names up to three chapters; a second one answers from these chapters, whole,
  in both editions. Measured on 76 questions: as good as both books in every prompt (72 against 73 to 74 without a fault
  with the same rules, 75 and 76 after the later corrections), a first question for 0.004 instead of 0.011 USD, an answer
  for 0.0014 on average, 71 % of the input read from the cache; the first word comes about a second later (2.6 s).
- **The code has the last word** (`guru.answer.ts`). The model writes addresses like `[F3.12]`; only places and sources that
  exist become links, a quotation is shown only when it stands there word for word, and the label ("from the book", "not
  in the book, close to it is ...", "I do not know") follows what the answer can show. Text streams by checked sentences.
- **Helper sources** (`src/data/guru/sources.json`): from the names and traditions of the book; quotations only from texts in
  the public domain, checked by `scripts/guru/check-sources.mjs`; short facts for the rest.
- **Crisis first.** `crisis.ts` runs in the browser before anything is sent, again on the server before every limit, and the
  model is the third net. Then help lines are shown, not an answer.
- **Money.** One atomic step in a Redis (Upstash REST protocol) checks all limits and sets the worst price of the question
  aside; the real price replaces it after the answer. All numbers: `src/lib/guru/settings.ts`. No ledger, no guru.
- **Only our page:** signed page token bound to the network, two hours, a small sum the browser works out, same origin.
- **Off until switched on:** `guru` = `on` in the configuration store; anything else hides it within a minute.
- **Nothing is stored:** the talk lives in the memory of the open page, logs hold numbers only, addresses reach the ledger as a
  keyed hash that changes every day.

## Alternatives considered

- Both books in every prompt: simpler and a second faster, but five times dearer for a first question with an empty cache.
- Search by embeddings: another provider and an index to keep; Polish questions to an English book need more than words.
- Counters in memory, as in the site chat (0016): each instance counts for itself and forgets on a restart.
- A CAPTCHA: a hurdle for readers and a third party that sees them.

## Consequences

- A new outside service (Redis from the Vercel marketplace). Rollback: `guru` = `off`, or remove the store.
- A changed book: the ready answers may lose places (`guru.memory.test.ts` says so); run `scripts/guru/make-ready.ts` again.
- A stored model without a price in `guru.price.ts` is not used by the guru, or the ceiling in dollars would mean nothing.
- Somebody with many addresses can use up the questions of a day; the bill stays under the ceiling, the book stays open.
- Attacked from outside with `scripts/guru/attack.mjs` against a real Redis: 600 callers from 600 networks at once got 46
  questions through (0.19 USD at the dearest price); without our page nobody got one. The worst day is 1 USD, the worst
  month 10 USD, by `settings.ts`.
- Help lines grow old: look at `src/data/guru/help.ts` twice a year.
