import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  chapterPage,
  exercisesPage,
  frontPage,
  backPage,
  partPage,
  blocks as render,
  sections,
  sourcesPage,
  titlePage,
  type Context,
} from "../../../scripts/books/epub/render";
import full from "../../data/books/full.json";
import plates from "../../data/books/plates.json";
import short from "../../data/books/short.json";
import {
  blockStrings,
  MARKS,
  pictureSources,
  plainText,
  type Block,
  type Book,
} from "../books/model";
import { readerPages, type Plates } from "./pages";

const signs = Object.fromEntries(
  Object.keys(MARKS).map((m) => [m, `sign-${m}.png`]),
) as Context["signs"];
const drawing = { src: "x.png", alt: "" };
const ctx = (book: Book): Context => ({ book: book.key, signs, figure: () => ({ src: "x.jpg" }) });

/** Words of a page as a reader sees them: tags away, characters back. Our own line under a picture of
 *  somebody else is not the author's and has its own test. */
const words = (xhtml: string) =>
  xhtml
    .replace(/<span class="credit">[^<]*<\/span>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, "");
const model = (blocks: Block[]) =>
  blocks.flatMap(blockStrings).map(plainText).join("").replace(/\s+/g, "");

describe.each([
  ["short", short],
  ["full", full],
])("EPUB of the %s book", (_, data) => {
  const book = data as Book;
  it("has every word of the model in its order", () => {
    for (const page of readerPages(book, plates as Plates)) {
      expect(words(render(page.blocks, ctx(book))), page.id).toBe(model(page.blocks));
    }
  });
  it("sets the words of the slides as text", () => {
    const page = readerPages(book, plates as Plates).find((p) => p.plate?.id === "levels");
    const xhtml = words(chapterPage(page!, page!.title, ctx(book)));
    expect(xhtml.includes("FocusonSafety")).toBe(book.key === "short");
  });
});

const pageOf = (book: unknown, id: string) => {
  const found = readerPages(book as Book, plates as Plates).find((p) => p.id === id);
  if (!found) throw new Error(`no page ${id}`);
  return found;
};
const chapter = (book: unknown, id: string) =>
  chapterPage(pageOf(book, id), "Title", ctx(book as Book), drawing);
const css = readFileSync(new URL("../../../scripts/books/epub/style.css", import.meta.url), "utf8");
/** The declarations of every rule whose selector is `selector`, alone or in a list. */
const rules = (selector: string) =>
  [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^}]*)\}/g)]
    .filter((m) => m[1].split(",").some((s) => s.trim() === selector))
    .map((m) => m[2])
    .join("");

describe("pages that hold together at large letters", () => {
  it("keeps the chapter line, the title and the drawing in one piece", () => {
    const xhtml = chapter(short, "what-is-the-essence-of-suffering");
    expect(xhtml).toMatch(
      /<div class="opening">\s*<p class="number">Chapter 1<\/p>\s*<h1>[^<]+<\/h1>\s*<div class="plate"><img [^>]+\/><\/div>\s*<\/div>/,
    );
    expect(rules(".opening")).toContain("break-inside: avoid");
    expect(rules(".number")).toContain("break-after: avoid");
  });
  it("leaves room under a picture for its caption", () => {
    for (const picture of [".plate img", "figure img", ".bare img"]) {
      const height = /max-height: (\d+)vh/.exec(rules(picture));
      expect(Number(height?.[1]), picture).toBeLessThanOrEqual(65);
    }
    expect(rules("figure")).toContain("break-inside: avoid");
    expect(rules("figcaption")).toContain("break-before: avoid");
  });
  it("limits a tall picture also for a reader that does not know vh", () => {
    const tall = { ...ctx(full as Book), figure: () => ({ src: "x.jpg", tall: true }) };
    const picture: Block = { kind: "figure", id: "x", alt: "A tall one", caption: "Its name" };
    expect(render([picture], tall)).toContain('<img class="tall" src="x.jpg" alt="A tall one"/>');
    expect(rules("img.tall")).toMatch(/max-width: 80%/);
    expect(rules(".cover img")).toMatch(/max-width: 80%/);
  });
  it("does not cut a heading at the end of a page", () => {
    for (const h of ["h1", "h2", "h3"]) {
      expect(rules(h)).toContain("break-inside: avoid");
      expect(rules(h)).toContain("break-after: avoid");
    }
  });
});

