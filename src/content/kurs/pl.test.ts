import { describe, expect, it } from "vitest";
import {
  CTA,
  faq,
  hero,
  intro,
  lessonAnatomy,
  levels,
  programTotals,
  signup,
  topicsLabel,
} from "./pl";

describe("/kurs program data", () => {
  it("matches the course plan: 18 lessons, 60 topics", () => {
    expect(programTotals()).toEqual({ lessons: 18, films: 60 });
  });

  it("numbers lessons 1..18 in order across the levels", () => {
    expect(levels.flatMap((l) => l.lessons.map((x) => x.n))).toEqual(
      Array.from({ length: 18 }, (_, i) => i + 1),
    );
  });

  it("states the totals in the hero the way the data counts them", () => {
    const t = programTotals();
    expect(hero.facts).toContain(`${t.lessons} lekcji`);
  });

  // Kamil 2026-12-18: recordings are not finished, so no film count or length is promised
  it("promises no number of films and no film length", () => {
    const page = JSON.stringify({ hero, lessonAnatomy, intro });
    expect(page).not.toMatch(/filmik|minut/i);
  });

  it("names a lesson's topics in correct Polish", () => {
    expect([1, 2, 3, 4, 5, 12, 22, 25].map(topicsLabel)).toEqual([
      "1 temat",
      "2 tematy",
      "3 tematy",
      "4 tematy",
      "5 tematów",
      "12 tematów",
      "22 tematy",
      "25 tematów",
    ]);
  });

  it("uses one CTA text for the form button too", () => {
    expect(signup.title).toBe(CTA);
  });

  it("never puts a price or a start date on the page", () => {
    const text = JSON.stringify({ hero, faq });
    expect(text).not.toMatch(/\d+\s?(zł|PLN|€|\$)/);
    expect(text).not.toMatch(
      /\b(stycz|lut|mar|kwie|maj|czerw|lip|sierp|wrze|paźdz|listop|grud)\w*\s20\d\d/i,
    );
  });
});
