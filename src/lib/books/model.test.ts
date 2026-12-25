// The books lose and gain no word. The model is compared with the markdown of
// the site (minus the lines book-tables.ts drops) and with the PDF of before.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  FULL_EDITS,
  PERMISSION,
  SHORT_EDITS,
  WITH_PERMISSION,
} from "../../../scripts/books/book-tables.ts";
import {
  applyChanges,
  applyEdits,
  build,
  decide,
  FIRST,
  sourceLines,
  toJson,
} from "../../../scripts/books/build-model.ts";
import { british } from "../../../scripts/books/british.ts";
import {
  FULL_DECIDED,
  HOLY_5,
  inNamedOrder,
  SHORT_DECIDED,
} from "../../../scripts/books/decisions.ts";
import { FULL_SLIPS, READ_NOTE, SHORT_SLIPS } from "../../../scripts/books/slips.ts";
import { differences, type Difference } from "./word-diff.ts";
import { blockStrings, bookStrings, MARK_PATTERN, MARKS } from "./model.ts";
import type { Block, Book } from "./model.ts";

const KEYS = ["short", "full"] as const;
const EDITS = { short: SHORT_EDITS, full: FULL_EDITS };
const at = (path: string) => new URL(path, import.meta.url);
const load = (name: string) =>
  JSON.parse(readFileSync(at(`../../data/books/${name}.json`), "utf8")) as Book;