it("goes on counting the steps after a paragraph", () => {
  const xhtml = chapter(full, "practice-micro-awareness");
  expect(xhtml).toMatch(/<ol start="8"><li><strong>Interconnectedness\.<\/strong>/);
  expect(xhtml.match(/<ol/g)).toHaveLength(2);
});

it("names the engraving of part two first and the permission after it", () => {
  const xhtml = partPage(pageOf(full, "the-practical-spiritual-path"), ctx(full as Book), drawing);
  expect(xhtml).toMatch(
    /<figure><img [^>]+\/><figcaption>“Spiritual Pilgrim”[^<]+<span class="credit">Used with permission\.<\/span><\/figcaption><\/figure>/,
  );
  expect(xhtml).toContain("L’atmosphère: météorologie populaire");
});

it("gives each entry of the long catalogue a heading, and the contents a way to it", () => {
  const page = pageOf(full, "cultivate-spiritual-sensitivity");
  const xhtml = render(page.blocks, ctx(full as Book));
  const list = page.blocks.flatMap((b) => (b.kind === "list" && b.entries ? b.items : []));
  expect(list).toHaveLength(64);
  const found = sections(full as Book, page);
  expect(found.filter((s) => s.entry).map((s) => s.title)).toEqual(list.map((i) => i.head));
  for (const s of found) expect(xhtml).toMatch(new RegExp(`<h2[^>]* id="${s.id}"[^>]*>`));
});

describe("what a screen reader says", () => {
  it("is not the same sign before every question", () => {
    for (const [book, id] of [
      [short, "what-is-the-essence-of-suffering"],
      [full, "practice-deep-reflection"],
    ] as const) {
      const lists = chapter(book, id).match(/<section class="questions"[^>]*>[\s\S]*?<\/section>/g);
      expect(lists?.length).toBeGreaterThan(0);
      for (const l of lists ?? []) {
        expect(l).toContain('<img class="sign" src="sign-think.png" alt="" ');
        expect(l).not.toMatch(/alt="[^"]/);
      }
    }
  });
  it("does not hear a sign that only decorates a name", () => {
    const names = ["One", "[[think]] Two", "Three"].map((text) => ({ text }));
    const list = render([{ kind: "list", role: "words", items: names }], ctx(full as Book));
    expect(list).toMatch(/<img class="sign" src="sign-think\.png" alt=""[^>]*\/> Two/);
  });
  it("still names the sign where the author explains it", () => {
    expect(frontPage("Opening pages", pageOf(full, "opening"), ctx(full as Book))).toMatch(
      /When you see <img class="sign" src="sign-think\.png" alt="Think"/,
    );
  });
  it("hears the words of a drawing as text, not as a second set of headings", () => {
    const words = /<div class="plate-words">([\s\S]*?)<\/div>/.exec(
      chapter(short, "develop-formal-spiritual-practice"),
    )?.[1];
    expect(words).toContain("HOLISTIC FRAMEWORK");
    expect(words).not.toMatch(/<h[1-6]/);
  });
  it("hears where the name of an item ends", () => {
    expect(chapter(short, "what-are-the-levels-depth-of-the-consciousness")).toContain(
      "<strong>Survival</strong><br/>Focus on Safety",
    );
  });
  it("finds a first heading on the opening pages and the disclaimer", () => {
    for (const book of [short, full]) {
      const front = frontPage("Opening pages", pageOf(book, "opening"), ctx(book as Book));
      expect(front.match(/<h1/g)).toHaveLength(1);
      const last = pageOf(book, "after");
      const back = backPage(last, ctx(book as Book));
      expect(back).toMatch(/^<h1>DISCLAIMER\.<\/h1>\s*<p/);
      expect(words(back)).toBe(model(last.blocks));
    }
  });
});

