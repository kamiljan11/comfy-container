import {
  blockStrings,
  pictureSources,
  plainText,
  type Block,
  type Book,
  type Inline,
  type Part,
} from "../books/model.ts";
import { exercises, headings, type ExerciseGroup, type Place } from "../books/matter.ts";
import { editionLines } from "./imprint.ts";
import type { NameLink } from "./inline.ts";

/** A heading inside a page, for the contents. */
export interface Section {
  title: string;
  /** Address on its page (hashOf). */
  hash: string;
}

/** Address of a place on its page: "b12" = the twelfth block, "b3-12" = an entry of a long list. */
export const hashOf = ({ block, item }: Pick<Place, "block" | "item">): string =>
  item === undefined ? `b${block + 1}` : `b${block + 1}-${item + 1}`;

const sectionsOf = (places: Place[]): Section[] =>
  places.map((p) => ({ title: p.title, hash: hashOf(p) }));

/** One address of the reader: a chapter, or the matter before and after the chapters. */
export interface PageInfo {
  id: string;
  kind: "front" | "chapter" | "back";
  /** The author's title; empty for front and back matter, which the interface names itself. */
  title: string;
  short: string;
  number: number | null;
  /** 1-based part this chapter belongs to. */
  part: number | null;
  words: number;
  /** Second level of the contents: headings inside the page, where the printed book lists them too. */
  sections?: Section[];
}

/** Description and words of an old picture slide (src/data/books/plates.json, by plate id). */
export interface Plate {
  alt: string;
  blocks: Block[];
}
export type Plates = Record<string, Plate>;

export interface ReaderPage extends PageInfo {
  blocks: Block[];
  /** Picture of the chapter: the id of its drawing and the words that stand with it. */
  plate?: Plate & { id: string };
  /** Set on the first chapter of a part: its title page stands above the chapter. */
  opensPart?: Part & { number: number };
  /** On the last page: where the pictures of the book come from. */
  sources?: Inline[];
  /** On the last page: every exercise of the book, by chapter, and the imprint. */
  exercises?: ExerciseGroup[];
  edition?: Inline[];
}

/** Headings of what stands after the book, in the language of the book; `hash` is their address. */
export const CREDITS_TITLE = "Picture credits";
export const EXERCISES = { title: "Exercises", hash: "exercises" };
export const CREDITS = { title: CREDITS_TITLE, hash: "credits" };
export const EDITION = { title: "About this edition", hash: "edition" };
/** The author's disclaimer is the text of the last page: its first block. */
export const DISCLAIMER = { title: "Disclaimer", hash: "b1" };

/** A long paragraph of small print, sentence by sentence, so that it can be read. Every word and sign
 *  stays; only the breaks are new. */
export const sentences = (text: Inline): Inline[] => text.split(/(?<=[.!?])\s+(?=\p{Lu})/u);

/** A sentence that is only a name in capitals ("DISCLAIMER."): the heading of what follows. */
export const isCapsName = (sentence: Inline): boolean => /^[\p{Lu} ]{3,}\.?$/u.test(sentence);

export type BookKey = Book["key"];

export const FRONT_ID = "opening";
export const BACK_ID = "after";

/** Words a minute. Adults read non-fiction silently at 238 (Brysbaert 2019, 190 studies); less here,
 *  for a phone, a second language and questions one stops at. The author counts about an hour
 *  for the short book, and so does this. */
export const WORDS_PER_MINUTE = 180;

export function countWords(blocks: Block[]): number {
  return blocks
    .flatMap(blockStrings)
    .map(
      (s) =>
        plainText(s)
          .split(/\s+/)
          .filter((w) => /[\p{L}\p{N}]/u.test(w)).length,
    )
    .reduce((a, b) => a + b, 0);
}

