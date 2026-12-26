import { ordinary, plainWords } from "./words";

export interface Net {
  sure: RegExp[];
  maybe: RegExp[];
  /** The same words, meant otherwise: taken out before the net looks. This one and the next find all of them
   *  (flag g). */
  harmless: RegExp;
  /** May be about ideas and may be about people: never enough for help instead of an answer. */
  doubtful: RegExp;
}

/** "~" = up to three words between, "~~" = up to seven; a sentence does not reach into the next one. */
const written = (sources: string[]): string =>
  `\\b(?:${sources.join("|")})(?![a-z0-9])`
    .replace(/~~/g, "(?: [a-z0-9]+){0,7} ")
    .replace(/~/g, "(?: [a-z0-9]+){0,3} ");
/** Patterns of our own, put together once when the page loads; nothing a reader writes becomes one. That they
 *  stay quick on whatever he writes is measured in crisis.test.ts. */
export const net = (...sources: string[]): RegExp => new RegExp(written(sources));
export const nets = (...sources: string[]): RegExp => new RegExp(written(sources), "g");
export const oneOf = (words: string): string => `(?:${words.trim().split(/\s+/).join("|")})`;

/** Lower case without accents; every end of a sentence becomes a dot that no gap can cross. */
export const english = (text: string): string =>
  plainWords(ordinary(text))
    .replace(/'ll\b/g, " will")
    .replace(/'d\b/g, " would")
    .replace(/'/g, "")
    .replace(/\.{2,}|…/g, " ") // somebody hesitates; the sentence goes on
    .replace(/[.!?;\n]+/g, " . ")
    .replace(/[^a-z0-9.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
