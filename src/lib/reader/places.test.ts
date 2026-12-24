import { describe, expect, it } from "vitest";
import full from "../../data/books/full.json";
import plates from "../../data/books/plates.json";
import short from "../../data/books/short.json";
import type { Block, Book } from "../books/model";
import { readerPages, type Plates } from "./pages";
import { exerciseGroups, sectionsOf } from "./places";

const h = (text: string, level: 2 | 3 = 2): Block => ({ kind: "h", level, text });
const asks = (title?: string): Block => ({
  ...{ kind: "list", role: "questions", items: [{ text: "Why?" }] },
  ...(title ? { title } : {}),
});
const groups = (blocks: Block[]) =>
  exerciseGroups([{ id: "a", kind: "chapter", title: "A", blocks }])[0]?.items;

describe("exerciseGroups", () => {
  it("puts the topic first where a chapter has the same label more than once", () => {
    expect(
      groups([h("Craving", 3), h("x", 3), asks("[[think]] Reflection:"), h("Change:"), asks()]),
    ).toEqual([
      { title: "Reflection", hash: "b3" },
      { title: "Change", hash: "b5" },
    ]);
    const text: Block = { kind: "p", text: "t" };
    expect(
      groups([h("Craving"), text, asks("Reflection:"), h("Change"), text, asks("Reflection:")]),
    ).toEqual([
      { title: "Craving", note: "Reflection", hash: "b3" },
      { title: "Change", note: "Reflection", hash: "b6" },
    ]);
  });
  it("gives every entry of a long list its own address, and leaves out what has no name", () => {
    const list: Block = {
      ...{ kind: "list", role: "plain", entries: true },
      items: [
        { head: "One.", text: "x" },
        { head: "Two", text: "y" },
      ],
    };
    expect(groups([list, asks()])).toEqual([
      { title: "One.", hash: "b1-1" },
      { title: "Two", hash: "b1-2" },
    ]);
  });
});

it("sectionsOf takes headings of the second level, and the first list of a book", () => {
  expect(sectionsOf([asks("Here:"), h("A:"), h("B", 3)], true)).toEqual([
    { title: "Here", hash: "b1" },
    { title: "A", hash: "b2" },
  ]);
  expect(sectionsOf([asks("Here:")])).toEqual([]);
});

describe.each([short, full])("the real book", (data) => {
  const book = data as Book;
  const pages = readerPages(book, plates as Plates);
  const last = pages.at(-1)!;

  it("lists exercises and sections that lead to a block there is", () => {
    const places = [
      ...last.exercises!.flatMap((g) => g.items.map((e) => ({ id: g.id, ...e }))),
      ...pages
        .filter((p) => p !== last)
        .flatMap((p) => p.sections?.map((s) => ({ ...s, id: p.id })) ?? []),
    ];
    expect(places.length).toBeGreaterThan(book.key === "full" ? 100 : 20);
    for (const { id, hash, title } of places) {
      const [, block, item] = /^b(\d+)(?:-(\d+))?$/.exec(hash)!;
      const b = pages.find((p) => p.id === id)?.blocks[Number(block) - 1];
      expect(b, `${id}#${hash}`).toBeDefined();
      if (item) expect(b?.kind === "list" && b.items[Number(item) - 1]?.head).toBeTruthy();
      expect(title).not.toMatch(/\[\[|:$|^$/);
    }
  });

  it("names every place of the last page", () => {
    expect(last.sections?.map((s) => s.title)).toEqual([
      "Disclaimer",
      "Exercises",
      ...(last.sources ? ["Picture credits"] : []),
      "About this edition",
    ]);
  });
});
