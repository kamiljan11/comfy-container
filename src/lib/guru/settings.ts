/**
 * Every number of the guru in one place: what it may cost, how often it may be asked, how long things
 * may be. Read by the page (length of the field) and by the server, which alone decides. What each limit
 * stops, measured: docs/adr/0020. After a change: npx vitest run src/server/guru
 */
export const GURU = {
  question: {
    /** Characters. Enough for a real question, too little for a text to translate or rewrite. */
    max: 500,
  },
  talk: {
    /** Questions with one page token; a reload starts a new talk. */
    maxQuestions: 20,
    /** How much of the talk goes to the model again. */
    earlierTurns: 2,
    earlierChars: 500,
  },
  answer: {
    /** Tokens, the model's thinking included. A normal answer takes 200 to 500; with 1500 two of 76
     *  were cut in the middle (24.12.2026). */
    maxOutput: 2500,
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
  /** One address (IPv6: one /64, which is what a household gets). */
  visitor: { minute: 4, day: 30 },
  /** The addresses around it (IPv4 /24, IPv6 /48): an office or a school, or somebody who changes theirs. */
  network: { day: 100 },
  everybody: { hour: 100, day: 400 },
  /** US dollars. A question is paid for in advance at its worst price and corrected after the answer,
   *  so a hundred questions at once cannot go over it either. */
  money: { day: 1, month: 10, tellKamilAt: 0.5 },
  /** Answers to a first question that somebody asked before: kept in memory, without the question. */
  memory: { hours: 24, answers: 200, maxChars: 160 },
} as const;
