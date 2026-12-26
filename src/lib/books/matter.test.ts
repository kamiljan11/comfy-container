// What stands around and between the author's words: warnings, words of the drawings, contents, list of
// exercises, typographic signs. One source for the PDF, the EPUB and the site.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FULL_NOTES, READ_NOTE, SHORT_NOTES } from "../../../scripts/books/slips.ts";
import { british } from "../../../scripts/books/british.ts";
import { build, withNotes } from "../../../scripts/books/build-model.ts";
import { exercises, headings } from "./matter.ts";
import { blockStrings, bookStrings, pictureSources, plainText } from "./model.ts";
import type { Block, Book, IdeaBlock } from "./model.ts";
import { repeated, SAID, saidAgain, type PlateWords } from "./plate-rule.ts";
import { eachText, setTypographically, typographic } from "./typography.ts";

const load = (name: string): unknown =>
  JSON.parse(readFileSync(new URL(`../../data/books/${name}.json`, import.meta.url), "utf8"));
const books = { short: load("short") as Book, full: load("full") as Book };
const cover = (name: string): unknown =>
  JSON.parse(
    readFileSync(new URL(`../../../scripts/books/cover/${name}`, import.meta.url), "utf8"),
  );
const plates = load("plates") as Record<string, PlateWords>;
const chapter = (book: Book, id: string) => {
  const found = book.chapters.find((c) => c.id === id);
  if (!found) throw new Error(`no chapter ${id}`);
  return found;
};
const all = (book: Book): Block[] =>
  book.chapters.flatMap((c) =>
    c.blocks.flatMap((b) => (b.kind === "practice" ? [b, ...b.blocks] : [b])),
  );
const notes = (blocks: Block[]) =>
  blocks.filter((b): b is IdeaBlock => b.kind === "idea" && b.tone === "warning");

describe("warnings beside advice that can harm", () => {
  it.each([
    ["short", SHORT_NOTES],
    ["full", FULL_NOTES],
  ] as const)("stand in the %s book as the table has them", (key, table) => {
    expect(notes(all(books[key])).map((n) => plainText(n.title))).toEqual(
      table.map((n) => n.title),
    );
  });

  /** Words of an advice, and the words the note behind it must have. */
  const RISKS: [keyof typeof books, string, string, RegExp[]][] = [
    [
      "full",
      "develop-conscious-healthy-lifestyle",
      "Microdosing psilocybin",
      [
        /against the law in many countries/,
        /psychotic illness or bipolar/,
        /lithium/,
        /destructive habits/,
        /under the care of a doctor/,
        /pregnant or breastfeeding, under 18, underweight, have diabetes/,
        /eating disorder/,
        /medical help at once/,
        /Charcoal can weaken medicines, birth control pills among them\./,
      ],
    ],
    ["full", "develop-conscious-healthy-lifestyle", "fasting protocols", [/pregnant/, /diabetes/]],
    ["full", "what-are-the-peak-experiences", "Psychedelics are well-documented", [/the law/]],
    ["full", "develop-formal-spiritual-practice", "breath retention", [/water/, /driving/]],
    ["short", "develop-formal-spiritual-practice", "controlled breathing", [/water/, /driving/]],
  ];
  it.each(RISKS)("%s, %s: right behind »%s«", (key, id, advice, must) => {
    const { blocks } = chapter(books[key], id);
    const at = blocks.findIndex((b) => blockStrings(b).some((s) => s.includes(advice)));
    expect(at).toBeGreaterThanOrEqual(0);
    const note = blocks[at + 1];
    expect(notes([note])).toHaveLength(1);
    for (const words of must) expect(blockStrings(note).join(" ")).toMatch(words);
    // the item itself sends to the note, which may fall on the next page
    const list = blocks[at];
    const item = list.kind === "list" && list.items.find((i) => i.text.includes(advice));
    expect(item && item.note).toBe(READ_NOTE);
  });

  it.each(["short", "full"] as const)("%s: inside the session they belong to", (key) => {
    const sessions = chapter(books[key], "activation-sessions").blocks.flatMap((b) =>
      b.kind === "practice" && notes(b.blocks).length ? [b.title] : [],
    );
    expect(sessions).toEqual([
      "Dynamic Meditation Technique (DMT)",
      "Integrate Your Shattered Self",
    ]);
  });

  it("stop the builder when their place is gone", () => {
    expect(() =>
      withNotes(build("short", false).chapters, [
        { chapter: "Activation Sessions", after: "no such words", title: "x", text: ["y"] },
      ]),
    ).toThrow("no place for the note");
  });
});

