import { describe, expect, it } from "vitest";
import {
  CTA,
  faq,
  hero,
  intro,
  later,
  lessonAnatomy,
  levels,
  programTotals,
  sectionLabels,
  sectionNumber,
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

  // Kamil 2026-12-19: the page names the edition and version it describes
  it("names the edition and version in the hero", () => {
    expect(hero.edition).toMatch(/^Edycja 1 · wersja \d+\.\d+$/);
  });

  // Kamil 2026-12-19: edition 1 already teaches making Excel, Word and PowerPoint files (lesson 6);
  // edition 2 teaches Claude built into those apps, so the page must not promise the files again
  it("does not list a later-edition topic that edition 1 already teaches", () => {
    const e1 = levels.flatMap((l) => l.lessons.map((x) => x.title.toLowerCase()));
    const topics = later.flatMap((e) => e.topics.map((t) => t.toLowerCase()));
    // an exact repeat of an edition 1 lesson title
    expect(topics.filter((t) => e1.includes(t))).toEqual([]);
    // Office files are taught in edition 1, so a later topic may name Excel only as Claude built
    // into it (a title check alone would miss "Excel, Word i PowerPoint" vs "…i prezentacje")
    const office = topics.filter((t) => /excel|word|powerpoint/.test(t));
    expect(office.length).toBeGreaterThan(0);
    expect(office.every((t) => t.includes("wbudowany"))).toBe(true);
  });
});

describe("/kurs section labels", () => {
  it("numbers the sections 01..09 in the order they are listed", () => {
    const keys = Object.keys(sectionLabels) as (keyof typeof sectionLabels)[];
    expect(keys.map(sectionNumber)).toEqual(
      Array.from({ length: keys.length }, (_, i) => String(i + 1).padStart(2, "0")),
    );
    expect(keys).toHaveLength(9);
  });

  it("gives every section a short label of its own", () => {
    const labels = Object.values(sectionLabels);
    expect(new Set(labels).size).toBe(labels.length);
    for (const l of labels) expect(l.length).toBeLessThanOrEqual(24);
  });
});
