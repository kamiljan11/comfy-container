import { describe, expect, it } from "vitest";
import full from "../../data/books/full.json";
import plates from "../../data/books/plates.json";
import short from "../../data/books/short.json";
import { blockStrings, plainText, type Block, type Book } from "../books/model";
import { READ_NOTE } from "../../../scripts/books/slips.ts";
import figures from "./figures.json";
import {
  bookOfFile,
  bookShare,
  findInPages,
  findPlaces,
  hashOf,
  headingLevel,
  EDITORS_NOTE,
  isCapsName,
  isEditorsNote,
  isLeadIn,
  minutes,
  nameLinks,
  pageSummary,
  readerPages,
  readsOn,
  sentences,
  type Plates,
} from "./pages";

const p = (text: string): Block => ({ kind: "p", text });

/** Every list of a book, also those inside a session. */
const listsOf = (book: Book) =>
  [...book.front, ...book.chapters.flatMap((c) => c.blocks), ...book.back]
    .flatMap((b) => (b.kind === "practice" ? b.blocks : [b]))
    .filter((b) => b.kind === "list");

describe("grey is only for the line of the edition", () => {
  it("is the line the model builder adds", () => {
    expect(EDITORS_NOTE).toBe(READ_NOTE);
  });

  it("tells the edition's line from the author's text in every list of both books", () => {
    const notes = [short, full].flatMap((b) =>
      listsOf(b as Book).flatMap((l) => l.items.flatMap((i) => (i.note ? [i.note] : []))),
    );
    const ours = notes.filter(isEditorsNote);
    const authors = notes.filter((n) => !isEditorsNote(n));
    // one in the short book, four in the full one: each sends to a warning under its list
    expect(ours).toHaveLength(5);
    // the author's own lines that go on under an entry: the questions of the Holy 5 and the closing
    // line of the weekly challenge (full ch. 15), the second meal of dinner and supper (full ch. 17)
    expect(authors.map((n) => n.slice(0, 28))).toEqual([
      "“What thoughts are here righ",
      "“Are these thoughts helping ",
      "“What am I feeling right now",
      "“Is this emotion guiding me ",
      "“What is my body asking for ",
      "“Are my actions today helpin",
      "After completing a week, shi",
      "Option 2: occasional salmon ",
      "Option 2: steamed broccoli w",
    ]);
    // none of them looks like a line of ours
    for (const n of authors) expect(n).not.toMatch(/note below/i);
  });
});

describe("words above a list", () => {
  it("tells a sentence that leads in from a name", () => {
    const titles = [short, full].flatMap((b) =>
      listsOf(b as Book).flatMap((l) => (l.title ? [plainText(l.title)] : [])),
    );
    expect([...new Set(titles.filter(isLeadIn))]).toEqual([
      "A well-rounded spiritual practice may combine any of the elements:",
      "Micro-awareness weaves together three core capacities:",
      "Here are themes to explore during your reflection sessions:",
      "There’s no single path. There are many doorways. Here are just a few ways to turn towards the subtle:",
      "Below are some ways you can contribute:",
      "Here is the list:",
      "Here are some supportive ways to integrate a peak experience:",
      "Let’s now explore practical methods that support our primary directions:",
      "You are already engaged in developing the evolutionary mindset. Here are ways you can further support it:",
      "List of highly vibrational spiritual virtues:",
      "Here’s how to implement it step-by-step:",
      "When practised consistently, deep reflection offers transformative benefits:",
      "Here are some practical methods:",
      "You can get inspired and develop your own conscious lifestyle by reading more about:",
      "Things that you can do:",
      "Things you can do:",
    ]);
    for (const name of [
      "Reflection:",
      "Tips:",
      "Morning and Evening:",
      "A Weekly Practice Flow:",
      "Tips for Making It a Habit:",
      "Micro-definitions of the Evolution of Consciousness:",
      "You Will Find Here:",
      "My Favourite Diet – Routine:",
      "[[think]] Visualising the Cosmic Journey of Consciousness:",
    ])
      expect(isLeadIn(name), name).toBe(false);
  });

  it("is no heading when it leads in, so the next small heading does not skip a level", () => {
    const blocks: Block[] = [
      { kind: "list", role: "plain", title: "Here are some practical methods:", items: [] },
      { kind: "h", level: 3, text: "Small" },
    ];
    expect(headingLevel(blocks, 1)).toBe(2);
    blocks[0] = { kind: "list", role: "plain", title: "Key Principles:", items: [] };
    expect(headingLevel(blocks, 1)).toBe(3);
  });
});

