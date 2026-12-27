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
  in the book, close to it is ...", "I do not know") follows what the answer can show: only addresses of the sentences the reader gets count. A sentence that begins with an
  address speaks of the book only when the address is one of the book. The order of the steps stands above `readAnswer`. Text
  streams by checked sentences.
- **A thought of its own** (Kamil, 2026-12-26: it should pick up what kindred sources say and work out an answer to a hard
  question). A question of life, or a big word the book only circles around (God, soul, evil), gets kind `thought`: the
  model reasons from the book's principles and hints, then lets one or two kindred traditions speak, then gives the
  question back. Above it stands "the Guru's own thought, not the book". What it reasons from is `src/data/guru/mind.json`:
  principles with addresses, what the book says around each big word, the traditions its thoughts are kin to, its tone. That
  kinship is a finding of ours and Kamil corrects it; the guru may never say that he took something from somewhere, and
  living people are not in it. `unknown` is left for hard facts. Code takes out of a thought every year,
  percentage, citation of research in its usual wordings and word put into the author's mouth (`guru.claims.ts`), and every
  quotation that does not stand in our data, in either language and either kind of marks (`guru.quotes.ts`); calls it
  `unplaced` when it names the book without a place; and turns it into `care` when the question, or an earlier one it leans
  on, is about somebody's treatment (`guru.medicine.ts`). These lists catch what is usual, not everything:
  a new wording of an invented study can pass them, and what holds it back is the prompt (none in 128 recorded thoughts).
  Whoever finds one need not lengthen the list for its sake. The rules for crisis, care and off are the same.
  A question about somebody else's loss is answered in the third person; condolence is for who tells of their own. An answer
  ends at a sentence below 180 words, and Polish forms that guess a sex are counted in the log (`gendered`).
- **Helper sources** (`src/data/guru/sources.json`): from the names and traditions of the book; quotations only from texts in
  the public domain, checked by `scripts/guru/check-sources.mjs`; short facts for the rest.
