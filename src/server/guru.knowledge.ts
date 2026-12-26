/**
 * What the guru knows: the books (src/data/books, the same model the reader shows) and the helper
 * sources (src/data/guru/sources.json), and how the book thinks (src/data/guru/mind.json), for questions it
 * leaves open. The contents, the thinking and the sources stand in every prompt; the chapters
 * a question needs are added whole, with an address in front of every paragraph (ADR 0020: the same
 * quality as both books in every prompt, for about a third of the price of a first question). The addresses
 * lead back: from "[F3.12]" to a place in the reader, and to the words that stand there.
 */
import mind from "../data/guru/mind.json";
import sources from "../data/guru/sources.json";
import type { Place, SourceRef, Spot } from "../lib/guru/types";
import { blockStrings, plainText, type Block, type Book } from "../lib/books/model";
import { plainWords } from "../lib/guru/words";
import { loadBook } from "../lib/reader/books.server";
import { readerPages, type BookKey, type ReaderPage } from "../lib/reader/pages";

export interface HelperSource extends SourceRef {
  kind: string;
  near: string[];
  /** How an answer names it in either language, in plain letters, without its ending. */
  called: string[];
  says: string;
  quotes: string[];
  /** Translator; only texts have one. */
  by?: string;
  year?: number;
}

export interface Knowledge {
  /** Contents of the book, how it thinks, and the helper sources; the same bytes in every prompt. */
  overview: string;
  /** "F3" -> the chapter. */
  chapters: Map<string, { book: BookKey; page: ReaderPage }>;
  sources: Map<string, HelperSource>;
}

const LETTER: Record<BookKey, string> = { full: "F", short: "S" };
const NAME: Record<BookKey, string> = {
  full: "THE COMPLETE GUIDEBOOK",
  short: "THE SHORT VERSION",
};

/** F3 = chapter 3 of the complete guidebook; pages without a number get a letter: Fa, Fb. */
function codes(book: BookKey, pages: ReaderPage[]): [string, ReaderPage][] {
  let unnumbered = 0;
  return pages.map((page) => [
    LETTER[book] + (page.number ?? String.fromCharCode(97 + unnumbered++)),
    page,
  ]);
}

const bookOf = (code: string): BookKey => (code.startsWith(LETTER.short) ? "short" : "full");

const nameOf = (page: ReaderPage): string =>
  page.title || (page.kind === "front" ? "Opening pages" : "After the last chapter");

/** One paragraph as the model reads it: the author's words without marks and web addresses. */
export function blockText(block: Block): string {
  switch (block.kind) {
    case "h":
      return `# ${plainText(block.text)}`;
    case "list":
      return [
        ...(block.title ? [plainText(block.title)] : []),
        ...block.items.map((i) =>
          `- ${[i.head, i.text, i.note]
            .filter(Boolean)
            .map((t) => plainText(t ?? ""))
            .join(" ")}`.trim(),
        ),
      ].join("\n");
    case "practice":
      return [
        `Practice: ${plainText(block.title)} ${plainText(block.when ?? "")}`.trim(),
        ...block.blocks.map(blockText),
        ...block.links.map((l) => `${plainText(l.text)} ${l.href}`),
      ].join("\n");
    case "faq":
      return `Q: ${plainText(block.q)}\nA: ${plainText(block.a)}`;
    case "figure":
    case "link":
      return "";
    default:
      return blockStrings(block).map(plainText).join("\n");
  }
}

/** Characters of headings and list names in the contents of one chapter. */
const CONTENTS_MAX = 900;

/** One line a chapter: its headings, the names in its lists, and the key idea of its short twin. */
function writeContents(full: [string, ReaderPage][], short: Map<string, ReaderPage>): string {
  const lines = full.map(([code, page]) => {
    const names = page.blocks.flatMap((b) => {
      if (b.kind === "h") return [plainText(b.text)];
      if (b.kind === "practice") return [plainText(b.title)];
      if (b.kind === "faq") return [plainText(b.q)];
      if (b.kind !== "list") return [];
      return b.items
        .map((i) => plainText(i.head || i.text).replace(/[.:]+$/, ""))
        .filter((n) => n.length < 60);
    });
    const twin = short.get(twinOf(code))?.blocks.find((b) => b.kind === "idea");
    const idea = twin?.kind === "idea" ? ` Key idea: ${twin.text.map(plainText).join(" ")}` : "";
    const said = [...new Set(names)].join("; ");
    const cut = said.length > CONTENTS_MAX ? `${said.slice(0, CONTENTS_MAX)}...` : said;
    return `${code} ${page.number === null ? "" : `Chapter ${page.number}: `}${nameOf(page)}. ${cut}${idea}`;
  });
  return ["==== CONTENTS OF THE BOOK ====", ...lines].join("\n");
}

function writeSources(all: HelperSource[]): string {
  return [
    "==== HELPER SOURCES (NOT the book) ====",
    ...all.map((s) =>
      [
        `[Q:${s.id}] ${s.name}, ${s.author}${s.by ? `, translated by ${s.by}` : ""}${s.year ? `, ${s.year}` : ""}. Near ${s.near.join(", ")}.`,
        s.says,
        ...s.quotes.map((q) => `QUOTABLE: ${q}`),
      ].join("\n"),
    ),
  ].join("\n");
}