describe("a short name that the chapter does not explain", () => {
  it("leads to the session that does, and stands once in its chapter", () => {
    const links = nameLinks("short", "develop-formal-spiritual-practice");
    expect(links).toEqual([{ name: "DMT", href: "/ksiazki/short/activation-sessions#b3" }]);
    const chapters = (short as Book).chapters;
    const session = chapters.find((c) => c.id === "activation-sessions")!.blocks[2];
    expect(session.kind === "practice" && session.title).toBe("Dynamic Meditation Technique (DMT)");
    const text = chapters
      .find((c) => c.id === "develop-formal-spiritual-practice")!
      .blocks.flatMap(blockStrings)
      .join(" ");
    expect(text.match(/\bDMT\b/g)).toHaveLength(1);
    expect(nameLinks("full", "develop-formal-spiritual-practice")).toEqual([]);
    expect(nameLinks("short", "what-is-spirituality")).toEqual([]);
  });
});

describe("the small print, one sentence a line", () => {
  it.each(["short", "full"] as const)("keeps every sign of the %s disclaimer", (key) => {
    const back = ({ short, full }[key] as Book).back;
    expect(back.length).toBeGreaterThan(0);
    for (const b of back) {
      if (b.kind !== "p") continue;
      const parts = sentences(b.text);
      expect(parts.join(" ")).toBe(b.text);
      expect(parts.length).toBeGreaterThan(4);
      for (const s of parts) expect(s.split(" ").length).toBeLessThan(60);
    }
    const first = back[0];
    expect(first.kind === "p" && sentences(first.text)[0]).toBe("DISCLAIMER.");
  });

  it("knows a name in capitals from a sentence", () => {
    expect(isCapsName("DISCLAIMER.")).toBe(true);
    expect(isCapsName("The content provided in this book is offered for education.")).toBe(false);
    expect(isCapsName("OK")).toBe(false);
  });
});

const BOOK: Book = {
  key: "short",
  title: "T",
  edition: "E",
  ...{ about: "", date: "", imprint: [] },
  front: [p("one two three")],
  parts: [{ title: "First", intro: "intro" }, { title: "Second" }],
  chapters: [
    { id: "a", part: 1, number: 1, title: "A", blocks: [p("four five")], plate: "sun" },
    { id: "b", part: 1, number: 2, title: "B", short: "b!", blocks: [p("six — seven")] },
    { id: "c", part: 2, number: 3, title: "C", blocks: [p("eight")], plate: "gone" },
    { id: "d", part: null, number: null, title: "D", blocks: [p("nine")] },
  ],
  back: [],
};
const PLATES: Plates = { sun: { alt: "sun", blocks: [p("ten eleven")] } };

describe("readerPages", () => {
  const pages = readerPages(BOOK, PLATES);

  it("lists front matter and chapters in reading order, without empty back matter", () => {
    expect(pages.map((x) => x.id)).toEqual(["opening", "a", "b", "c", "d"]);
  });

  it("opens a part on its first chapter only", () => {
    expect(pages.map((x) => x.opensPart?.title)).toEqual([
      undefined,
      "First",
      undefined,
      "Second",
      undefined,
    ]);
  });

  it("counts words, not dashes, and the words of the picture too", () => {
    expect(pages.map((x) => x.words)).toEqual([3, 4, 2, 1, 1]);
  });

  it("leaves a chapter readable when its drawing is not described", () => {
    expect(pages[3].plate).toBeUndefined();
  });

  it("gives the full book the drawing without the slide's words", () => {
    const page = readerPages({ ...BOOK, key: "full" }, PLATES)[1];
    expect(page.plate).toEqual({ id: "sun", alt: "sun", blocks: [] });
  });
});