it("shows the permission under a picture and lists where the pictures come from", () => {
  const book = full as Book;
  const pages = readerPages(book, plates as Plates);
  const all = pages.map((p) => render(p.blocks, ctx(book)) + partPage(p, ctx(book), drawing));
  const permitted = pages.flatMap((p) =>
    [...p.blocks, p.opensPart ?? {}].filter((b) => "credit" in b && b.credit),
  );
  expect(permitted.length).toBeGreaterThan(0);
  expect(all.join("").match(/<span class="credit">/g)).toHaveLength(permitted.length);
  const lines = pictureSources(book);
  expect(pages.at(-1)?.sources).toEqual(lines);
  expect(sourcesPage("Picture credits", lines, ctx(book)).match(/<li>/g)).toHaveLength(
    lines.length,
  );
  // the short book has pictures of others as well, and names them on the same page
  expect(readerPages(short as Book).at(-1)?.sources).toHaveLength(4);
});

describe("what stands around the text", () => {
  it("lists the exercises with links that arrive", () => {
    for (const book of [short, full] as Book[]) {
      const pages = readerPages(book, plates as Plates);
      const xhtml = exercisesPage("Exercises", book, (id) => id);
      const links = [...xhtml.matchAll(/href="([^#"]+)#([^"]+)"/g)];
      expect(links.length).toBeGreaterThan(15);
      // each page once: rendered anew for every link this took over 5 s on a slow machine
      const drawn = new Map(pages.map((p) => [p.id, render(p.blocks, ctx(book))]));
      for (const [, id, place] of links)
        expect(drawn.get(id ?? ""), `${id}#${place}`).toContain(` id="${place}"`);
    }
  });
  it("leads from the contents to every second heading, also a single one", () => {
    const one = sections(full as Book, pageOf(full, "always-try-your-very-best"));
    expect(one.map((s) => s.title)).toEqual(["25 Spiritual Virtues"]);
    const front = pageOf(full, "opening");
    const xhtml = frontPage("Opening pages", front, ctx(full as Book));
    const places = sections(full as Book, front);
    expect(places).toHaveLength(4);
    for (const s of places) expect(xhtml).toContain(` id="${s.id}"`);
  });
  it("prints the imprint of the model", () => {
    const book = full as Book;
    const title = titlePage(book, "Kamil Jan", ctx(book));
    expect(words(title)).toContain(book.imprint.map(plainText).join("").replace(/\s+/g, ""));
  });
  it("frames a warning as a note, on the page of the advice", () => {
    const xhtml = chapter(full, "develop-conscious-healthy-lifestyle");
    expect(xhtml.match(/<section class="idea warning( long)?" role="note"/g)).toHaveLength(3);
    expect(rules("section.warning")).toContain("break-inside: avoid");
    expect(rules("section.warning")).toMatch(/border: \d+px/);
    expect(chapter(short, "what-is-consciousness")).toContain('<section class="idea"><h2');
  });
  it("makes the addresses of the author links", () => {
    const xhtml = chapter(short, "fair-exchange-model");
    expect(xhtml).toContain('<a href="mailto:hello@kamiljan.com">hello@kamiljan.com</a>');
    expect(xhtml).toContain('<a href="https://kamiljan.com/#beyond">kamiljan.com/#beyond</a>');
  });
});

it("escapes what XML would take for a tag", () => {
  const b: Block = { kind: "p", text: 'a < b & "c"' };
  expect(render([b], ctx(short as Book))).toBe('<p class="p">a &lt; b &amp; &quot;c&quot;</p>');
});
