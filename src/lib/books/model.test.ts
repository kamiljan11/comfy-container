// The books lose and gain no word. The model is compared with the markdown of
// the site (minus the lines book-tables.ts drops) and with the PDF of before.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FULL_EDITS, SHORT_EDITS } from "../../../scripts/books/book-tables.ts";
import { applyEdits, build, sourceLines, toJson } from "../../../scripts/books/build-model.ts";
import { differences, type Difference } from "./word-diff.ts";
import { blockStrings, bookStrings, MARK_PATTERN, MARKS } from "./model.ts";
import type { Block, Book } from "./model.ts";

const KEYS = ["short", "full"] as const;
const EDITS = { short: SHORT_EDITS, full: FULL_EDITS };
const at = (path: string) => new URL(path, import.meta.url);
const load = (name: string) =>
  JSON.parse(readFileSync(at(`../../data/books/${name}.json`), "utf8")) as Book;

/** Words and numbers in order; marks, link addresses and list numbers are not words. */
export function words(strings: string[]): string[] {
  return strings.flatMap(
    (s) =>
      s
        .replace(MARK_PATTERN, " ")
        .replace(/\]\([^)]*\)/g, "] ")
        .replace(/<?https?:\/\/(?![^\s]*#beyond)\S+>?(?=\s*$)/g, " ")
        .replace(/[0-9]\uFE0F?\u20E3/gu, " ")
        .replace(/^[^\p{L}\p{N}"(]*[0-9]+\.\s+/u, "")
        .match(/[\p{L}\p{N}]+/gu) ?? [],
  );
}

const sourceWords = (key: Book["key"]) =>
  words(
    applyEdits(sourceLines(key), EDITS[key]).map((l) => l.replace(/^(#+\s*)?PART [0-9]+ - /i, "")),
  );

const blocks = (book: Book): Block[] =>
  [...book.front, ...book.chapters.flatMap((c) => c.blocks), ...book.back].flatMap((b) =>
    b.kind === "practice" ? [b, ...b.blocks, ...b.links] : [b],
  );

const firstDifference = (a: string[], b: string[]) => {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i === a.length && i === b.length
    ? null
    : { at: i, model: a.slice(i - 5, i + 8).join(" "), source: b.slice(i - 5, i + 8).join(" ") };
};

/** The body of today's PDF: after its cover, disclaimer and contents pages. */
function pdfParts(key: Book["key"]) {
  const text = readFileSync(at(`./__fixtures__/today-${key}.txt`), "utf8");
  const start = text.lastIndexOf(key === "short" ? "I'm Kamil Jan" : "You Will Find Here");
  return { all: text, body: text.slice(start) };
}

// What the old PDF prints around the text, and the model has no need to carry.
const FURNITURE = /\b\d\d\s*CHAPTER\b|\bPART (ONE|TWO)\b|\bREFLECT ON\b/g;
const letters = (strings: string[]) =>
  words(strings.map((s) => s.normalize("NFKC").replace(FURNITURE, " ")))
    .join("")
    .toLowerCase();

describe.each(KEYS)("%s book", (key) => {
  const book = load(key);

  it("is what the builder makes", () => {
    expect(toJson(build(key))).toBe(toJson(book));
  });

  it("has the words of the source, in order", () => {
    expect(firstDifference(words(bookStrings(book)), sourceWords(key))).toBeNull();
  });

  it("can go red: one word less is found", () => {
    const short = words(bookStrings(book));
    short.splice(1000, 1);
    expect(firstDifference(short, sourceWords(key))).not.toBeNull();
  });

  it("differs from today's PDF only where listed", () => {
    const { all, body } = pdfParts(key);
    const listed = JSON.parse(
      readFileSync(at(`./__fixtures__/differences-${key}.json`), "utf8"),
    ) as (Difference & { why: string })[];
    const withoutBack = bookStrings({ ...book, back: [] });
    expect(differences(letters(withoutBack), letters(body.split("\n")))).toEqual(
      listed.map(({ why: _why, ...d }) => d),
    );
    expect(letters(all.split("\n"))).toContain(
      letters(book.back.flatMap(blockStrings)).slice(0, 400),
    );
  });

  it("keeps every mark of the source", () => {
    // A chapter title is a plain string: the icon after "Deep Reflection" stays off it.
    const source = applyEdits(sourceLines(key), EDITS[key])
      .filter((l) => l !== "Practice Deep Reflection 🤔")
      .join("\n");
    const model = bookStrings(book).join("\n");
    for (const [name, sign] of Object.entries(MARKS))
      expect([name, model.split(`[[${name}]]`).length]).toEqual([
        name,
        source.split(sign.replace("\uFE0F", "")).length,
      ]);
  });

  it("has no empty list and no heading swallowed by an item", () => {
    const heading = /(Micro-definitions of|Tips for |How to Practice|Key Idea:)/i;
    for (const b of blocks(book)) {
      if (b.kind !== "list") continue;
      expect(b.items.length, b.title).toBeGreaterThan(0);
      for (const item of b.items)
        expect(`${item.head ?? ""} ${item.text} ${item.note ?? ""}`).not.toMatch(heading);
    }
  });

  it("has no wall of text, unique chapters and links that arrive", () => {
    for (const b of blocks(book))
      for (const s of b.kind === "practice" ? [] : blockStrings(b))
        expect(s.length, s.slice(0, 60)).toBeLessThanOrEqual(1200);
    expect(new Set(book.chapters.map((c) => c.id)).size).toBe(book.chapters.length);
    const full = new Set(load("full").chapters.map((c) => c.id));
    for (const b of blocks(book)) if (b.kind === "link" && b.to) expect(full).toContain(b.to);
  });
});
