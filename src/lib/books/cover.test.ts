// The covers for the printer (scripts/books/cover): their size follows the number of pages, so a book
// that grew and a spine that did not are found here, before a printer finds them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PdfFile } from "../../../scripts/books/pdf/pdf-file.mjs";
import { BOOK_PAGES } from "../../data/bookPages.ts";

const MM = 72 / 25.4;
/** One page of cream paper, as scripts/books/cover/build.py has it. */
const PAGE = 0.0635;

/** Two pages of A5 and the spine between them, in mm; a leaf has two sides. */
const cut = (pages: number) => 2 * 148 + (pages + (pages % 2)) * PAGE;

const boxes = (key: string) => {
  const url = new URL(`../../../public/books/plates/cover-${key}-print.pdf`, import.meta.url);
  const file = new PdfFile(readFileSync(url));
  const [page, ...more] = file.pages();
  expect(more).toEqual([]);
  return ["MediaBox", "TrimBox"].map((name) => {
    const [x0, y0, x1, y1] = file.at(page, name) as number[];
    return [(x1 - x0) / MM, (y1 - y0) / MM];
  });
};

describe.each(["short", "full"] as const)("cover of the %s book for print", (key) => {
  it("is as wide as its pages ask for, with 3 mm to cut on every side", () => {
    const [sheet, trim] = boxes(key);
    const width = cut(BOOK_PAGES[key].pages);
    expect(trim[0]).toBeCloseTo(width, 1);
    expect(trim[1]).toBeCloseTo(210, 1);
    expect(sheet[0]).toBeCloseTo(width + 6, 1);
    expect(sheet[1]).toBeCloseTo(216, 1);
  });
  it("can go red: four pages more need another spine", () => {
    const [, trim] = boxes(key);
    expect(Math.abs(trim[0] - cut(BOOK_PAGES[key].pages + 4))).toBeGreaterThan(0.05);
  });
});
