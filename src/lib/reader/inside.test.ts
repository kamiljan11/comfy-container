import { describe, expect, it } from "vitest";
import full from "../../data/books/full.json";
import short from "../../data/books/short.json";
import type { Book } from "../books/model";
import { headingsInside } from "./inside";
import { readerPages } from "./pages";

const pagesOf = (b: unknown) => readerPages(b as Book);

describe("headings inside a chapter", () => {
  it("are there for the short book too, whose printed contents have none", () => {
    const page = pagesOf(short).find((p) => p.id === "what-is-spirituality")!;
    expect(page.sections).toBeUndefined();
    const found = headingsInside(page);
    expect(found.length).toBeGreaterThan(2);
    for (const { title, hash } of found) {
      expect(hash).toMatch(/^b\d+$/);
      expect(title).not.toMatch(/:$/);
      expect(title).toBe(title.trim());
    }
  });
  it("are those of the printed contents where it has them", () => {
    const page = pagesOf(full).find((p) => (p.sections?.length ?? 0) >= 3 && p.kind === "chapter")!;
    expect(headingsInside(page)).toBe(page.sections);
  });
  it("lead to a paragraph of the page in both books", () => {
    for (const book of [short, full])
      for (const page of pagesOf(book))
        if (page.kind !== "back")
          for (const { hash } of headingsInside(page))
            expect(Number(/^b(\d+)/.exec(hash)?.[1])).toBeLessThanOrEqual(page.blocks.length);
  });
});
