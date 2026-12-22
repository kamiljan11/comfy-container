import { describe, expect, it } from "vitest";
import { fold } from "../../lib/slowniczek/logic";
import { EN } from "./en";
import { EN_ENTRIES, EN_PROBLEMS } from "./enEntries";
import { ENTRIES } from "./index";
import { PL } from "./pl";

/** Every string of a text bundle; functions are called with sample numbers. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value === "function") {
    const fn = value as (...args: number[]) => unknown;
    return [0, 1, 2, 5].flatMap((n) => strings(fn(n, n, n, n)));
  }
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

const POLISH_LETTER = /[ąćęłńóśźż]/i;

describe("English texts of /slowniczek (en.ts)", () => {
  it("have no Polish letters", () => {
    expect(strings(EN).filter((s) => POLISH_LETTER.test(s))).toEqual([]);
  });
  it("say the same number of things as the Polish ones", () => {
    expect(strings(EN).length).toBe(strings(PL).length);
  });
  it("count in English", () => {
    expect(EN.ui.count(1)).toBe("1 entry");
    expect(EN.ui.count(2)).toBe("2 entries");
    expect(EN.mapa.steps(0)).toMatch(/^middle/);
    expect(EN.mapa.steps(1)).toBe("1 step");
    expect(EN.mapa.stepsOf(undefined)).toMatch(/does not connect/);
    expect(EN.mapa.stepsOf(0)).toMatch(/^In the middle/);
    expect(EN.mapa.stepsOf(3)).toBe("3 steps from the middle of the map.");
    expect(EN.mapa.links(1)).toBe("1 link");
    expect(EN.mapa.reach(5, 9, 0, 0)).toMatch(/5 entries and 9 links.*one network/);
    expect(EN.mapa.reach(5, 9, 2, 1)).toMatch(/do not connect to the middle yet: 2.*last ring: 1/);
    expect(EN.mapa.reachRule(4)).toMatch(/4 steps from the middle/);
  });
});

describe("English entries (hasla-en/*.json)", () => {
  it("every Polish entry has a translation that fits it (run the test to see which do not)", () => {
    expect(EN_PROBLEMS).toEqual([]);
    expect(EN_ENTRIES).toHaveLength(ENTRIES.length);
  });
  it("no two entries share an English headword", () => {
    const seen = new Map<string, string>();
    const twice: string[] = [];
    for (const e of EN_ENTRIES) {
      const key = fold(e.haslo);
      const first = seen.get(key);
      if (first) twice.push(`${first} + ${e.slug}: ${e.haslo}`);
      seen.set(key, e.slug);
    }
    expect(twice).toEqual([]);
  });
  it("a better prompt is never the same as the weak one", () => {
    for (const e of EN_ENTRIES) for (const p of e.prompty) expect(p.lepiej).not.toBe(p.slabo);
  });
});
