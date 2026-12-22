import { describe, expect, it } from "vitest";
import { ABOUT_ITEMS, KNOWLEDGE_ITEMS } from "./siteMap";

describe("site map groups", () => {
  for (const lang of ["pl", "en"] as const) {
    it(`puts the course, the dictionary and the book under Knowledge, in that order (${lang})`, () => {
      expect(KNOWLEDGE_ITEMS[lang].map((k) => k.to)).toEqual(["/kurs", "/slowniczek", "/ksiazki"]);
    });

    it(`keeps Knowledge pages out of About, so no page sits in two menus (${lang})`, () => {
      const knowledge = new Set<string>(KNOWLEDGE_ITEMS[lang].map((k) => k.to));
      expect(ABOUT_ITEMS[lang].filter((a) => knowledge.has(a.to))).toEqual([]);
    });
  }

  it("names the items the way Kamil asked (pl)", () => {
    expect(KNOWLEDGE_ITEMS.pl.map((k) => k.label)).toEqual([
      "Kurs Claude",
      "Słowniczek AI",
      "Książka o praktycznej duchowości",
    ]);
  });
});
