import { describe, expect, it } from "vitest";
import full from "../../data/books/full.json";
import short from "../../data/books/short.json";
import type { Book } from "../books/model";
import { countWords, readerPages } from "./pages";
import { bareHeadings, forScreen } from "./screen";

const BOOKS = [short, full].map((b) => readerPages(b as Book));

describe("a page on the screen", () => {
  it("has no heading with nothing under it, in both books", () => {
    for (const pages of BOOKS)
      for (const page of pages) expect(bareHeadings(forScreen(page).blocks), page.id).toEqual([]);
  });
  it("leaves out one heading of the short book, there and in the contents, and nothing else", () => {
    const changed = BOOKS.flatMap((pages) => pages.filter((p) => forScreen(p) !== p));
    expect(changed.map((p) => p.id)).toEqual(["opening"]);
    const [before, after] = [changed[0], forScreen(changed[0])];
    expect(before.blocks.at(-1)).toMatchObject({
      kind: "h",
      text: "Simplified Practical Spirituality²",
    });
    // the numbers of the paragraphs, which are their addresses, stay
    expect(after.blocks).toEqual(before.blocks.slice(0, -1));
    expect(after.sections?.map((s) => s.title)).toEqual(["Key Goals and Benefits"]);
    expect(after.words).toBe(countWords(after.blocks));
  });
  it("finds such a heading also in the middle", () => {
    const h = (level: 2 | 3) => ({ kind: "h" as const, level, text: "x" });
    const p = { kind: "p" as const, text: "x" };
    expect(bareHeadings([h(2), h(2), p, h(3), h(2), h(3), p, h(2)])).toEqual([1, 4, 8]);
  });
});
