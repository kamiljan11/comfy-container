import { afterEach, describe, expect, it, vi } from "vitest";
import { blockElement, paragraphAt } from "./paragraph";

afterEach(() => vi.unstubAllGlobals());

/** A chapter from `top` to `bottom` of the window, with paragraphs that begin at `blocks`. */
const chapter = (id: string | undefined, top: number, bottom: number, blocks: number[]) => ({
  dataset: { chapter: id },
  getBoundingClientRect: () => ({ top, bottom }),
  querySelectorAll: () => blocks.map((y) => ({ getBoundingClientRect: () => ({ top: y }) })),
});
const root = (...chapters: ReturnType<typeof chapter>[]) =>
  ({ querySelectorAll: () => chapters }) as unknown as HTMLElement;

describe("the paragraph at a height of the window", () => {
  const book = root(chapter("a", -900, 100, [-800, -300]), chapter("b", 100, 900, [200, 400, 700]));

  it("is the last one that began above it", () => {
    expect(paragraphAt(book, 96)).toEqual({ chapter: "a", block: 2 });
    expect(paragraphAt(book, 400)).toEqual({ chapter: "b", block: 2 });
    expect(paragraphAt(book, 699)).toEqual({ chapter: "b", block: 2 });
  });
  it("is the first one while the title of the chapter stands there", () => {
    expect(paragraphAt(book, 150)).toEqual({ chapter: "b", block: 1 });
  });
  it("is the last one of the book below its end", () => {
    expect(paragraphAt(book, 2000)).toEqual({ chapter: "b", block: 3 });
  });
  it("is none without a chapter, its name or its text", () => {
    expect(paragraphAt(root(), 96)).toBeNull();
    expect(paragraphAt(root(chapter(undefined, 0, 900, [10])), 96)).toBeNull();
    expect(paragraphAt(root(chapter("a", 0, 900, [])), 96)).toBeNull();
  });
});

it("a paragraph is looked for in its own chapter, by its number", () => {
  vi.stubGlobal("CSS", { escape: (s: string) => s });
  const querySelector = vi.fn(() => null);
  const page = { querySelector } as unknown as HTMLElement;
  expect(blockElement(page, { chapter: "what-is-spirituality", block: 4 })).toBeNull();
  expect(querySelector).toHaveBeenCalledWith(
    '[data-chapter="what-is-spirituality"] .rd-body > .rd-b:nth-child(4)',
  );
});