/** Words and numbers in order; marks, link addresses and list numbers are not words. */
export function words(strings: string[]): string[] {
  return strings.flatMap(
    (s) =>
      s
        .replace(MARK_PATTERN, " ")
        .replace(/\]\([^)]*\)/g, "] ")
        .replace(/<?https?:\/\/(?![^\s]*#beyond)\S+>?(?=\s*$)/g, " ")
        .replace(/[0-9]\uFE0F?\u20E3/gu, " ")
        .replace(/^[^\p{L}\p{N}"(]*[0-9]+\.\s+/u, "")
        .match(/[\p{L}\p{N}]+/gu) ?? [],
  );
}

/** Without our warnings, which have a test of their own (matter.test.ts). */
const authors = (book: Book): Book => {
  const own = (blocks: Block[]): Block[] =>
    blocks
      .filter((b) => b.kind !== "idea" || b.tone !== "warning")
      .map((b) => {
        if (b.kind === "practice") return { ...b, blocks: own(b.blocks) };
        if (b.kind !== "list") return b;
        const items = b.items.map(({ note, ...i }) =>
          note && note !== READ_NOTE ? { ...i, note } : i,
        );
        return { ...b, items };
      });
  return { ...book, chapters: book.chapters.map((c) => ({ ...c, blocks: own(c.blocks) })) };
};
/** The source as it read in August, and as it reads after Kamil Jan's decisions of 24 and 25.12.2026. */
const augustLines = (key: Book["key"]) => applyEdits(sourceLines(key), EDITS[key]);
const decidedLines = (key: Book["key"]) => decide(key, augustLines(key)).map(british);
const plainLines = (lines: string[]) => lines.map((l) => l.replace(/^(#+\s*)?PART [0-9]+ - /i, ""));
const sourceWords = (key: Book["key"]) => words(plainLines(decidedLines(key)));
const SLIPS = { short: SHORT_SLIPS, full: FULL_SLIPS };
const DECIDED = { short: SHORT_DECIDED, full: FULL_DECIDED };

interface WordChange {
  before: string[];
  after: string[];
}

/** Where two runs of words part and meet again (three words in a row are a meeting). */
export function wordChanges(old: string[], now: string[]): WordChange[] {
  const out: WordChange[] = [];
  const meet = (i: number, j: number) => {
    for (let k = 0; k < 3; k++)
      if (old[i + k] !== now[j + k] || i + k >= old.length || j + k >= now.length)
        return i + k >= old.length && j + k >= now.length;
    return true;
  };
  let i = 0;
  let j = 0;
  while (i < old.length || j < now.length) {
    if (old[i] === now[j]) {
      i++;
      j++;
      continue;
    }
    let found: [number, number] | null = null;
    for (let skip = 1; skip < 400 && !found; skip++)
      for (let a = 0; a <= skip && !found; a++)
        if (meet(i + a, j + skip - a)) found = [a, skip - a];
    if (!found)
      throw new Error(`the texts never meet again after: ${old.slice(i - 6, i).join(" ")}`);
    out.push({ before: old.slice(i, i + found[0]), after: now.slice(j, j + found[1]) });
    i += found[0];
    j += found[1];
  }
  return out;
}

const within = (part: string[], whole: string[]) =>
  !part.length || whole.some((_, at) => part.every((w, k) => whole[at + k] === w));

const blocks = (book: Book): Block[] =>
  [...book.front, ...book.chapters.flatMap((c) => c.blocks), ...book.back].flatMap((b) =>
    b.kind === "practice" ? [b, ...b.blocks, ...b.links] : [b],
  );

const firstDifference = (a: string[], b: string[]) => {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i === a.length && i === b.length
    ? null
    : { at: i, model: a.slice(i - 5, i + 8).join(" "), source: b.slice(i - 5, i + 8).join(" ") };
};

/** The body of today's PDF: after its cover, disclaimer and contents pages. */
function pdfParts(key: Book["key"]) {
  const text = readFileSync(at(`./__fixtures__/today-${key}.txt`), "utf8");
  const start = text.lastIndexOf(key === "short" ? "I'm Kamil Jan" : "You Will Find Here");
  return { all: text, body: text.slice(start) };
}

// What the old PDF prints around the text, and the model has no need to carry.
const FURNITURE = /\b\d\d\s*CHAPTER\b|\bPART (ONE|TWO)\b|\bREFLECT ON\b/g;
const letters = (strings: string[]) =>
  words(strings.map((s) => s.normalize("NFKC").replace(FURNITURE, " ")))
    .join("")
    .toLowerCase();

describe.each(KEYS)("%s book", (key) => {
  const whole = load(key);
  const book = authors(whole);

  it("is what the builder makes", () => {
    expect(toJson(build(key))).toBe(toJson(whole));
  });

  it("has the words of the source, in order", () => {
    expect(firstDifference(words(bookStrings(book)), sourceWords(key))).toBeNull();
  });

  it("can go red: one word less is found", () => {
    const short = words(bookStrings(book));
    short.splice(1000, 1);
    expect(firstDifference(short, sourceWords(key))).not.toBeNull();
  });

  it("differs from the wording of August only where Kamil Jan decided", () => {
    // Three rounds: the later ones correct lines that the earlier ones had changed already. The change
    // of an order (point 9.8) and the spelling (9.14) are rules and have tests of their own.
    const first = FIRST[key].slice(0, -SLIPS[key].length);
    const ordered = (lines: string[]) => (key === "full" ? inNamedOrder(lines) : lines);
    const between = applyChanges(augustLines(key), first);
    const until24 = applyChanges(between, SLIPS[key]);
    const rounds = [
      { old: augustLines(key), now: words(plainLines(between)), table: first },
      { old: between, now: words(plainLines(until24)), table: SLIPS[key] },
      {
        old: ordered(until24).map(british),
        now: words(bookStrings(book)),
        table: DECIDED[key].map((c) => ({
          ...c,
          before: british(c.before),
          after: british(c.after),
        })),
      },
    ];
    for (const { old, now, table } of rounds) {
      const found = wordChanges(words(plainLines(old)), now);
      const tabled = table.map((c) => ({
        before: words(c.before.split("\n")),
        after: words(c.after.split("\n")),
        times: c.times ?? 1,
      }));
      const inside = (d: WordChange, c: WordChange) =>
        within(d.before, c.before) && within(d.after, c.after);
      // Every difference lies inside one line of the tables ...
      for (const d of found)
        expect(
          tabled.some((c) => inside(d, c)),
          `${d.before.join(" ")} -> ${d.after.join(" ")}`,
        ).toBe(true);
      // ... and every line of the tables that changes a word is met.
      for (const c of tabled.filter((c) => c.before.join(" ") !== c.after.join(" ")))
        expect(found.filter((d) => inside(d, c)).length, c.before.join(" ")).toBeGreaterThanOrEqual(
          c.times,
        );
    }
  });

  it("names the Holy 5 in one order, and moves no word out of its area", () => {
    if (key === "short") return;
    const lines = applyChanges(augustLines(key), FIRST[key]);
    const moved = inNamedOrder(lines);
    expect([...moved].sort()).toEqual([...lines].sort());
    expect(moved).not.toEqual(lines);
    expect(inNamedOrder(moved)).toEqual(moved);
    const micro = book.chapters.find((c) => c.id === "practice-micro-awareness");
    const names = micro?.blocks.flatMap((b) => (b.kind === "h" && b.level === 3 ? [b.text] : []));
    expect(names?.filter((n) => /^(Thoughts|Feelings|Bodily|Speech|Behaviour)/.test(n))).toEqual([
      "Thoughts:",
      "Feelings:",
      "Bodily Sensations:",
      "Speech:",
      "Behaviour:",
    ]);
    expect(() => inNamedOrder(lines.filter((l) => l !== HOLY_5[2]))).toThrow("no single place");
  });

  it("can go red: a change outside the tables is found", () => {
    const august = words(bookStrings(build(key, false)));
    const now = words(bookStrings(book));
    now[2000] = "otherwise";
    expect(wordChanges(august, now).length).toBe(
      wordChanges(august, words(bookStrings(book))).length + 1,
    );
    expect(() =>
      applyChanges(augustLines(key), [{ before: "no such words", after: "" }]),
    ).toThrow();
  });

  it("names the permission under the pictures of others, and nowhere else", () => {
    const figures = blocks(book).flatMap((b) => (b.kind === "figure" ? [b] : []));
    for (const f of figures)
      expect([f.id, f.credit]).toEqual([
        f.id,
        WITH_PERMISSION.includes(f.id) ? PERMISSION : undefined,
      ]);
    // Every picture has its line for "Picture credits".
    for (const f of figures) expect([f.id, Boolean(f.source)]).toEqual([f.id, true]);
    expect(
      blocks(build(key, false)).some((b) => b.kind === "figure" && (b.credit || b.source)),
    ).toBe(false);
  });

  it("differed in August from the old PDF only where listed", () => {
    const { all, body } = pdfParts(key);
    const book = build(key, false);
    const listed = JSON.parse(
      readFileSync(at(`./__fixtures__/differences-${key}.json`), "utf8"),
    ) as (Difference & { why: string })[];
    const withoutBack = bookStrings({ ...book, back: [] });
    expect(differences(letters(withoutBack), letters(body.split("\n")))).toEqual(
      listed.map(({ why: _why, ...d }) => d),
    );
    expect(letters(all.split("\n"))).toContain(
      letters(book.back.flatMap(blockStrings)).slice(0, 400),
    );
  });

  it("keeps every mark of the source", () => {
    // A chapter title is a plain string: the icon after "Deep Reflection" stays off it.
    const source = decidedLines(key)
      .filter((l) => l !== "Practise Deep Reflection 🤔")
      .join("\n");
    const model = bookStrings(book).join("\n");
    for (const [name, sign] of Object.entries(MARKS))
      expect([name, model.split(`[[${name}]]`).length]).toEqual([
        name,
        source.split(sign.replace("\uFE0F", "")).length,
      ]);
  });

  it("tells what every picture shows, and not its name again", () => {
    const plain = (t: string) => words([t.toLowerCase()]).join(" ");
    const pictures = [
      ...blocks(book).flatMap((b) => (b.kind === "figure" ? [b] : [])),
      ...book.parts.flatMap((p) => (p.picture ? [{ ...p.picture, caption: p.intro }] : [])),
    ];
    expect(pictures.length).toBe(key === "full" ? 19 : 4);
    expect(book.parts.map((p) => p.picture?.id)).toEqual([
      undefined,
      key === "full" ? "spiritual-pilgrim" : undefined,
    ]);
    for (const { id, alt, caption } of pictures) {
      expect(words([alt]).length, id).toBeGreaterThanOrEqual(20);
      expect(alt.match(/[.!?](\s|$)/g)?.length, id).toBeLessThanOrEqual(2);
      // no three words in a row of the caption
      const under = words([(caption ?? "").toLowerCase()]);
      for (let i = 0; i + 3 <= under.length; i++)
        expect(plain(alt), id).not.toContain(under.slice(i, i + 3).join(" "));
    }
  });

  it("counts the steps of a list on after a paragraph", () => {
    const steps = blocks(book).flatMap((b) => (b.kind === "list" && b.role === "steps" ? [b] : []));
    expect(steps.map((l) => [l.start ?? 1, l.items.length])).toEqual(
      key === "full"
        ? [
            [1, 3],
            [1, 9],
            [1, 8],
            [1, 7],
            [8, 1],
          ]
        : [
            [1, 9],
            [1, 8],
            [1, 4],
          ],
    );
  });

  it("marks the one long catalogue, whose entries are headings", () => {
    const entries = book.chapters.flatMap((c) =>
      c.blocks.flatMap((b) => (b.kind === "list" && b.entries ? [[c.id, b.items.length]] : [])),
    );
    expect(entries).toEqual(key === "full" ? [["cultivate-spiritual-sensitivity", 64]] : []);
  });

  it("keeps the address of a chapter whose title changed on 25.12.2026", () => {
    const ids = book.chapters.map((c) => c.id);
    expect(ids).toContain(
      key === "short" ? "engage-in-deep-reflection" : "practice-deep-reflection",
    );
    expect(ids).toContain("practice-micro-awareness");
    const titles = book.chapters.map((c) => c.title);
    expect(titles).toContain("Practise Deep Reflection");
    expect(titles).toContain("Practise Micro-Awareness");
  });

  it("has no empty list and no heading swallowed by an item", () => {
    const heading = /(Micro-definitions of|Tips for |How to Practice|Key Idea:)/i;
    for (const b of blocks(book)) {
      if (b.kind !== "list") continue;
      expect(b.items.length, b.title).toBeGreaterThan(0);
      for (const item of b.items)
        expect(`${item.head ?? ""} ${item.text} ${item.note ?? ""}`).not.toMatch(heading);
    }
  });

  it("has no wall of text, unique chapters and links that arrive", () => {
    for (const b of blocks(book))
      for (const s of b.kind === "practice" ? [] : blockStrings(b))
        expect(s.length, s.slice(0, 60)).toBeLessThanOrEqual(1200);
    expect(new Set(book.chapters.map((c) => c.id)).size).toBe(book.chapters.length);
    const full = new Set(load("full").chapters.map((c) => c.id));
    for (const b of blocks(book)) if (b.kind === "link" && b.to) expect(full).toContain(b.to);
  });
});
