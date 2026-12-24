import { plainText, type Block, type HeadingBlock } from "../books/model.ts";

/** A heading inside a page, for the contents. */
export interface Section {
  title: string;
  /** Address on its page: "b12" = the twelfth block. */
  hash: string;
}

export interface Exercise {
  /** What it is about. */
  title: string;
  /** Its kind ("Reflection"), when the title is the topic. */
  note?: string;
  hash: string;
}

export interface ExerciseGroup {
  /** Address and title of the chapter. */
  id: string;
  chapter: string;
  items: Exercise[];
}

const nameOf = (text: string) => plainText(text).replace(/\s*:$/, "");
const address = (index: number) => `b${index + 1}`;

/** Every heading of the second level; `opening` = also the title of the list a book opens with. The same
 *  rule as in the printed contents (scripts/books/pdf/pages.js, `named`). */
export function sectionsOf(blocks: Block[], opening = false): Section[] {
  return blocks.flatMap((b, i) => {
    if (b.kind === "h" && b.level === 2) return [{ title: nameOf(b.text), hash: address(i) }];
    if (opening && i === 0 && b.kind === "list" && b.title)
      return [{ title: nameOf(b.title), hash: address(i) }];
    return [];
  });
}

/** Longest label that is a name; a sentence that leads in ("Here are themes …") is none. */
const LABEL = 46;

function exercisesOf(blocks: Block[]): Exercise[] {
  const found: (Exercise & { under: string })[] = [];
  let last: HeadingBlock | null = null;
  blocks.forEach((b, i) => {
    const before = blocks[i - 1];
    const heading = before?.kind === "h" ? before : null;
    const add = (title: string, hash = address(i)) =>
      found.push({ title, hash, under: last && last !== heading ? nameOf(last.text) : "" });
    if (b.kind === "h") last = b;
    if (b.kind === "practice") add(nameOf(b.title));
    if (b.kind !== "list") return;
    if (b.role === "questions") {
      const own = b.title && plainText(b.title).length <= LABEL ? nameOf(b.title) : "";
      const title = own || (heading ? nameOf(heading.text) : "");
      if (title) add(title);
    } else if (b.entries) {
      b.items.forEach((item, k) => add(nameOf(item.head ?? item.text), `${address(i)}-${k + 1}`));
    } else if (b.role === "steps" && heading) add(nameOf(heading.text));
  });
  // "Reflection" five times in a chapter says nothing: there the topic it stands under is the name
  const times = (title: string) => found.filter((e) => e.title === title).length;
  return found.map(({ under, ...e }) =>
    under && times(e.title) > 1 ? { title: under, note: e.title, hash: e.hash } : e,
  );
}

/** Every reflection, practice, set of steps and entry of a long list, by chapter, in the order of the book:
 *  the list "Exercises" at the end of the printed book, with addresses instead of page numbers. */
export function exerciseGroups(
  pages: { id: string; kind: string; title: string; blocks: Block[] }[],
): ExerciseGroup[] {
  return pages
    .filter((p) => p.kind === "chapter")
    .map((p) => ({ id: p.id, chapter: p.title, items: exercisesOf(p.blocks) }))
    .filter((g) => g.items.length > 0);
}
