import { describe, expect, it } from "vitest";
import full from "../../data/books/full.json";
import short from "../../data/books/short.json";
import type { Book } from "../books/model";
import { READER_COPY } from "./copy";
import {
  chapterAt,
  chapterCount,
  nameInBar,
  placeName,
  readToEnd,
  restingSpan,
  resumeAt,
  resumeLabel,
} from "./flow";
import { bookShare, pageInfo, readerPages } from "./pages";

const SHORT = readerPages(short as Book).map(pageInfo);
const FULL = readerPages(full as Book).map(pageInfo);
const place = (id: string, block: number, within: number, pages = SHORT) => ({
  id,
  title: "",
  block,
  share: bookShare(pages, id, within),
});

describe("where to continue", () => {
  it("leads from the end of the introduction to chapter 1, not back to its last lines", () => {
    // Kamil, 25.12.2026: "2 %" and #b19, the end of what he had read already
    const to = resumeAt(SHORT, place("opening", 19, 1));
    expect(to).toEqual({ page: SHORT[1] });
    expect(resumeLabel(to!, chapterCount(SHORT), READER_COPY.pl)).toBe(
      "Czytaj dalej: rozdział 1 z 18",
    );
  });
  it("leads to the paragraph in the middle of a page", () => {
    const to = resumeAt(SHORT, place("what-is-consciousness", 6, 0.5));
    expect(to?.page.number).toBe(3);
    expect(to?.hash).toBe("b6");
    expect(resumeLabel(to!, 18, READER_COPY.en)).toBe("Continue reading: chapter 3 of 18");
  });
  it("opens a page only just begun at its start", () => {
    expect(resumeAt(SHORT, place("what-is-spirituality", 0, 0))).toEqual({ page: SHORT[2] });
  });
  it("goes from every page of both books to the one after it, and at the end to the beginning", () => {
    for (const pages of [SHORT, FULL])
      pages.forEach((p, i) => {
        const to = resumeAt(pages, place(p.id, 9, 1, pages));
        expect(to?.page.id).toBe((pages[i + 1] ?? pages[0]).id);
        expect(to?.again).toBe(pages[i + 1] ? undefined : true);
      });
  });
  it("forgets a chapter that is no longer in the book", () => {
    expect(resumeAt(SHORT, { id: "gone", title: "", block: 3, share: 0.4 })).toBeNull();
    expect(resumeAt(SHORT, null)).toBeNull();
  });
  it("goes by the paragraph when the share belongs to another version of the text", () => {
    const old = { ...place("what-is-spirituality", 5, 0.5), share: 0.45 };
    expect(resumeAt(SHORT, old)).toEqual({ page: SHORT[2], hash: "b5" });
  });
  it("does not take a page for read when its last paragraph is still to come", () => {
    expect(readToEnd(FULL, place("practice-micro-awareness", 40, 0.95, FULL))).toBe(false);
    expect(readToEnd(FULL, place("practice-micro-awareness", 49, 0.999, FULL))).toBe(true);
  });
});

describe("the name of a place", () => {
  it("has a number only where the book has one", () => {
    const names = (["opening", "preface", "the-guidebook-s-faq", "after"] as const).map((id) =>
      placeName(
        FULL.find((p) => p.id === id)!,
        18,
        READER_COPY.pl,
      ),
    );
    expect(names).toEqual([
      "strony początkowe",
      FULL.find((p) => p.id === "preface")!.title,
      FULL.find((p) => p.id === "the-guidebook-s-faq")!.title,
      "koniec książki",
    ]);
  });
});

describe("a name in the bar", () => {
  it("is short enough for a phone, and cut between two words", () => {
    for (const page of [...SHORT, ...FULL]) {
      const name = nameInBar(page, READER_COPY.pl);
      expect(name.length, name).toBeLessThanOrEqual(27);
      expect(name).not.toMatch(/\s…$/);
    }
    expect(nameInBar(SHORT[3], READER_COPY.pl)).toBe("rozdział 3");
  });
});

describe("the chapter being read", () => {
  it("changes when the next one fills more than half of the window", () => {
    expect(chapterAt([-3000, 500], 800, 0)).toBe(0);
    expect(chapterAt([-3000, 320], 800, 0)).toBe(1);
  });
  it("does not flicker at the border", () => {
    expect(chapterAt([-3000, 400], 800, 1)).toBe(1);
    expect(chapterAt([-3000, 400], 800, 0)).toBe(0);
    expect(chapterAt([-3000, 500], 800, 1)).toBe(0);
  });
  it("finds the right one after a long jump", () => {
    expect(chapterAt([-9000, -5000, -10], 800, 0)).toBe(2);
    expect(chapterAt([0, 5000, 9000], 800, 2)).toBe(0);
  });
});

describe("the chapters that stay on the page", () => {
  it("keeps one before and the next ones", () => {
    expect(restingSpan({ from: 0, to: 6 }, 5, 0)).toEqual({ from: 4, to: 6 });
    expect(restingSpan({ from: 3, to: 8 }, 4, 0)).toEqual({ from: 3, to: 6 });
  });
  it("brings the one before back when the reader scrolls up, but none above the opened page", () => {
    expect(restingSpan({ from: 4, to: 6 }, 4, 0)).toEqual({ from: 3, to: 6 });
    expect(restingSpan({ from: 4, to: 6 }, 4, 4)).toEqual({ from: 4, to: 6 });
  });
  it("never holds more than four", () => {
    for (let at = 0; at < 20; at++) {
      const s = restingSpan({ from: 0, to: 21 }, at, 0);
      expect(s.to - s.from).toBeLessThan(4);
    }
  });
});
