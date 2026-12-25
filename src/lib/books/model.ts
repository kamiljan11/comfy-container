// One structured source for both books. The PDF, the phone reader and the EPUB
// are all made from src/data/books/{short,full}.json, built by
// scripts/books/build-model.ts. Never edit the JSON by hand.

/** Plain text with small markdown: *em*, **strong**, [text](url), and the
 *  author's signs as named marks ([[think]] ...). Other characters are literal;
 *  a literal `*`, `[` or `\` is written with a `\`. */
export type Inline = string;

/** The author's signs. They stand in the text as `[[name]]`; renderers draw
 *  them. The value is the sign as it stands in the source. */
export const MARKS = {
  video: "▶️",
  look: "🔎",
  write: "✏️",
  think: "🤔",
} as const;

export type MarkName = keyof typeof MARKS;

export const MARK_PATTERN = /\[\[(video|look|write|think)\]\]/g;

export interface TextBlock {
  /** lead = opening paragraph of a chapter; closing = its "In the end ..." paragraph. */
  kind: "lead" | "p" | "closing";
  text: Inline;
}

export interface HeadingBlock {
  kind: "h";
  level: 2 | 3;
  text: Inline;
}

export type ListRole = "plain" | "questions" | "definitions" | "words" | "steps";

export interface ListItem {
  /** Name of the item ("Meditation."), shown before or above the text. */
  head?: Inline;
  /** May be empty when the item is only a head. */
  text: Inline;
  note?: Inline;
}

export interface ListBlock {
  kind: "list";
  role: ListRole;
  /** The author's own label above the list ("Reflection:"). */
  title?: Inline;
  /** Number of the first step, when the list goes on counting after a paragraph; default 1. */
  start?: number;
  /** A long run of named entries, each with its paragraph: every `head` is a heading of its own. */
  entries?: true;
  items: ListItem[];
}

export interface IdeaBlock {
  kind: "idea";
  /** A warning beside an advice that can harm: no page may hide it or part it from the block above.
   *  Our words, not the author's. */
  tone?: "warning";
  title: Inline;
  text: Inline[];
}

export interface QuoteBlock {
  kind: "quote";
  text: Inline;
  by?: Inline;
}

export interface LinkBlock {
  kind: "link";
  text: Inline;
  /** Absolute URL. */
  href: string;
  /** Chapter id in the OTHER edition, when the link means "the same chapter there". */
  to?: string;
}

export interface PracticeBlock {
  kind: "practice";
  title: Inline;
  /** How often ("(Practice once a week)"). */
  when?: Inline;
  blocks: Block[];
  links: LinkBlock[];
}

export interface FigureBlock {
  kind: "figure";
  /** Id of the picture. The renderer owns the file. */
  id: string;
  /** What is to be seen and where it stands, for screen readers. It does not repeat the caption.
   *  Not the author's words. */
  alt: string;
  /** The author's words under the picture. */
  caption?: Inline;
  /** Our line under a work of somebody else ("Used with permission."). Not the author's words. */
  credit?: Inline;
  /** Our line for the page "Picture credits": author, title, year where sure. */
  source?: Inline;
}

export interface FaqBlock {
  kind: "faq";
  q: Inline;
  a: Inline;
}

export type Block =
  | TextBlock
  | HeadingBlock
  | ListBlock
  | IdeaBlock
  | QuoteBlock
  | PracticeBlock
  | LinkBlock
  | FigureBlock
  | FaqBlock;

export interface Part {
  title: Inline;
  /** With a `picture`, these words are its caption. */
  intro?: Inline;
  /** Picture of the part page, id and alt as in FigureBlock; without it the part has its drawing. */
  picture?: { id: string; alt: string };
  /** As FigureBlock.credit and .source, for the picture of the part page. */
  credit?: Inline;
  source?: Inline;
}

export interface Chapter {
  /** Slug of the title, unique in the book. */
  id: string;
  /** 1-based index into Book.parts (parts[part - 1]); null before Part one. */
  part: number | null;
  /** One running count through the whole book; null for unnumbered matter. */
  number: number | null;
  title: string;
  /** Shorter form for running heads. Navigation only. */
  short?: string;
  blocks: Block[];
  /** Id of the chapter's picture card. */
  plate?: string;
}

export interface Book {
  key: "short" | "full";
  /** Title and edition are cover data, not part of the running text. */
  title: string;
  edition: string;
  /** One sentence of the author on what the book is about; for shops and libraries. */
  about: string;
  /** Day of this edition, YYYY-MM-DD. */
  date: string;
  /** Lines of the imprint, the same in every form. Not the author's words. */
  imprint: Inline[];
  front: Block[];
  parts: Part[];
  chapters: Chapter[];
  /** Matter after the last chapter. */
  back: Block[];
}

/** Reading order of every piece of the author's text in one block. */
export function blockStrings(block: Block): string[] {
  switch (block.kind) {
    case "lead":
    case "p":
    case "closing":
    case "h":
    case "link":
      return [block.text];
    case "list":
      return [
        ...(block.title ? [block.title] : []),
        ...block.items.flatMap((i) => [i.head ?? "", i.text, i.note ?? ""]).filter(Boolean),
      ];
    case "idea":
      return [block.title, ...block.text];
    case "quote":
      return [block.text, ...(block.by ? [block.by] : [])];
    case "practice":
      return [
        block.title,
        ...(block.when ? [block.when] : []),
        ...block.blocks.flatMap(blockStrings),
        ...block.links.flatMap(blockStrings),
      ];
    case "figure":
      return block.caption ? [block.caption] : [];
    case "faq":
      return [block.q, block.a];
  }
}

/** Lines of the page "Picture credits" (FigureBlock.source, Part.source), in the order of the book.
 *  Not the author's words, so blockStrings does not count them. */
export function pictureSources(book: Book): Inline[] {
  const of = (blocks: Block[]): Inline[] =>
    blocks.flatMap((b) => {
      if (b.kind === "practice") return of(b.blocks);
      return b.kind === "figure" && b.source ? [b.source] : [];
    });
  const out = of(book.front);
  let part = 0;
  for (const chapter of book.chapters) {
    if (chapter.part !== null && chapter.part !== part) {
      part = chapter.part;
      const source = book.parts[part - 1].source;
      if (source) out.push(source);
    }
    out.push(...of(chapter.blocks));
  }
  return [...out, ...of(book.back)];
}

/** Reading order of the whole book: front, chapters (a part's title and intro
 *  stand before its first chapter), back. */
export function bookStrings(book: Book): string[] {
  const out = book.front.flatMap(blockStrings);
  let part = 0;
  for (const chapter of book.chapters) {
    if (chapter.part !== null && chapter.part !== part) {
      part = chapter.part;
      const p = book.parts[part - 1];
      out.push(p.title, ...(p.intro ? [p.intro] : []));
    }
    out.push(chapter.title, ...chapter.blocks.flatMap(blockStrings));
  }
  out.push(...book.back.flatMap(blockStrings));
  return out;
}

/** Inline markdown to plain text, without the marks. */
export function plainText(inline: Inline): string {
  return inline
    .replace(MARK_PATTERN, "")
    .replace(/(?<!\\)\[((?:\\.|[^\]\\])*)\]\([^)]*\)/g, "$1")
    .replace(/(?<!\\)\*/g, "")
    .replace(/\\([*[\]\\])/g, "$1")
    .trim();
}
