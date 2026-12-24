// The rules the set pages are measured against (scripts/books/pdf/judge.mjs) and the table
// of slide words an opener leaves out (plate-words.mjs). Each rule is shown to go red.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { judge, RULES } from "../../../scripts/books/pdf/judge.mjs";
import { PLATE_DROPS, shownBlocks } from "../../../scripts/books/pdf/plate-words.mjs";
import type { Block } from "./model.ts";

const at = (path: string) => new URL(path, import.meta.url);
const plates = JSON.parse(readFileSync(at("../../data/books/plates.json"), "utf8")) as Record<
  string,
  { blocks?: Block[] }
>;

/** A text page that breaks no rule. */
const page = (more: Record<string, unknown> = {}) => ({
  kind: "text",
  no: 12,
  chapter: "a-chapter",
  fill: 0.9,
  lines: [],
  bands: [],
  afterHead: 99,
  ...more,
});
const line = (more: Record<string, unknown>) => ({
  align: "justify",
  gap: 0.25,
  text: "some words of a line",
  starts: false,
  last: false,
  hyphen: false,
  ...more,
});
const faults = (pages: unknown[], spaces = {}) =>
  judge({ pages, missing: { plates: [], figures: [], plateWords: [] }, spaces }).faults;

describe("rules of the set pages", () => {
  it("pass a clean page", () => {
    expect(faults([page()])).toEqual([]);
  });

  it.each([
    ["a heading at the foot", page({ endsWith: "h" }), "heading at the foot"],
    ["one line under a heading at the foot", page({ afterHead: 20 }), "under a heading"],
    ["a word broken over the page", page({ hyphenEnd: true }), "broken over the page"],
    ["a small picture alone", page({ smallAlone: true }), "small picture alone"],
    ["a page left nearly empty", page({ fill: 0.3 }), "filled 30 %"],
    ["text that runs out of its page", page({ over: true }), "runs out of its page"],
    ["a gappy line", page({ lines: [line({ gap: RULES.openGap + 0.02 })] }), "open line"],
    [
      "a lone line at the foot",
      page({ lines: [line({}), line({ starts: true })] }),
      "lone line at the foot",
    ],
    [
      "three broken lines in a row",
      page({
        lines: [1, 2, 3].map(() => line({ hyphen: true, text: "a line that ends bro-" })),
      }),
      "broken lines in a row",
    ],
    [
      "a break that leaves two letters",
      page({
        lines: [line({ hyphen: true, text: "and the materi-" }), line({ text: "al world" })],
      }),
      "short rest",
    ],
  ])("go red on %s", (_name, bad, said) => {
    expect(faults([bad]).join("\n")).toContain(said);
  });

  it("go red on a panel of questions over three pages", () => {
    const tinted = [1, 2, 3].map((no) => page({ no, bands: [{ id: 7, plain: false }] }));
    expect(faults(tinted).join("\n")).toContain("panel of questions over 3 pages");
    expect(faults(tinted.slice(0, RULES.panelPages))).toEqual([]);
    // The same questions on paper, between two rules, are no panel.
    expect(faults(tinted.map((p) => ({ ...p, bands: [{ id: 7, plain: true }] })))).toEqual([]);
  });

  it("go red on a crowded opener and on words too near the foot", () => {
    const plate = { kind: "plate", no: 20, chapter: "a-chapter", foot: 700, words: 40 };
    expect(faults([plate])).toEqual([]);
    expect(faults([{ ...plate, words: RULES.plateWords + 1 }]).join()).toContain("words on the");
    expect(faults([{ ...plate, foot: RULES.plateFloor + 4 }]).join()).toContain("above the foot");
    // The second night page may carry more words, but keeps the same foot.
    expect(faults([{ ...plate, second: true, words: 120 }])).toEqual([]);
  });

  it("go red on word spaces that Chrome set too tight", () => {
    expect(faults([page()], { tight: ["0.15 p. 9: words run together"] }).join()).toContain(
      "word space under",
    );
  });
});

describe("words of the old slides on the openers", () => {
  it("every name in the table is a block of its plate", () => {
    for (const id of Object.keys(PLATE_DROPS)) {
      const { unmatched, shown } = shownBlocks(id, plates[id]?.blocks ?? []);
      expect(unmatched, id).toEqual([]);
      expect(shown.length).toBe((plates[id].blocks ?? []).length - PLATE_DROPS[id].length);
    }
  });

  it("go red: a name that matches nothing is reported, and nothing else is left out", () => {
    const blocks = plates.path.blocks ?? [];
    const { unmatched, shown } = shownBlocks("path", blocks.slice(0, 1));
    expect(unmatched).toEqual(["path: HOW TO WALK IT"]);
    expect(shown).toHaveLength(1);
    expect(shownBlocks("suffering", plates.suffering.blocks ?? []).shown).toEqual(
      plates.suffering.blocks,
    );
  });

  it("gives a reason for every block it leaves out", () => {
    for (const drops of Object.values(PLATE_DROPS))
      for (const [name, why] of drops) expect(why.length, name).toBeGreaterThan(20);
  });
});