/** What an answer of kind "thought" is built from. */
function writeMind(): string {
  const dashed = (lines: string[]) => lines.map((l) => `- ${l}`);
  return [
    '==== HOW THE BOOK THINKS (our notes about the book, not its text: say "the book says" only for what the addressed paragraph holds) ====',
    "Principles it reasons by:",
    ...dashed(mind.principles),
    "How it meets what is hard:",
    ...dashed(mind.handles),
    "What it says around the big words it never defines:",
    ...Object.entries(mind.words).map(([word, hints]) => `- ${word}: ${hints}`),
    "Its kin among traditions, found by us and not listed by the book. Sure = the book names it too; likely = the book does NOT mention it. Never say that the author took it from there:",
    ...dashed(mind.roots),
    mind.apart,
    "Its tone:",
    ...dashed(mind.tone),
  ].join("\n");
}

export function buildKnowledge(full: Book, short: Book): Knowledge {
  const f = codes("full", readerPages(full));
  const s = codes("short", readerPages(short));
  const helpers = sources.sources as HelperSource[];
  return {
    overview: `${writeContents(f, new Map(s))}\n\n${writeMind()}\n\n${writeSources(helpers)}`,
    chapters: new Map([...f, ...s].map(([code, page]) => [code, { book: bookOf(code), page }])),
    sources: new Map(helpers.map((h) => [h.id, h])),
  };
}

/** The same chapter in the other edition: F3 and S3. Pages without a number have none. */
const twinOf = (code: string): string =>
  /\d/.test(code) ? (code.startsWith("F") ? "S" : "F") + code.slice(1) : "";

/** Whole chapters as the model reads them, each followed by its twin from the other edition. */
export function chapterTexts(k: Knowledge, wanted: string[]): string {
  const all = [...new Set(wanted.flatMap((c) => [c, twinOf(c)]))];
  return all
    .flatMap((code) => {
      const found = k.chapters.get(code);
      if (!found) return [];
      const edition = found.book === "full" ? "complete guidebook" : "short version";
      return [
        `## ${code} ${nameOf(found.page)} (${edition})`,
        ...found.page.blocks.flatMap((b, i) => {
          const text = blockText(b);
          return text ? [`[${code}.${i + 1}] ${text}`] : [];
        }),
      ];
    })
    .join("\n");
}

/** A word that stands in so few chapters says where to look. */
const RARE = 2;

/**
 * Chapters of the complete guidebook that hold a rare word of the question. Keeps the guru from saying
 * "not in the book" about something that stands in a chapter nobody thought of. `names`: only words with
 * a capital inside a sentence, which are names and the same in Polish; ordinary words bring chapters that
 * have nothing to do with the question.
 */
export function chaptersWithWords(k: Knowledge, question: string, names: boolean): string[] {
  const text = names
    ? (question.match(/(?<=[\p{L},;:] )\p{Lu}[\p{L}]{3,}/gu) ?? []).join(" ")
    : question;
  const words = new Set(plainWords(text).match(/[a-z0-9]{4,}/g) ?? []);
  const pages = [...k.chapters].filter(([, { book }]) => book === "full");
  const found = new Set<string>();
  for (const word of words) {
    const at = pages.filter(([, { page }]) => wordsOf(page).has(word));
    if (at.length && at.length <= RARE) for (const [code] of at) found.add(code);
  }
  return [...found];
}

const pageWords = new WeakMap<ReaderPage, Set<string>>();
function wordsOf(page: ReaderPage): Set<string> {
  let words = pageWords.get(page);
  if (!words) {
    words = new Set(plainWords(page.blocks.map(blockText).join(" ")).match(/[a-z0-9]{4,}/g));
    pageWords.set(page, words);
  }
  return words;
}

let ready: Promise<Knowledge> | undefined;

/** Built once per server instance: the books change only with a deploy. */
export function knowledge(): Promise<Knowledge> {
  ready ??= Promise.all([loadBook("full"), loadBook("short")])
    .then(([full, short]) => buildKnowledge(full, short))
    .catch((error: unknown) => {
      ready = undefined; // the next question tries again
      throw error;
    });
  return ready;
}

/** The place behind "F3" or "F3.12"; null when the books have no such place. */
export function placeOf(k: Knowledge, code: string): Place | null {
  const [chapter, block = "0"] = code.split(".");
  const found = k.chapters.get(chapter);
  const n = Number(block);
  if (!found || !Number.isInteger(n) || n < 0 || n > found.page.blocks.length) return null;
  const { book, page } = found;
  return { book, id: page.id, block: n, number: page.number, title: nameOf(page) };
}

export const refOf = ({ id, name, author, url }: HelperSource): SourceRef => ({
  id,
  name,
  author,
  url,
});

/** The code of a chapter and its page, for a reader who asks from inside a book. */
export function chapterAt(
  k: Knowledge,
  spot: Spot,
): { code: string; page: ReaderPage; block?: Block } | null {
  for (const [code, { book, page }] of k.chapters)
    if (book === spot.book && page.id === spot.id)
      return { code, page, block: page.blocks[spot.block - 1] };
  return null;
}