describe("words of the drawings", () => {
  const withPlate = books.short.chapters.flatMap((c) =>
    c.plate && plates[c.plate].blocks ? [[c.plate, c.blocks] as const] : [],
  );
  it.each(withPlate)("%s: the chapter does not say them again", (id, blocks) => {
    expect(repeated(plates[id], blocks)).toEqual([]);
  });
  it.each(withPlate)("%s: what was taken out is said by the chapter, or has its reason", (id) => {
    for (const d of plates[id].dropped ?? []) {
      expect(d.lines.length).toBeGreaterThan(0);
      expect(d.why.length, d.lines[0]).toBeGreaterThan(15);
    }
  });
  it("can go red: a line of the chapter on the drawing is found", () => {
    const { blocks } = chapter(books.short, "the-evolutionary-mindset");
    const again: Block = { kind: "list", role: "plain", items: [{ text: "Stay Curious" }] };
    expect(repeated({ blocks: [again] }, blocks)).toEqual(["Stay Curious"]);
    expect(saidAgain("Attend a Spiritual Festival", blocks, false)).toBeLessThan(SAID);
  });
  it("keeps what stands nowhere else", () => {
    const kept = Object.values(plates)
      .flatMap((p) => p.blocks ?? [])
      .flatMap(blockStrings)
      .join("\n");
    for (const line of [
      "Separation From The Divine",
      "Universal Field",
      "Unity State",
      "Blissful State",
      "Walk the path steadily",
      "At Least Twice a Week",
      "What does each core quality mean to me?",
      "Deepen answers with constant questioning: Why?",
      "Practise Mirror Gazing",
    ])
      expect(kept).toContain(line);
    expect(kept).toContain("I think, I feel, I act.");
    // one label for the frame, another for the questions
    expect(kept.match(/HOLISTIC FRAMEWORK/g)).toHaveLength(1);
  });
});

