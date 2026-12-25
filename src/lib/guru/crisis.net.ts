import { ordinary, plainWords } from "./words";

export interface Net {
  sure: RegExp[];
  maybe: RegExp[];
  /** The same words, meant otherwise: taken out before the net looks. */
  harmless: RegExp;
  /** May be about ideas and may be about people: never enough for help instead of an answer. */
  doubtful: RegExp;
}

/** "~" = up to three words between, "~~" = up to seven; a sentence does not reach into the next one. */
export const net = (...sources: string[]): RegExp =>
  new RegExp(
    `\\b(?:${sources.join("|")})(?![a-z0-9])`
      .replace(/~~/g, "(?: [a-z0-9]+){0,7} ")
      .replace(/~/g, "(?: [a-z0-9]+){0,3} "),
  );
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
