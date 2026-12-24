import { describe, expect, it } from "vitest";
import {
  chapterPage,
  partPage,
  blocks as render,
  sourcesPage,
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

const sign = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
const signs = Object.fromEntries(Object.keys(MARKS).map((m) => [m, sign])) as Context["signs"];
const drawing = { src: "x.svg", alt: "" };
const ctx = (book: Book): Context => ({ book: book.key, signs, figure: () => "x.jpg" });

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
  expect(readerPages(short as Book).at(-1)?.sources).toBeUndefined();
});

it("escapes what XML would take for a tag", () => {
  const b: Block = { kind: "p", text: 'a < b & "c"' };
  expect(render([b], ctx(short as Book))).toBe('<p class="p">a &lt; b &amp; &quot;c&quot;</p>');
});