export function minutes(words: number): number {
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** Every address of a book in reading order. */
export function readerPages(book: Book, plates: Plates = {}): ReaderPage[] {
  const pages: ReaderPage[] = [];
  const matter = (id: string, kind: "front" | "back", blocks: Block[]) => {
    if (!blocks.length) return;
    const words = countWords(blocks);
    const page = { id, kind, title: "", short: "", number: null, part: null, words, blocks };
    if (kind === "front") {
      pages.push({ ...page, sections: sectionsOf(headings(book, "front")) });
      return;
    }
    const sources = pictureSources(book);
    const tasks = exercises(book);
    pages.push({
      ...page,
      ...(sources.length ? { sources } : {}),
      ...(tasks.length ? { exercises: tasks } : {}),
      edition: editionLines(book, sources.length > 0),
      // what one can do comes before the small print
      sections: [
        ...(tasks.length ? [EXERCISES] : []),
        DISCLAIMER,
        ...(sources.length ? [CREDITS] : []),
        EDITION,
      ],
    });
  };
  matter(FRONT_ID, "front", book.front);
  let part = 0;
  for (const c of book.chapters) {
    const opens = c.part !== null && c.part !== part ? book.parts[c.part - 1] : undefined;
    if (c.part !== null) part = c.part;
    const found = c.plate ? plates[c.plate] : undefined;
    // the slides belonged to the short book; the full one has the drawing with the title only
    const plate = found && book.key === "full" ? { ...found, blocks: [] } : found;
    const sections = sectionsOf(headings(book, c));
    pages.push({
      id: c.id,
      kind: "chapter",
      title: c.title,
      short: c.short ?? c.title,
      number: c.number,
      part: c.part,
      words: countWords([...(plate?.blocks ?? []), ...c.blocks]),
      blocks: c.blocks,
      ...(sections.length ? { sections } : {}),
      ...(plate && c.plate ? { plate: { ...plate, id: c.plate } } : {}),
      ...(opens ? { opensPart: { ...opens, number: part } } : {}),
    });
  }
  matter(BACK_ID, "back", book.back);
  return pages;
}

export function pageInfo(page: ReaderPage): PageInfo {
  const { id, kind, title, short, number, part, words, sections } = page;
  return { id, kind, title, short, number, part, words, ...(sections ? { sections } : {}) };
}

/** Share of the book read (0..1) when `within` (0..1) of page `id` is read. */
export function bookShare(pages: PageInfo[], id: string, within: number): number {
  const total = pages.reduce((sum, p) => sum + p.words, 0);
  const at = pages.findIndex((p) => p.id === id);
  if (at < 0 || total === 0) return 0;
  const before = pages.slice(0, at).reduce((sum, p) => sum + p.words, 0);
  return (before + pages[at].words * Math.min(1, Math.max(0, within))) / total;
}

/** The edition a link with `to` points at: always the other one. */
export const otherBook = (key: BookKey): BookKey => (key === "short" ? "full" : "short");

/** Short names that a chapter uses before it says what they mean, and the session that explains them
 *  (`to`: its chapter, `block`: its 1-based block there). */
const NAMES: Record<BookKey, Record<string, { name: string; to: string; block: number }[]>> = {
  // step 4 of the morning practice: "two rounds of DMT breathing"; the name stands only in chapter 11
  short: {
    "develop-formal-spiritual-practice": [{ name: "DMT", to: "activation-sessions", block: 3 }],
  },
  full: {},
};

/** The names of page `id` that the reader makes links (inline.ts, linkNames). */
export const nameLinks = (book: BookKey, id: string): NameLink[] =>
  (NAMES[book][id] ?? []).map((n) => ({
    name: n.name,
    href: `/ksiazki/${book}/${n.to}#b${n.block}`,
  }));

/** Drawing without words, made for a phone by scripts/books/plates/build.mjs. */
export const plateSrc = (id: string) => `/books/plates/${id}-phone.svg`;

/** Whether opening `id` means reading on: the saved place is near the end of the page before it. */
export function readsOn(
  pages: PageInfo[],
  saved: { id: string; share: number } | null,
  id: string,
): boolean {
  const before = pages[pages.findIndex((p) => p.id === id) - 1];
  return !!saved && saved.id === before?.id && saved.share >= bookShare(pages, before.id, 0.8);
}

export interface Hit {
  /** Address and 1-based block the words stand in; block 0 = the words with the picture. */
  id: string;
  block: number;
  before: string;
  hit: string;
  after: string;
}

const AROUND = 48;

/** The text as a search sees it: no capitals, no accents ("samādhi" is found by "samadhi"), one shape of
 *  quotes. `at` leads from a letter of it back to its place in the original. */
export function fold(text: string): { text: string; at: number[] } {
  let out = "";
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const plain =
      c.charCodeAt(0) < 128
        ? c
        : c.normalize("NFD").replace(/\p{M}/gu, "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
    for (const letter of plain.toLowerCase()) {
      out += letter;
      at.push(i);
    }
  }
  at.push(text.length);
  return { text: out, at };
}

/** Where `query` stands in `text`: as it was typed, or, when it does not, its words one by one. */
export function findPlaces(text: string, query: string): { from: number; to: number }[] {
  const folded = fold(text);
  const asked = fold(query).text.trim().replace(/\s+/g, " ");
  if (asked.length < 2) return [];
  const words = asked.split(" ").filter((w) => w.length > 1);
  const places: { from: number; to: number }[] = [];
  for (const wanted of folded.text.includes(asked) ? [asked] : words) {
    for (let i = folded.text.indexOf(wanted); i >= 0;) {
      places.push({ from: folded.at[i], to: folded.at[i + wanted.length] });
      i = folded.text.indexOf(wanted, i + wanted.length);
    }
  }
  return places.sort((a, b) => a.from - b.from);
}

/** Places where the book has `query`, in reading order, with a few words on both sides. When the words
 *  stand nowhere together, paragraphs that have all of them count. */
export function findInPages(pages: ReaderPage[], query: string, max = 50): Hit[] {
  const asked = fold(query).text.trim().replace(/\s+/g, " ");
  if (asked.length < 2) return [];
  const together = find(pages, [asked], max);
  const words = asked.split(" ").filter((w) => w.length > 1);
  return together.length || words.length < 2 ? together : find(pages, words, max);
}

function find(pages: ReaderPage[], wanted: string[], max: number): Hit[] {
  const hits: Hit[] = [];
  for (const page of pages) {
    const texts = [
      [page.title, ...(page.plate?.blocks ?? []).flatMap(blockStrings)],
      ...page.blocks.map(blockStrings),
    ];
    for (const [block, strings] of texts.entries()) {
      const lines = strings.map((s) => plainText(s));
      const all = fold(lines.join("\n")).text;
      if (!wanted.every((w) => all.includes(w))) continue;
      // one line per block is enough to find the place
      const text = lines.find((s) => fold(s).text.includes(wanted[0])) ?? lines[0];
      const { from: at, to: end } = findPlaces(text, wanted[0])[0];
      const from = Math.max(0, at - AROUND);
      const to = end + AROUND;
      hits.push({
        id: page.id,
        block,
        before: (from > 0 ? "…" : "") + text.slice(from, at),
        hit: text.slice(at, end),
        after: text.slice(end, to) + (to < text.length ? "…" : ""),
      });
      if (hits.length >= max) return hits;
    }
  }
  return hits;
}

/** First words of the running text, for a search engine and a shared link. */
export function pageSummary(page: ReaderPage, max = 160): string {
  const first = page.blocks.find((b) => b.kind === "lead" || b.kind === "p") ?? page.blocks[0];
  const text = first ? blockStrings(first).map(plainText).join(" ") : "";
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(" ", max - 1))}…`;
}

/** Which book a link to one of our own PDFs means. */
export function bookOfFile(href: string): BookKey | null {
  const file =
    /^https:\/\/kamiljan\.com\/books\/(Simplified-Practical-Spirituality(?:-Short)?)\.pdf$/;
  const name = file.exec(href)?.[1];
  if (!name) return null;
  return name.endsWith("-Short") ? "short" : "full";
}

/** Name of a block for the stylesheet: "p", "idea", "list rd-b-questions". */
export const blockClass = (b: Block): string =>
  b.kind === "list" ? `list rd-b-${b.role}` : b.kind;

/** The one line under a list item that is ours, not the author's: it sends to the warning below the list
 *  (READ_NOTE in scripts/books/slips.ts). Every other `note` is the author's text going on. */
export const EDITORS_NOTE = "Please read the note below this list first.";
export const isEditorsNote = (note: Inline): boolean => note === EDITORS_NOTE;

/** Whether the words above a list are a sentence that leads into it ("Here are some practical
 *  methods:") and no name ("Tips for Making It a Habit:"). The author writes names with capitals. */
export function isLeadIn(title: Inline): boolean {
  const words = plainText(title)
    .split(/\s+/)
    .slice(1)
    .filter((w) => /^\p{L}{3,}/u.test(w));
  const small = words.filter((w) => w[0] === w[0].toLowerCase()).length;
  return small > words.length - small;
}

const HAS_HEADING = new Set<Block["kind"]>(["idea", "practice", "faq"]);

const hasName = (b: Block): boolean => b.kind === "list" && !!b.title && !isLeadIn(b.title);

const isSecondLevel = (b: Block): boolean =>
  b.kind === "h" ? b.level === 2 : b.kind === "list" ? hasName(b) : HAS_HEADING.has(b.kind);

/** Level a heading gets on the page. The model marks some small headings (3) that stand directly under
 *  the chapter's title (1), and the entries of a long list are headings too; they keep their small look, but a screen reader must not miss a level. */
export function headingLevel(blocks: Block[], index: number): 2 | 3 {
  const b = blocks[index];
  const entries = b.kind === "list" && b.entries;
  if (entries && hasName(b)) return 3;
  if (!entries && (b.kind !== "h" || b.level === 2)) return 2;
  return blocks.slice(0, index).some(isSecondLevel) ? 3 : 2;
}
