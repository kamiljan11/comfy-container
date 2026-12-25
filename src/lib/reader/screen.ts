import type { Block } from "../books/model";
import { countWords, type ReaderPage } from "./pages";

/** A page as the site shows it. The words of the book stay as they are in its files; only a heading that
 *  has nothing under it is left out here. In the short book "Simplified Practical Spirituality²" closes the
 *  opening pages: a list of videos stood under it, which the edition left out. The PDF sets it on the title
 *  page of part one, but on a screen it would be a page of its own with nothing on it. */
export function forScreen(page: ReaderPage): ReaderPage {
  const blocks = withoutBareHeadings(page.blocks);
  if (blocks.length === page.blocks.length) return page;
  const gone = new Set(page.blocks.slice(blocks.length).map((_, i) => `b${blocks.length + i + 1}`));
  return {
    ...page,
    blocks,
    words: page.words - countWords(page.blocks.slice(blocks.length)),
    ...(page.sections ? { sections: page.sections.filter((s) => !gone.has(s.hash)) } : {}),
  };
}

/** Headings at the very end only: the address of a paragraph is its number, which must not change. */
export function withoutBareHeadings(blocks: Block[]): Block[] {
  let end = blocks.length;
  while (end > 0 && blocks[end - 1].kind === "h") end--;
  return blocks.slice(0, end);
}

/** Headings with nothing of their own under them, 1-based: followed by the end or by a heading that is not
 *  below them. */
export const bareHeadings = (blocks: Block[]): number[] =>
  blocks.flatMap((b, i) => {
    if (b.kind !== "h") return [];
    const next = blocks[i + 1];
    return !next || (next.kind === "h" && next.level <= b.level) ? [i + 1] : [];
  });