describe("bookShare", () => {
  const pages = readerPages(BOOK, PLATES);
  it("goes from 0 to 1 by words", () => {
    expect(bookShare(pages, "opening", 0)).toBe(0);
    expect(bookShare(pages, "a", 0.5)).toBeCloseTo(5 / 11);
    expect(bookShare(pages, "d", 1)).toBe(1);
    expect(bookShare(pages, "d", 7)).toBe(1);
  });
  it("is 0 for an address that is not in the book", () => {
    expect(bookShare(pages, "zz", 1)).toBe(0);
  });
});

describe("readsOn", () => {
  const pages = readerPages(BOOK, PLATES);
  it("moves the place to the next chapter only from the end of the one before", () => {
    const end = { id: "a", share: bookShare(pages, "a", 0.95) };
    expect(readsOn(pages, end, "b")).toBe(true);
    expect(readsOn(pages, end, "c")).toBe(false);
    expect(readsOn(pages, { id: "a", share: bookShare(pages, "a", 0.3) }, "b")).toBe(false);
    expect(readsOn(pages, null, "b")).toBe(false);
    expect(readsOn(pages, end, "opening")).toBe(false);
  });
});

describe("findInPages", () => {
  const pages = readerPages(BOOK, PLATES);
  it("finds any case and says where", () => {
    expect(findInPages(pages, " FIVE ")).toEqual([
      { id: "a", block: 1, before: "four ", hit: "five", after: "" },
    ]);
  });
  it("finds the words that stand with a picture (block 0)", () => {
    expect(findInPages(pages, "eleven").map((h) => [h.id, h.block])).toEqual([["a", 0]]);
  });
  it("does not mind accents, and shows the word as the book writes it", () => {
    const plain = findInPages(readerPages(full as Book), "Samadhi");
    expect(plain.length).toBeGreaterThan(0);
    expect(findInPages(readerPages(full as Book), "samādhi")).toEqual(plain);
    expect(plain.some((h) => /ā/.test(h.hit))).toBe(true);
  });
  it("takes paragraphs with all the words when the words stand nowhere together", () => {
    const pages = readerPages(short as Book);
    expect(findInPages(pages, "breathing").length).toBeGreaterThan(0);
    expect(findInPages(pages, "exercise breathing suffering xyz")).toEqual([]);
    const both = findInPages(pages, "consciousness suffering");
    expect(both.length).toBeGreaterThan(0);
    for (const h of both) expect(h.hit.toLowerCase()).toBe("consciousness");
  });
  it("asks for two letters and stops at the limit", () => {
    expect(findInPages(pages, "e")).toEqual([]);
    expect(findInPages(readerPages(short as Book), "suffering", 7)).toHaveLength(7);
  });
});

describe("findPlaces", () => {
  const cut = (text: string, q: string) => findPlaces(text, q).map((p) => text.slice(p.from, p.to));
  it("leads back to the letters of the original", () => {
    expect(cut("Samādhi, then samadhi", "SAMADHI")).toEqual(["Samādhi", "samadhi"]);
    expect(cut("you can’t", "can't")).toEqual(["can’t"]);
    expect(cut("the “Holy 5”", '"holy 5"')).toEqual(["“Holy 5”"]);
  });
  it("falls back to single words, in the order of the text", () => {
    expect(cut("breath by breath, an exercise", "exercise  breath")).toEqual([
      "breath",
      "breath",
      "exercise",
    ]);
  });
  it("finds nothing for one letter or nothing", () => {
    expect(findPlaces("a b", "a")).toEqual([]);
    expect(findPlaces("a b", " ")).toEqual([]);
  });
});

describe("headingLevel", () => {
  const h = (level: 2 | 3): Block => ({ kind: "h", level, text: "x" });
  it("lifts a small heading that would skip a level under the title", () => {
    const blocks = [h(3), h(2), h(3)];
    expect(blocks.map((_, i) => headingLevel(blocks, i))).toEqual([2, 2, 3]);
  });
  it("puts the entries of a long list under its title, or under the heading before it", () => {
    const list = (title?: string): Block => ({
      ...{ kind: "list", role: "plain", entries: true, items: [{ head: "a", text: "b" }] },
      ...(title ? { title } : {}),
    });
    expect(headingLevel([list("t")], 0)).toBe(3);
    expect(headingLevel([list()], 0)).toBe(2);
    expect(headingLevel([h(2), list()], 1)).toBe(3);
    expect(headingLevel([p("x")], 0)).toBe(2);
  });
});

