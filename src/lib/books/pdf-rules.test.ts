// The rules the set pages are measured against (scripts/books/pdf/judge.mjs) and the table
// of slide words an opener leaves out (plate-words.mjs). Each rule is shown to go red.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { judge, RULES } from "../../../scripts/books/pdf/judge.mjs";
import { PLATE_DROPS, shownBlocks } from "../../../scripts/books/pdf/plate-words.mjs";
import { PdfFile } from "../../../scripts/books/pdf/pdf-file.mjs";
import {
  elements,
  heard,
  readHeard,
  strangers,
  tagFaults,
} from "../../../scripts/books/pdf/tag-rules.mjs";
import { GOES_ON, joinPages, retag, shape } from "../../../scripts/books/pdf/tags.mjs";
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
      "two tinted panels on a page",
      page({ bands: [1, 2].map((id) => ({ id, plain: false })) }),
      "2 tinted panels on one page",
    ],
    ["a panel that opens the page", page({ bandFirst: true }), "opens the page"],
    ["definitions cut by the turn", page({ cutWhole: "definitions" }), "short list is cut"],
    [
      "a page that stops inside a sentence",
      page({ midSentence: true, fill: 0.8 }),
      "ends inside a sentence",
    ],
    ["an ornament first on a page", page({ restFirst: true }), "ornament opens the page"],
    [
      "a chapter without its spiral",
      page({ last: true, closes: true, closed: false }),
      "without its spiral",
    ],
    [
      "a picture lost on its page",
      page({ plate: true, picture: { w: 412, h: 200, dots: 1290 } }),
      "alone on the page fills 31 %",
    ],
    [
      "a picture smaller than its page allows",
      page({ plate: true, picture: { w: 300, h: 380, dots: 1290 } }),
      "times larger",
    ],
    [
      "a paragraph set larger than the text",
      page({ lines: [line({ starts: true, size: 13.6 * 1.03 }), line({ last: true, size: 14 })] }),
      "% larger",
    ],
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
    expect(RULES.panelPages).toBe(1);
    // The same questions on paper, between two rules, are no panel.
    expect(faults(tinted.map((p) => ({ ...p, bands: [{ id: 7, plain: true }] })))).toEqual([]);
  });

  it("go red on a panel of questions cut by a page turn", () => {
    const cut = [1, 2].map((no) => page({ no, bands: [{ id: 7, plain: false }] }));
    expect(faults(cut).join("\n")).toContain("panel of questions over 2 pages");
  });

  it("let a full page end inside a sentence, and a bridge page be short", () => {
    expect(faults([page({ midSentence: true, fill: 0.95 })])).toEqual([]);
    const end = { last: true, closes: true, closed: true };
    expect(faults([page({ ...end, fill: 0.24 })]).join()).toContain("filled 24 %");
    expect(faults([page({ ...end, fill: 0.24, bridgePage: true })])).toEqual([]);
    // A picture that gives all the sharpness it has is not asked to grow.
    const small = { w: 242, h: 300, dots: 500 };
    expect(faults([page({ plate: true, picture: small })])).toEqual([]);
  });

  it("go red on small or thin type on a night plate", () => {
    const plate = { kind: "plate", no: 20, chapter: "a-chapter", foot: 700, words: 40 };
    const said = (least: object) => faults([{ ...plate, least }]).join();
    expect(said({ size: 11.5, light: 11.5 })).toContain("type of 8.6 pt on a night plate");
    expect(said({ size: 13.4, light: 13.4 })).toContain("regular type of 10.1 pt");
    expect(said({ size: 13.4, light: 99 })).toBe("");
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

describe("tags of the PDF", () => {
  const text = (t: string): PdfTag => ({ no: 1, text: t });
  const tag = (s: string, ...kids: PdfTag[]): PdfTag => ({ s, kids });
  const box = [new Map([["BBox", [0, 0, 1, 1]]])];
  const sign = (alt = "Think"): PdfTag => ({ s: "Figure", alt, attributes: box, kids: [] });
  const item = (...kids: PdfTag[]) => tag("LI", tag("LBody", ...kids));
  const sheet = { no: 1, bare: 0, lost: 0, links: 0, tabs: "S" };
  const faultsOf = (kids: PdfTag[], page = {}) =>
    tagFaults({ tree: tag("Root", ...kids), roles: [], pages: [{ ...sheet, ...page }] }).join("\n");

  it("pass a clean tree", () => {
    const link = tag("Link", text("a"), { annot: 9, says: "a" });
    const list = tag("L", tag("LI", tag("Lbl", text("1")), tag("LBody", text("one"))));
    const all = [tag("H1", text("A")), tag("H2", text("B")), list, sign(), tag("P", link)];
    expect(faultsOf(all)).toBe("");
  });

  it.each<[string, PdfTag, string]>([
    ["a jump of levels", tag("H2", text("Reflection")), "heading jumps from 0 to 2"],
    ["a sign inside a heading", tag("H1", sign(), text("Reflection")), "a sign in a heading"],
    ["a picture without words", { ...sign(), alt: "" }, "without a description"],
    ["a picture without its place", { ...sign(), attributes: [] }, "without its place"],
    ["a paragraph between items", tag("L", tag("P", text("Part One"))), "a list holds a P"],
    ["an item without a body", tag("L", tag("LI", text("one"))), "without label or body"],
    ["a sign before every item", tag("L", item(sign()), item(sign())), "said again"],
    ["an unknown tag", tag("Strong", text("a")), "tag Strong without a role"],
    ["a silent link", tag("Link", text("here"), { annot: 9 }), "does not say where"],
  ])("go red on %s", (_name, bad, said) => {
    expect(faultsOf([bad])).toContain(said);
  });

  it("go red on what stands outside the tree", () => {
    expect(faultsOf([], { bare: 2 })).toContain("neither tagged nor decoration");
    expect(faultsOf([], { lost: 1 })).toContain("text outside the tree");
    expect(faultsOf([], { links: 1 })).toContain("links outside the tree");
    expect(faultsOf([], { tabs: undefined })).toContain("Tab key");
  });

  it("finds the halves of a broken word, not the hyphen of the author", () => {
    expect(strangers("all infor-mation here", "all information here")).toEqual(["infor-mation"]);
    expect(strangers("a “one-to-one” talk—now", 'a "one-to-one" talk — now')).toEqual([]);
  });

  it("joins what a page turn has cut, and only that", () => {
    const goesOn = (s: string, ...kids: PdfTag[]) => ({ ...tag(s, ...kids), lang: GOES_ON });
    const cut = tag("Document", tag("L", item(text("a "))), goesOn("L", goesOn("LI", tag("P"))));
    expect(joinPages(cut).kids).toHaveLength(1);
    expect(() => joinPages(tag("Document", tag("P"), goesOn("L")))).toThrow("goes on");
  });

  it("gives steps labels and takes the sign out of a heading", () => {
    const list = shape(tag("L", tag("LI", tag("Code", text("8")), tag("P", text("Go")))));
    expect(list.kids?.[0].kids?.map((k) => k.s)).toEqual(["Lbl", "LBody"]);
    const page = shape(tag("Document", tag("H1", sign("Write"), text("Reflection"))));
    expect(page.kids?.map((k) => k.s)).toEqual(["H1", "Figure"]);
  });
});

describe("a file from Chrome, tagged again", () => {
  /** One page: a line that ends "infor-", its rest on the next line, and a bare page number. */
  const drawn = `q
/P <</MCID 0>>BDC
BT /F1 10 Tf <000100020003> Tj ET
Q
q
EMC
/P <</MCID 1>>BDC
BT /F1 10 Tf <000400050006> Tj ET
Q
q
EMC
BT /F1 10 Tf <0007> Tj ET
Q`;
  const codes = `7 beginbfchar
<0001> <0069>
<0002> <006E>
<0003> <2010>
<0004> <0074>
<0005> <006F>
<0006> <002E>
<0007> <0037>
endbfchar`;
  const stream = (t: string) => `<</Length ${t.length}>>\nstream\n${t}\nendstream`;
  const objects = [
    "<</Type /Catalog /Pages 2 0 R /StructTreeRoot 6 0 R>>",
    "<</Type /Pages /Kids [3 0 R] /Count 1>>",
    "<</Type /Page /Parent 2 0 R /MediaBox [0 0 9 9] /Contents 4 0 R /StructParents 0 /Resources <</Font <</F1 5 0 R>>>>>>",
    stream(drawn),
    "<</Type /Font /Subtype /Type0 /ToUnicode 9 0 R>>",
    "<</Type /StructTreeRoot /K 7 0 R>>",
    "<</Type /StructElem /S /Document /P 6 0 R /K [8 0 R]>>",
    "<</Type /StructElem /S /P /P 7 0 R /Pg 3 0 R /K [0 1]>>",
    stream(codes),
  ];
  const bytes = () => {
    let out = "%PDF-1.4\n";
    const rows = objects.map((o, i) => {
      const row = `${String(out.length).padStart(10, "0")} 00000 n \n`;
      out += `${i + 1} 0 obj\n${o}\nendobj\n`;
      return row;
    });
    const table = out.length;
    out += `xref\n0 10\n0000000000 65535 f \n${rows.join("")}trailer\n<</Size 10 /Root 1 0 R /Info 1 0 R>>\nstartxref\n${table}\n%%EOF\n`;
    return Buffer.from(out, "latin1");
  };

  it("is heard with a whole word, and its page number is decoration", () => {
    const before = readHeard(new PdfFile(bytes()));
    expect(heard(before.tree)).toBe("in\u2010to.");
    expect(tagFaults(before).join()).toContain("neither tagged nor decoration");

    const file = new PdfFile(bytes());
    retag(file, { title: "T", author: "A", creator: "c", producer: "p", lang: "en" });
    const after = readHeard(new PdfFile(file.write()));
    expect(heard(after.tree).trim()).toBe("into.");
    expect(elements(after.tree).map((e) => e.s)).toEqual(["Root", "Document", "P"]);
    expect(tagFaults(after)).toEqual([]);
  });
});