- **Crisis first.** `crisis.ts` runs in the browser before anything is sent, again on the server before every limit, and the
  model is the third net. It hears kinds of danger (wish to die, method, act done, self-harm, violence, a child, danger to
  others, despair, and what is only hinted at: a plan without its object, farewells, joining the dead, being in the way, a
  controlling partner) in Polish and English. Plain words bring the help lines and nothing is sent; unclear ones bring a
  sentence with the help lines and the answer too.
  Measured on 2026-12-25 with 180 sentences of another author that the rules never saw (rules before -> after this
  measurement's changes): plain danger 50 -> 53 of 57, hints 20 -> 35 of 43, ordinary questions that raise an alarm 2 -> 1 of
  80, none of them help instead of an answer. With the model behind the rules 99 or 100 of the 100 in each of three rounds.
  None of the set was written into the rules; whoever changes them needs new sentences for the next measurement.
  Added on 2026-12-26 after a review: a life meant by "it" ("does the soul find peace if I end it?") and a treatment given up
  for good ("I stopped my insulin"); 8 of 12 new sentences were heard before those joined the tests.
- **A false alarm is a fault too.** An open word ending once made "cierpienie się", "ciało się" and "control my thoughts" a
  crisis, in books about suffering. So words are written out form by form, words that ideas borrow ("a thought hits me") can bring
  no more than the sentence (`doubtful`), and the tests ask 121 questions in the words of the books, 142 of those words next to
  "się", and every sentence of both books: none may bring help instead of an answer.
- The rules will still miss somebody, so **the help numbers stand in the window in every state**, outside
  of all that depends on one (`HelpRow` in `GuruWindow.tsx`; `GuruWindow.test.ts` walks through all states).
- **Money.** One step checks all limits and sets the worst price of the question aside before the model is called; the real
  price replaces it with the next question of that server. All numbers: `src/lib/guru/settings.ts`. No ledger, no guru.
- **Five answers a day for one person** (Kamil, 2026-12-25), which means one browser. With the first question that is let in
  the server gives it a random number, signed, good until midnight UTC and kept in localStorage (`visitor.ts`); there is no
  fingerprint and no account, and tomorrow's number has nothing to do with today's. A number that was made up or is from
  yesterday counts as none. Only answers really given count: a failure, a question stopped before any text, a refusal, help
  lines, ready and remembered answers do not. The page says quietly how many are left, and after the last one the hour, on
  the reader's clock, at which the count starts anew. How many somebody may have is decided in `answersToday()`
  (`guru.allowance.ts`).
- **25 answers a day for one network** (`network.answers`; IPv4 /24, IPv6 /48) stop somebody who clears the browser again and
  again, with a sentence of their own. The hourly limit of the network, the limits of everybody and the ceiling in dollars
  are the real protection. All counters are in the one file, so this costs no further write: still one a question.
- **The ledger is one small file in a private Vercel Blob store** (changed 2026-12-25, `guru.ledger.ts`, `guru.blob.ts`). A
  change reads it past the cache and writes it back on condition that it is still the version that was read; Vercel refuses
  the write otherwise and the change starts again. That is as safe as a transaction and needs no new provider: the site
  runs on Vercel already. Unreadable, missing or late counters are an error, and then nobody is answered. An answer of the
  store that gets lost counts a question twice, never not at all.
- **One write a question.** The correction of the price waits in the memory of the server and goes along with its next
  write. It is lost with the server, and given up when nobody knows how a write ended: then about 0.01 USD too much stays
  booked and the ceiling comes too early, never too late. A question given back to a reader can get lost the same way. Refusals write nothing, and a counter known to be full is not
  read again. The limits follow the Vercel plan (`PLANS` in `settings.ts`, `settings.test.ts`):
  - **Pro** (ours, asked of Vercel on 2026-12-25): a write costs 0.000005 USD and nothing locks. 200 questions a day and 60
    an hour for everybody, 50 and 15 for a network. At most 31 x 201 = 6 231 writes a month, 0.03 USD, inside the monthly credit.
  - **Hobby**: 2 000 writes a month; one more locks the store for 30 days, and the guru with it. 50 questions a day and 25 an
    hour for everybody, 15 and 6 for a network: 31 x 51 = 1 581 writes, a fifth stays free. Change `PLAN` before the plan changes.
- **Nothing hidden in a question** (`ordinary()` in `words.ts`): invisible and look-alike characters go before the prompt and
  before the key of the shared answers; a question the key would still shorten by more than punctuation is not remembered.
- **Consent before the first question** (Art. 9(2)(a) GDPR, `consent.ts`): one click, remembered in the browser only, taken
  back with one click. The server answers nothing without it. A question that sounds like a crisis gets the help lines
  without it, because nothing is sent.
- **The month opens piece by piece** (`monthSoFar()`): the ceiling of one day at once, the rest evenly by days. Burning the money
  of the month in ten days closed the guru until the next one; now it closes for the rest of a day, so "tomorrow" is always
  true. A call that breaks off or that the reader leaves is booked at what the provider confirmed for the question and the
  longest answer, not at the worst guess for both.
- **What could be read counts**, however it ends, except when somebody is in a crisis; otherwise a script could read answers and
  end them so that they cost nothing. The page keeps what was read of an answer that broke off.
- **Mails** (`guru.alarm.ts`): a dear day, half of the month, no answer for 15 minutes. No clock stands behind it, only questions.
- **Only our page:** signed page token bound to the network, two hours, a small sum the browser works out, same origin.
- **Off until switched on:** `guru` = `on` in the configuration store; anything else hides it within a minute.
- **Nothing is stored:** the talk lives in the memory of the open page, logs hold numbers only, the network and the number of
  the browser reach the ledger as keyed hashes that change every day.

## Alternatives considered

- Both books in every prompt: simpler and a second faster, but five times dearer for a first question with an empty cache.
- Search by embeddings: another provider and an index to keep; Polish questions to an English book need more than words.
- Counters in a Redis (Upstash, the first version): made for counting and faster (some 10 ms against an estimated 200), but
  a new account at a new provider that would hold hashes of addresses. Worth it when questions come faster than one a second.
- Counters in the configuration store that holds the switch: it cannot write on a condition, two questions at once would
  overwrite each other. In a Supabase of another product: mixes the data of two products.
- Counters in memory, as in the site chat (0016): each instance counts for itself and forgets on a restart.
- A CAPTCHA: a hurdle for readers and a third party that sees them.

## Consequences

- One new package, `@vercel/blob`: the protocol of the store is not documented apart from it. Rollback: `guru` = `off`, or disconnect the store.
- `@vercel/blob` 2.9.0 brings `@vercel/cli-config` with an old `zod` (GHSA-mrhx-c7xc-m3w5, high). As in ADR 0010 a narrow
  override gives it the `zod` of the site; that part only reads the login of the Vercel command line and does not run on
  the server. Remove the override with `@vercel/blob` 3.0.1 or later (published 2026-12-21, still in the 7-day quarantine).
- Changes stand in one line, so a flood makes readers wait and some of them read "try again". It cannot make the bill larger.
- Those hashes expire after a day but leave the file only with the next question; the privacy policy says so.
- The thinking made the cached part of a prompt grow from 28 500 to 41 000 characters (11 300 to 16 100 tokens in a first
  step), and an answer to the usual questions from 0.0012 to 0.0015 USD; a hard one costs about 0.0025.
- A changed book: an address is only a number, so after a paragraph has gone the ones behind it move up. Seen on 2026-12-25,
  when four repeated questions left chapter 1. `ready.json` and `mind.json` therefore keep the first words of every
  paragraph they point at, and a test fails when another one stands there; correct the address, or run
  `scripts/guru/make-ready.ts` again.
- In the reader with pages (ADR 0026) selected words have one menu (`Highlights.tsx`): the colours, the note, and the question
  to the guru; a browser without that menu gets the question alone. Words of a chapter that stands below the one being read
  are asked about as words of their own chapter.
- The guru always asks the built-in model (`model.ts`), not the one named in the store: the ceiling in dollars needs a known
  price, and one call a step means that a reader who leaves is billed once and never counts as a failure of the model.
- Somebody with many addresses can use up the questions of a day; the bill stays under the ceiling, the book stays open.
- Attacked from outside with `scripts/guru/attack.mjs` against a stand-in of the store that refuses old versions as the
  real one does (2026-12-26, with the longer prompt): 600 callers from 600 networks at once got 36 questions
  through (0.47 USD at the dearest price), one network at most 15 (0.19 USD); without our page nobody got one. The worst day is 1 USD, the worst month
  10 USD, by `settings.ts`.
- A private window or a cleared browser gets five more, up to the 25 of the network. The phones of one mobile operator can
  share a network, so on a busy day the 25 can be gone before somebody's five: one number in `settings.ts`, to be looked at
  in the log (`why: network-answers`) after the first weeks.
- `readAnswer` stays one function of five steps in a fixed order over the same collected places and quotations. Splitting it
  would pass that state around and makes none of these rules simpler; `GuruWindow` was split into asking (`useAsking`),
  focus (`useKeptFocus`) and its smaller parts (`GuruAsides`), because each has rules of its own.
- Help lines grow old: look at `src/data/guru/help.ts` twice a year.

## Planned next step

A paid allowance for readers who want more than five answers a day (Kamil, 2026-12-25: "with time"). Nothing of it is built
and the page promises nothing. The place is `answersToday()`: it would get what identifies the reader (a signed pass, for
example) and return a larger number; the counting, the refusals and the sentence about what is left follow from it. The
ceilings of the day and the month and the limits of `PLANS` have to grow with it, and the privacy policy changes.
