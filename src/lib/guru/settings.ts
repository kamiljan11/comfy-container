/**
 * Every number of the guru in one place: what it may cost, how often it may be asked, how long things
 * may be. Read by the page (length of the field) and by the server, which alone decides. What each limit
 * stops, measured: docs/adr/0020. After a change: npx vitest run src/server/guru
 */

/**
 * How often may be asked, by the plan of the Vercel account that keeps the counters (guru.blob.ts). Every
 * accepted question is one write of the file, refused ones are none, and the mail of a dear day is one more.
 * On Pro a write costs 0.000005 USD. On Hobby the 2 000 writes of a month are all there is: one more and
 * the store is locked for 30 days, and the guru with it. So 31 days have to fit into four fifths of them;
 * the rest is for writes that came second and for looking at the store in the panel (settings.test.ts).
 */
export const PLANS = {
  pro: {
    writesAMonth: Infinity,
    /**
     * One browser, known by the number the server gave it (visitor.ts). `day`: answers really given, five a
     * person by Kamil's decision of 2026-12-25; what fails or is no answer does not count (guru.server.ts).
     * `tries`: accepted questions, whatever became of them, so that failing for free has an end too.
     */
    visitor: { minute: 8, day: 5, tries: 15 },
    /** One address with those around it (IPv4 /24, IPv6 /48): a home, an office, a school, phones of one
     *  operator. `answers` is what stops somebody who clears the browser again and again; `hour` and `day`
     *  count questions. All far below everybody's, or one network could close the guru for all others. */
    network: { hour: 15, day: 50, answers: 25 },
    /** Forty readers a day who ask all their questions. */
    everybody: { hour: 60, day: 200 },
  },
  hobby: {
    writesAMonth: 2_000,
    visitor: { minute: 6, day: 5, tries: 10 },
    network: { hour: 6, day: 15, answers: 10 },
    everybody: { hour: 25, day: 50 },
  },
} as const;
/** The team of kamiljan.com is on Pro (asked of Vercel on 2026-12-25). Change it before the plan changes. */
export const PLAN: keyof typeof PLANS = "pro";

export const GURU = {
  question: {
    /** Characters. Enough for a real question, too little for a text to translate or rewrite. */
    max: 500,
  },
  talk: {
    /** Questions with one page token; a reload starts a new talk. */
    maxQuestions: 10,
    /** How much of the talk goes to the model again. */
    earlierTurns: 2,
    earlierChars: 500,
  },
  answer: {
    /** Tokens, the model's thinking included. A normal answer takes 200 to 500; with 1500 two of 76
     *  were cut in the middle (24.12.2026), with 2500 one of 76 hard ones (26.12.2026). */
    maxOutput: 3500,
    /** The first step only names chapters. It takes about a second; one that hangs is asked again. */
    maxWhere: 40,
    whereLimitMs: 7_000,
    timeLimitMs: 25_000,
  },
  page: {
    /** A page token is good this long; an open page fetches a new one by itself. */
    tokenMinutes: 120,
    /** Nobody reads the window and types a question faster. */
    minAgeMs: 1200,
    /** Leading zero bits of the little sum a browser works out once per token: 2^13 tries, a blink
     *  for one reader, a cost for somebody who opens thousands of pages. */
    workBits: 13,
  },
  visitor: PLANS[PLAN].visitor,
  network: PLANS[PLAN].network,
  everybody: PLANS[PLAN].everybody,
  /** US dollars. A question is paid for in advance at its worst price and corrected after the answer,
   *  so a hundred questions at once cannot go over it either. The correction waits in the server for the
   *  next question (guru.ledger.ts), so the books are a little ahead of the bill, never behind it. */
  money: { day: 1, month: 10, tellKamilAt: 0.5 },
  /** Answers to a first question that somebody asked before: kept in memory, without the question. */
  memory: { hours: 24, answers: 200, maxChars: 160 },
} as const;