it("knows our own PDFs, and nobody else's", () => {
  const at = "https://kamiljan.com/books/Simplified-Practical-Spirituality";
  expect(bookOfFile(`${at}.pdf`)).toBe("full");
  expect(bookOfFile(`${at}-Short.pdf`)).toBe("short");
  expect(bookOfFile("https://example.com/books/Simplified-Practical-Spirituality.pdf")).toBeNull();
});

it("never says 0 minutes", () => {
  expect(minutes(3)).toBe(1);
  expect(minutes(900)).toBe(5);
});

describe.each([
  ["short", short],
  ["full", full],
])("the real %s book", (_, data) => {
  const book = data as Book;
  const pages = readerPages(book, plates as Plates);
  const blocks = pages.flatMap((x) => x.blocks);
  const inside = (b: Block): Block[] =>
    b.kind === "practice" ? [b, ...b.blocks.flatMap(inside), ...b.links] : [b];
  const all = blocks.flatMap(inside);

  it("has unique addresses that fit an URL", () => {
    const ids = pages.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]{1,120}$/);
  });

  it("has a described drawing for every plate and a file for every picture", () => {
    const wanted = book.chapters.filter((c) => c.plate).map((c) => c.id);
    expect(pages.filter((x) => x.plate).map((x) => x.id)).toEqual(wanted);
    const missing = all.filter((b) => b.kind === "figure" && !(b.id in figures));
    expect(missing).toEqual([]);
  });

  it("links to chapters that exist in the other edition", () => {
    const other = (book.key === "short" ? full : short) as Book;
    const there = new Set(other.chapters.map((c) => c.id));
    const dead = all.filter((b) => b.kind === "link" && b.to && !there.has(b.to));
    expect(dead).toEqual([]);
  });

  it("leads from the contents and the exercises to a place there is", () => {
    const last = pages.at(-1)!;
    const places = [
      ...last.exercises!.flatMap((g) => g.items.map((e) => ({ id: g.id, hash: hashOf(e) }))),
      ...pages.slice(0, -1).flatMap((p) => p.sections?.map((s) => ({ id: p.id, ...s })) ?? []),
    ];
    expect(places.length).toBeGreaterThan(book.key === "full" ? 100 : 20);
    for (const { id, hash } of places) {
      const [, block, item] = /^b(\d+)(?:-(\d+))?$/.exec(hash)!;
      const b = pages.find((p) => p.id === id)?.blocks[Number(block) - 1];
      expect(b, `${id}#${hash}`).toBeDefined();
      if (item) expect(b?.kind === "list" && b.entries && b.items[Number(item) - 1]).toBeTruthy();
    }
    // what there is to do stands before the small print
    expect(last.sections?.map((s) => s.title)).toEqual([
      "Exercises",
      "Disclaimer",
      "Picture credits",
      "About this edition",
    ]);
  });

  it("has an imprint with year, edition, rights and pictures, and no promise about the price", () => {
    const text = pages.at(-1)!.edition!.map(plainText).join("\n");
    expect(text).toMatch(/First book edition, December 2026/);
    expect(text).toMatch(/© 2026 Kamil Jan/);
    expect(text).toMatch(/Picture credits/);
    expect(text).not.toMatch(/always|forever|price/i);
    // the other edition opens for reading, not as a file
    const other = book.key === "short" ? "full" : "short";
    expect(pages.at(-1)!.edition!.join("\n")).toContain(`](/ksiazki/${other})`);
  });

  it("has a summary for a search engine on every page", () => {
    for (const page of pages) {
      const s = pageSummary(page);
      expect(s.length).toBeGreaterThan(20);
      expect(s.length).toBeLessThanOrEqual(161);
    }
  });

  it("loses no word between the model and the pages", () => {
    const words = (b: Block[]) => b.flatMap(blockStrings).map(plainText).join(" ");
    const model = [...book.front, ...book.chapters.flatMap((c) => c.blocks), ...book.back];
    expect(words(blocks)).toBe(words(model));
  });
});
