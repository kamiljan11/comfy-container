import { describe, expect, it } from "vitest";
import { CTA, faq, hero, levels, programTotals, signup } from "./pl";

describe("/kurs program data", () => {
  it("matches the course plan: 18 lessons and 60 short films", () => {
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
    expect(hero.facts).toContain(`${t.films} krótkich filmików`);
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
