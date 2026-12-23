import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseEntries } from "../../lib/slowniczek/entry";
import { ENTRIES, PARSE_PROBLEMS } from "./index";

describe("slowniczek entries (hasla/*.json)", () => {
  it("every file passes the schema, matches its file name and links only to existing words", () => {
    expect(PARSE_PROBLEMS).toEqual([]);
    expect(ENTRIES.length).toBeGreaterThanOrEqual(16);
  });

  it("every entry and the index have a share card (run scripts/slowniczek-og.mjs after adding one)", () => {
    const card = (name: string) =>
      new URL(`../../../public/og/slowniczek/${name}.jpg`, import.meta.url);
    const missing = ["index", ...ENTRIES.map((e) => e.slug)].filter((n) => !existsSync(card(n)));
    expect(missing).toEqual([]);
  });

  it("no entry takes the address of another dictionary page", () => {
    // /slowniczek/<slug> shares its folder with these routes; an entry with such a slug would be unreachable
    const taken = ["mapa", "dodaj", "potwierdz"];
    expect(ENTRIES.filter((e) => taken.includes(e.slug)).map((e) => e.slug)).toEqual([]);
  });

  it("every entry says why it matters when working with AI", () => {
    expect(ENTRIES.filter((e) => !e.przyAi).map((e) => e.slug)).toEqual([]);
  });

  it("each level of the series is present", () => {
    expect(new Set(ENTRIES.map((e) => e.poziom))).toEqual(new Set([1, 2, 3]));
  });

  it("a better prompt is never the same as the weak one", () => {
    for (const e of ENTRIES) for (const p of e.prompty) expect(p.lepiej).not.toBe(p.slabo);
  });

  it("a weak prompt is about as long as what people really type (docs/slowniczek/recipe.md)", () => {
    const words = (text: string) => text.split(/\s+/).length;
    const all = ENTRIES.flatMap((e) => e.prompty.map((p) => ({ slug: e.slug, text: p.slabo })));
    expect(all.filter((p) => words(p.text) < 4 || words(p.text) > 20)).toEqual([]);
    const lengths = all.map((p) => words(p.text)).sort((a, b) => a - b);
    const median = lengths[Math.floor(lengths.length / 2)];
    expect(median).toBeGreaterThanOrEqual(8);
    expect(median).toBeLessThanOrEqual(10);
  });
});

describe("parseEntries", () => {
  const ok = ENTRIES[0];
  it("reports a missing field and skips the file instead of throwing", () => {
    const { entries, problems } = parseEntries({ "./hasla/zly.json": { slug: "zly" } });
    expect(entries).toEqual([]);
    expect(problems[0].file).toBe("./hasla/zly.json");
  });
  it("reports a slug that does not match the file name", () => {
    const { problems } = parseEntries({ "./hasla/inny.json": ok });
    expect(problems[0].problem).toMatch(/file name/);
  });
  it("reports a related word that does not exist", () => {
    const { problems } = parseEntries({
      [`./hasla/${ok.slug}.json`]: { ...ok, powiazane: ["nie-ma"] },
    });
    expect(problems.some((p) => p.problem.includes("nie-ma"))).toBe(true);
  });
  it("rejects fewer than two weak/better pairs", () => {
    const { problems } = parseEntries({
      [`./hasla/${ok.slug}.json`]: { ...ok, prompty: [ok.prompty[0]], powiazane: [] },
    });
    expect(problems.length).toBe(1);
  });
});
