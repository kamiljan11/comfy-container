import { afterEach, describe, expect, it, vi } from "vitest";
import full from "../../data/books/full.json";
import short from "../../data/books/short.json";
import type { Book } from "../books/model";
import {
  blockTexts,
  findAgain,
  findQuote,
  firstWords,
  inOrder,
  parseNotes,
  readNotes,
  writeNotes,
  type Bookmark,
  type Highlight,
} from "./notes";
import { readerPages } from "./pages";

afterEach(() => vi.unstubAllGlobals());

const bookmark = (chapter: string, block: number, words = "x"): Bookmark => ({
  kind: "bookmark",
  id: `${chapter}-${block}`,
  at: "2026-12-25T10:00:00.000Z",
  chapter,
  block,
  words,
});

describe("a paragraph is found again", () => {
  const TEXT = [
    "The first thought of the morning is a small one.",
    "Suffering begins where we hold on to what has passed.",
    "Look at your hands, and breathe out slowly.",
    "The first thought of the evening is another one.",
  ];
  const anchor = { block: 2, words: firstWords(TEXT[1]) };

  it("where it stood", () => {
    expect(findAgain(TEXT, anchor)).toBe(2);
  });
  it("after new paragraphs came before it", () => {
    expect(findAgain(["New.", "Also new.", ...TEXT], anchor)).toBe(4);
  });
  it("after a word and the signs around it changed", () => {
    const next = [...TEXT];
    next[1] = "Suffering starts, where we hold on to what has passed!";
    expect(findAgain(["New.", ...next], anchor)).toBe(3);
  });
  it("nearest to the old place when the same words stand twice", () => {
    expect(
      findAgain(["Same words here.", "b", "c", "Same words here."], {
        block: 4,
        words: "Same words here.",
      }),
    ).toBe(4);
  });
  it("stays at its number when the words are gone, inside the chapter", () => {
    expect(findAgain(["a", "b"], { block: 9, words: "Nothing of this is left anywhere" })).toBe(2);
    expect(findAgain([], { block: 9, words: "" })).toBe(1);
  });
  it("in every paragraph of both books by its first words", () => {
    for (const book of [short, full])
      for (const page of readerPages(book as Book)) {
        const texts = blockTexts(page);
        texts.forEach((text, i) => {
          const at = findAgain(texts, { block: i + 1, words: firstWords(text) });
          expect(at, `${page.id} ${i + 1}`).toBe(i + 1);
        });
      }
  });
});

describe("marked words", () => {
  it("are found nearest to where they stood", () => {
    const text = "one two one two one";
    expect(findQuote(text, { quote: "one", start: 9 })).toBe(8);
    expect(findQuote(text, { quote: "three", start: 0 })).toBe(-1);
  });
});

describe("what comes from the device or a file", () => {
  it("is taken only when it can be ours", () => {
    expect(parseNotes("{half")).toEqual([]);
    expect(parseNotes('{"a":1}')).toEqual([]);
    const good = bookmark("a", 1);
    expect(
      parseNotes(
        JSON.stringify([
          good,
          { ...good, chapter: "../x" },
          { ...good, block: 0 },
          { ...good, at: "yesterday" },
          { ...good, kind: "highlight" },
          null,
          7,
        ]),
      ),
    ).toEqual([good]);
  });
  it("keeps a note, and an unknown colour becomes the first one", () => {
    const h = { ...bookmark("a", 1), kind: "highlight", quote: "q", start: 3, note: "  " };
    expect(parseNotes(JSON.stringify([{ ...h, colour: "pink" }]))).toEqual([
      { ...bookmark("a", 1), kind: "highlight", quote: "q", start: 3, colour: "gold" },
    ]);
    expect((parseNotes(JSON.stringify([{ ...h, note: "mine" }]))[0] as Highlight).note).toBe(
      "mine",
    );
  });
  it("survives a full or blocked storage for this visit, and says so", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {
        throw new Error("full");
      },
    });
    expect(writeNotes("short", [bookmark("a", 1)])).toBe(false);
    expect(readNotes("short")).toHaveLength(1);
  });
});

describe("the list", () => {
  it("follows the book, not the clock", () => {
    const list = inOrder(
      [bookmark("gone", 1), bookmark("b", 1), bookmark("a", 7), bookmark("a", 2)],
      ["a", "b"],
    );
    expect(list.map((n) => n.id)).toEqual(["a-2", "a-7", "b-1", "gone-1"]);
  });
});