describe("contents and exercises", () => {
  it("contents: every second heading of the complete book, also one that stands alone", () => {
    const { full, short } = books;
    expect(headings(full, "front").map((h) => h.title)).toEqual([
      "You Will Find Here",
      "7 WAYS OF THE PRACTICAL SPIRITUALITY",
      "GOALS AND BENEFITS",
      "How to Navigate",
    ]);
    expect(headings(full, chapter(full, "always-try-your-very-best"))).toHaveLength(1);
    expect(headings(short, "front").map((h) => h.title)[0]).toBe("Key Goals and Benefits");
    for (const c of short.chapters) expect(headings(short, c)).toEqual([]);
  });
  it("exercises: the topic first, no two rows alike, every question and session in it", () => {
    for (const book of Object.values(books)) {
      const groups = exercises(book);
      for (const g of groups) {
        const rows = g.items.map((e) => `${e.title}|${e.kind}`);
        expect(new Set(rows).size, rows.join("\n")).toBe(rows.length);
        for (const e of g.items) expect(e.title).not.toMatch(/^Reflection$|:$|\[\[/);
      }
      const listed = groups.flatMap((g) => g.items.map((e) => `${g.id} ${e.block}`));
      for (const c of book.chapters)
        c.blocks.forEach((b, i) => {
          if (b.kind === "practice" || (b.kind === "list" && b.role === "questions"))
            expect(listed).toContain(`${c.id} ${i}`);
        });
    }
    const at = (id: string) => exercises(books.full).find((g) => g.id === id)?.items ?? [];
    // chapter 1: a question in the text of the first root, the reflection after the last of the five
    // roots, and one about all of it
    expect(at("what-is-the-essence-of-suffering").map((e) => e.title)).toEqual([
      "Mistaking Who We Really Are",
      "Not Recognising Interconnectedness",
      "The Transformative Potential of Suffering",
    ]);
    // the only questions of a chapter do not borrow the heading they happen to stand under
    expect(at("what-are-the-levels-depth-of-the-consciousness").map((e) => e.title)).toEqual([
      "Reflection on the chapter",
    ]);
    expect(at("always-try-your-very-best").map((e) => e.title)).toEqual(["25 Spiritual Virtues"]);
    // the short book: the chapter with the weekly plan is in the list, as in the full one
    const micro = exercises(books.short).find((g) => g.id === "practice-micro-awareness");
    expect(micro?.items).toEqual([
      { title: "The “Holy 5” — Core Areas of Focus", kind: "Questions", block: 4 },
      { title: "A Weekly Practice Flow", block: 17 },
    ]);
    expect(at("practice-micro-awareness").map((e) => e.title)).toEqual([
      "How the Challenge Works: A Weekly Structure",
    ]);
    // the four places the reader of the evening missed
    expect(at("what-is-consciousness")).toHaveLength(1);
    expect(at("what-is-the-evolution-of-the-consciousness")[0].title).toBe(
      "Visualising the Cosmic Journey of Consciousness",
    );
    expect(at("practice-deep-reflection")[0].title).toBe("What to Reflect on");
    expect(at("develop-conscious-healthy-lifestyle").map((e) => e.kind)).toContain("Reflection 2");
    expect(at("cultivate-spiritual-sensitivity").filter((e) => e.item !== undefined)).toHaveLength(
      64,
    );
  });
  it("both books name edition, year and the source of every picture", () => {
    for (const book of Object.values(books)) {
      expect(book.imprint.join(" ")).toMatch(
        /First book edition, December 2026.*© 2026 Kamil Jan/s,
      );
      expect(book.date).toMatch(/^2026-12-\d\d$/);
      expect(bookStrings(book).join("\n")).toContain(book.about);
    }
    expect(pictureSources(books.short)).toHaveLength(4);
    expect(pictureSources(books.full)).toHaveLength(19);
  });
});

describe("a book, not a web page", () => {
  it.each(["short", "full"] as const)("%s: no words of the page, no promise for ever", (key) => {
    const text = [...bookStrings(books[key]), ...books[key].imprint].join("\n");
    expect(text).not.toMatch(
      /this website|newsletter|bookmark|web address|click the button|always will be|as you mentioned|A4 pages/i,
    );
  });
});

describe("what Kamil Jan decided on 25.12.2026", () => {
  const text = { short: "", full: "" };
  for (const [key, book] of Object.entries(books))
    text[key as keyof typeof books] = [...bookStrings(book), ...book.imprint, book.about].join(
      "\n",
    );
  it.each(["short", "full"] as const)("%s: one title, one name for a thing", (key) => {
    expect(text[key]).not.toMatch(/The Simplified|Simplified²/i);
    expect(text[key]).not.toMatch(/Tune Into the Subtle|Engage in Deep Reflection/);
    expect(text[key]).not.toMatch(/Dynamic Meditation Practice/);
    expect(text[key]).toContain("Dynamic Meditation Technique (DMT)");
    expect(books[key].imprint[1]).toContain(
      "Free to read and to share, except the pictures: see Picture credits.",
    );
  });
  it("the cover says the same title, and on its back words that stand in the book", () => {
    const words = cover("words.json") as Record<string, unknown> & {
      title: string[];
      site: string;
    };
    expect(words.title.join(" ")).toBe(books.full.title.toUpperCase());
    for (const [key, book] of Object.entries(books)) {
      const own = words[key] as { edition: string; quote: string[] };
      expect(own.edition).toBe(book.edition);
      for (const sentence of own.quote) expect(text[key as keyof typeof books]).toContain(sentence);
      const lines = (cover("letters.json") as Record<string, { text: string }[]>)[key];
      expect(lines.map((l) => l.text)).toEqual([
        ...words.title,
        ...(key === "short" ? ["2"] : []),
        book.edition,
        "KAMIL JAN",
      ]);
    }
  });
  it("complete book: the open places of the list", () => {
    const { full } = text;
    expect(full).not.toMatch(/driving a car|in any way that will be helpful|nicheness/);
    expect(full.match(/this particular root of misunderstanding/g)).toHaveLength(1);
    expect(full.match(/really enjoyed time with people close to you/g)).toHaveLength(1);
    expect(full).toContain("a time when you felt very stressed. How did it affect you?");
    expect(full).toContain("If you have ever had a psychosis, talk to a doctor");
    expect(full).toContain("two more steps: the support around you, and the activation sessions.");
  });
  it.each(["short", "full"] as const)("%s: every name of the seven ways without a sign", (key) => {
    expect(books[key].front.flatMap(blockStrings).join("\n")).not.toContain("[[think]] Pract");
  });
  it.each([
    ["Recognizing it, we realize", "Recognising it, we realise"],
    ["recognizable patterns, a sizable size", "recognisable patterns, a sizable size"],
    ["the size of a prize, analyzed", "the size of a prize, analysed"],
    ["Center, toward the center", "Centre, towards the centre"],
    ["How to Practice It: practice, practiced", "How to Practise It: practice, practised"],
    [
      "Practice Mirror Gazing. My Personal Practice",
      "Practise Mirror Gazing. My Personal Practice",
    ],
    ["HOW TO PRACTICE", "HOW TO PRACTISE"],
    [
      "[center](https://a.b/center) https://a.b/color",
      "[centre](https://a.b/center) https://a.b/color",
    ],
  ])("British spelling: %s", (typed, set) => {
    expect(british(typed)).toBe(set);
    expect(british(set)).toBe(set);
  });
  it("British spelling in every text of the books and of the drawings", () => {
    for (const book of Object.values(books)) expect(eachText(book, british)).toEqual(book);
    for (const [id, plate] of Object.entries(plates))
      expect(eachText(plate.blocks ?? [], british), id).toEqual(plate.blocks ?? []);
  });
});

describe("typographic signs", () => {
  it.each([
    [`"Who am I?" isn't 'one'`, "“Who am I?” isn’t ‘one’"],
    [`*"Yes"* ("no")—"so"`, "*“Yes”* (“no”)—“so”"],
    [`[Watch "How"](https://a.b/x?a="1"&b='2')`, `[Watch “How”](https://a.b/x?a="1"&b='2')`],
    [`[[think]] "Why?"`, "[[think]] “Why?”"],
    ["Satya - truth, 5-15 minutes, self-made", "Satya – truth, 5-15 minutes, self-made"],
    ["Socio–Relational, 10–15 minutes", "Socio-Relational, 10–15 minutes"],
  ])("%s", (typed, set) => {
    expect(typographic(typed)).toBe(set);
  });
  it("change nothing the second time, and no name of the program", () => {
    for (const book of Object.values(books)) expect(setTypographically(book)).toEqual(book);
    for (const book of Object.values(books))
      expect(
        bookStrings(book)
          .join("")
          .replace(/\]\([^)]*\)/g, ""),
      ).not.toMatch(/["']/);
    const link: Block = { kind: "link", text: "it's", href: "https://a.b/it's" };
    expect(setTypographically(link)).toEqual({ ...link, text: "it’s" });
  });
});
