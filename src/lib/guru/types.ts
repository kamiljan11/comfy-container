import type { Lang } from "../../i18n";
import type { BookKey } from "../reader/pages";

/** What travels between the page and the server. The words of the guru are already checked when they
 *  arrive here (src/server/guru.answer.ts); the page only draws them. */

/** A paragraph of a book, as the reader addresses it: /ksiazki/<book>/<id>#b<block>. */
export interface Spot {
  book: BookKey;
  id: string;
  /** 1-based; 0 = the chapter as a whole. */
  block: number;
}

export interface Place extends Spot {
  /** Number of the chapter; null for the preface and the like. */
  number: number | null;
  title: string;
}

export interface SourceRef {
  id: string;
  name: string;
  author: string;
  url: string;
}

/**
 * book: the answer stands in the book and names the place. beside: not in the book, a named source is
 * close to it. both: a bit of each. thought: neither settles it, the guru reasons on from them. unknown: a
 * fact that neither has. care: a matter for a doctor, a lawyer or an adviser. unplaced: the
 * model named no place that exists. off: not a question for this chat.
 */
export type AnswerKind =
  "book" | "beside" | "both" | "thought" | "unknown" | "care" | "unplaced" | "off";

export interface GuruQuote {
  text: string;
  place?: Place;
  source?: SourceRef;
}

export interface GuruAnswer {
  kind: AnswerKind;
  paragraphs: string[];
  /** Word for word from the book or from a source, compared by code. */
  quotes: GuruQuote[];
  places: Place[];
  sources: SourceRef[];
  /** Ids of src/data/guru/cautions.ts: a practice in the answer is not for everybody. */
  cautions: string[];
}

/** What a reader has left of today's answers, and from when (ms) the counting starts anew. */
export interface Quota {
  left: number;
  again: number;
  /** Whose number it is: the reader's own five, or what the network around has left when that is less. */
  by: "reader" | "network";
}

/** The number of a browser as the server signed it (visitor.ts), good until a moment (ms). */
export interface VisitorPass {
  token: string;
  until: number;
}

export type GuruReply =
  /** Without a quota the answer was a ready one and took nothing from it. */
  | { ok: true; answer: GuruAnswer; quota?: Quota }
  /** The guru steps out of the role; the page shows src/data/guru/help.ts. */
  | { ok: true; crisis: true }
  /** The reader has had all answers of the day. */
  | { ok: true; pause: "answers"; quota: Quota }
  /** Another limit is used up: of this talk, of this visitor or network, of everybody. `again`: from when (ms)
   *  it lets in; that is always true, also for the money (guru.guard.ts). */
  | { ok: true; pause: "talk" | "visitor" | "day"; again: number }
  /** old-page: the token of the page is missing, too old or not worked out. no-consent: the page did not
   *  ask for it, which our own page always does. */
  | { ok: false; error: "off" | "empty" | "no-consent" | "old-page" }
  /** api-error: store, model or connection. filtered: the provider's own filter refused. The quota comes when
   *  some of the answer could be read, because then it counts. */
  | { ok: false; error: "api-error" | "filtered"; quota?: Quota };

/** An answer on its way: a number for a browser that had none, checked paragraphs so far, then the whole reply. Without the last one the
 *  connection was cut. "start" also comes again when a second model had to take over. */
export type GuruEvent =
  | ({ type: "visitor" } & VisitorPass)
  | { type: "start" }
  | { type: "text"; paragraphs: string[] }
  | { type: "done"; reply: GuruReply };

/** What a page of the books needs to show the guru; token null = it is switched off. */
export interface GuruPage {
  token: string | null;
}

export interface GuruTurn {
  question: string;
  answer: string;
}

export interface GuruAsk {
  question: string;
  /** Language of the page; the answer follows the question, this settles "ego?". */
  lang: Lang;
  earlier: GuruTurn[];
  /** Where the reader is. The server takes the text from its own copy of the book. */
  spot?: Spot;
  /** Words the reader marked; used only when they stand in that place. */
  words?: string;
  /** Token of the page and the sum worked out for it (src/lib/guru/work.ts). */
  page: { token: string; work: number };
  /** The reader agreed that the question goes to the AI model (src/lib/guru/consent.ts). */
  agreed: boolean;
  /** The number of the browser, "" when it has none yet (src/lib/guru/visitor.ts). */
  visitor: string;
}
