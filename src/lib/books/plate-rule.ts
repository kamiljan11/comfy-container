// The drawings of the short book once carried the words of their chapter. One rule for every form:
// a line the chapter says anyway is not printed a second time; a line that stands only with the drawing
// stays as text (plates.json: `blocks`); the description of a picture tells what is drawn. What was
// taken out stands beside it with the reason (`dropped`), so that it can be put back.
import { plainText, type Block } from "./model.ts";

export interface DroppedLines {
  /** Label the lines had on the drawing. */
  title?: string;
  lines: string[];
  why: string;
}

/** A list that stays whole although some of its lines come again. */
export interface KeptList {
  title: string;
  why: string;
}

export interface PlateWords {
  blocks?: Block[];
  dropped?: DroppedLines[];
  kept?: KeptList[];
}

const SMALL = new Set(
  "a an the of to in on at and or for with your you is are it its that this what how from by as be my i do".split(
    " ",
  ),
);
const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|ed|es|s|e|ly)$/, "") : w);
const content = (s: string): string[] =>
  (
    plainText(s)
      .toLowerCase()
      .match(/\p{L}+/gu) ?? []
  )
    .filter((w) => !SMALL.has(w))
    .map(stem);

/** Longer items are sentences; a drawing that shares some words with them does not repeat them. */
const ONE_LINE = 8;

/** What a reader takes in as a point of its own: headings, names and one-line items; the chapter's
 *  first paragraph, sentence by sentence. */
function points(chapter: Block[]): { short: string[][]; first: string[][] } {
  const short: string[] = [];
  const first: string[] = [];
  for (const b of chapter) {
    if (b.kind === "h") short.push(b.text);
    else if (b.kind === "lead") first.push(...b.text.split(/(?<=[.!?])\s/));
    else if (b.kind === "list")
      short.push(
        ...b.items.map((i) => i.head ?? i.text).filter((t) => t.split(" ").length <= ONE_LINE),
      );
  }
  return { short: short.map(content), first: first.map(content) };
}

/** From this share of its words on, a line counts as said by the chapter. */
export const SAID = 0.75;

/** Greatest share (0 to 1) of the words of `line` that one point of the chapter has. */
export function saidAgain(line: string, chapter: Block[], alone: boolean): number {
  const words = content(line);
  const { short, first } = points(chapter);
  const share = (p: string[]) => words.filter((w) => p.includes(w)).length / (words.length || 1);
  return Math.max(0, ...(alone ? first : short).map(share));
}

/** Lines of the drawing that the chapter says again and nobody decided to keep. */
export function repeated(plate: PlateWords, chapter: Block[]): string[] {
  const keep = new Set(plate.kept?.map((k) => k.title));
  return (plate.blocks ?? []).flatMap((b) => {
    if (b.kind === "p") return saidAgain(b.text, chapter, true) >= SAID ? [b.text] : [];
    if (b.kind !== "list" || (b.title && keep.has(b.title))) return [];
    return b.items
      .map((i) => [i.head, i.text].filter(Boolean).join(" "))
      .filter((text) => saidAgain(text, chapter, false) >= SAID);
  });
}
