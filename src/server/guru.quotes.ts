/**
 * Quotations: only words that stand in our data may wear quotation marks. Compared before anything is taken
 * off, or an invented sentence loses its marks and passes for prose. Pure.
 */
import { plainWords, POLISH } from "../lib/guru/words";
import { blockText, type Knowledge } from "./guru.knowledge";

/** Shorter than this, words in quotation marks are a term ("Holy 5"), not a quotation. */
const QUOTE_WORDS = 4;

/** Stands where an invented quotation was. The sentence around it goes, so its words are not needed. */
export const INVENTED = "\uF8FE";

/** The shape of quotation marks, dashes and spaces does not make other words; anything else does. */
const even = (s: string): string =>
  s
    .replace(/[“”„«»]/g, '"')
    .replace(/[‘’‚]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/\s*-\s*/g, "-")
    .replace(/…/g, "...")
    .replace(/\s+/g, " ")
    .trim();

export const count = (s: string): number =>
  s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** Whole words only: "art" does not stand in "heart". `t` went through `even` already. */
function standsInEven(t: string, quote: string): boolean {
  const q = even(quote);
  if (!q) return false;
  for (let at = t.indexOf(q); at >= 0; at = t.indexOf(q, at + 1)) {
    const before = t[at - 1] ?? " ";
    const after = t[at + q.length] ?? " ";
    if (!/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after)) return true;
  }
  return false;
}

export const standsIn = (text: string, quote: string): boolean => standsInEven(even(text), quote);

/** Everything that may be quoted, the names of the chapters too, one long text per knowledge: 300 000 characters are evened once. */
const quotable = new WeakMap<Knowledge, string>();
export function quotableOf(k: Knowledge): string {
  const known = quotable.get(k);
  if (known !== undefined) return known;
  const all = [
    ...[...k.chapters.values()].flatMap(({ page }) => [page.title, ...page.blocks.map(blockText)]),
    ...[...k.sources.values()].flatMap((s) => s.quotes),
  ];
  // the sign between two paragraphs keeps a quotation from running over the edge
  const text = all.map(even).join(" ¶ ");
  quotable.set(k, text);
  return text;
}

const QUOTED = /[„“”"«]([^„“”"«»\n]{1,900})[”“"»]/g;
/**
 * The same between single marks, which are apostrophes most of the time: one inside a word ("don't"), one that
 * begins a shortened word ("'tis"), and one after an s with the real end still to come ("the elders' way")
 * neither open nor close anything.
 */
const SINGLE =
  /(?<![\p{L}\p{N}'’])['‘‚](?!(?:tis|twas|em|n|cause|til|till|round|\d\ds?)(?!\p{L}))(?=[\p{L}\p{N}„"…])((?:[^'‘’‚\n]|(?<=\p{L})['’](?=\p{L})|(?<=s)['’](?= \p{Ll}(?:[^'‘’‚\n]|(?<=\p{L})['’](?=\p{L})){0,300}['’](?!\p{L}))){1,900})['’](?![\p{L}\p{N}])/giu;

interface Words {
  k: Knowledge;
  /** What the visitor wrote. */
  question: string;
  /** In a thought nothing may pass for somebody's words; elsewhere a Polish answer translates the book. */
  thought: boolean;
}

/** A paragraph whose quotations were compared with the book, the sources and the question. */
export function compareQuotes(
  paragraph: string,
  { k, question, thought }: Words,
  bare: (s: string) => string,
): string {
  const asked = plainWords(question);
  const verdict = (all: string, inside: string): string => {
    const words = bare(inside).trim();
    if (count(words) < QUOTE_WORDS) return all;
    const core = words.replace(/[.,;!?…]+$/, "");
    // the visitor's own words come back without the marks
    if (asked.includes(plainWords(core))) return inside;
    if (standsInEven(quotableOf(k), core)) return all;
    // so does a translation, which cannot stand word for word in an English book
    if (!thought && words.search(POLISH) >= 0) return inside;
    return INVENTED + (/[.!?…]$/.exec(words)?.[0] ?? "");
  };
  return paragraph.replace(QUOTED, verdict).replace(SINGLE, verdict);
}

const DOUBLE_MARK = /[„“”"«»]/g;
const SINGLE_OPENS =
  /(?<![\p{L}\p{N}'’])['‘‚](?!(?:tis|twas|em|n|cause|til|till|round|\d\ds?)(?!\p{L}))(?=\p{L})/iu;

/** Whether a quotation has begun and not ended: it waits until it can be compared. */
export function quoteIsOpen(text: string): boolean {
  if ((text.match(DOUBLE_MARK)?.length ?? 0) % 2) return true;
  // single marks never reach over the end of a line, so an apostrophe holds up one line at most
  const line = text.trimEnd().split("\n").at(-1) ?? "";
  return SINGLE_OPENS.test(line.replace(SINGLE, ""));
}
