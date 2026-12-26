import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mapText, paint, rangeOf } from "./textRanges";

/** The few things of a page these functions ask for: pieces of text in order, and a range that remembers. */
const node = (nodeValue: string | null) => ({ nodeValue, length: nodeValue?.length ?? 0 });
type Piece = ReturnType<typeof node>;
const page = (...pieces: Piece[]) => pieces as unknown as Element;

beforeEach(() => {
  vi.stubGlobal("NodeFilter", { SHOW_TEXT: 4 });
  vi.stubGlobal("document", {
    createTreeWalker: (all: Piece[]) => {
      let i = 0;
      return { nextNode: () => all[i++] ?? null };
    },
    createRange: () => ({
      setStart(at: Piece, offset: number) {
        Object.assign(this, { start: [at.nodeValue, offset] });
      },
      setEnd(at: Piece, offset: number) {
        Object.assign(this, { end: [at.nodeValue, offset] });
      },
    }),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("a place in the text of a chapter", () => {
  const map = () => mapText(page(node("Breathe "), node("in"), node(null), node(" slowly.")));

  it("the pieces make one text", () => {
    expect(map().text).toBe("Breathe in slowly.");
    expect(map().nodes.map((n) => n.start)).toEqual([0, 8, 10, 10]);
    expect(mapText(page())).toEqual({ text: "", nodes: [] });
  });
  it("becomes a range over several pieces", () => {
    expect(rangeOf(map(), 3, 13)).toMatchObject({ start: ["Breathe ", 3], end: [" slowly.", 3] });
  });
  it("ends in the piece it closes and begins in the one it opens", () => {
    expect(rangeOf(map(), 8, 10)).toMatchObject({ start: ["in", 0], end: ["in", 2] });
  });
  it("never goes past the end of the text", () => {
    expect(rangeOf(map(), 11, 99)).toMatchObject({ start: [" slowly.", 1], end: [" slowly.", 8] });
  });
  it("is none for nothing", () => {
    expect(rangeOf(map(), 4, 4)).toBeNull();
    expect(rangeOf(map(), 6, 2)).toBeNull();
    expect(rangeOf(mapText(page()), 0, 3)).toBeNull();
  });
});

describe("painting", () => {
  const range = {} as Range;
  it("sets the ranges, and takes the name away when there are none", () => {
    const highlights = new Map<string, unknown>();
    class Highlight {
      ranges: Range[];
      constructor(...ranges: Range[]) {
        this.ranges = ranges;
      }
    }
    vi.stubGlobal("Highlight", Highlight);
    vi.stubGlobal("CSS", { highlights });
    paint("rd-gold", [range]);
    expect(highlights.get("rd-gold")).toEqual({ ranges: [range] });
    paint("rd-gold", []);
    expect(highlights.size).toBe(0);
  });
  it("does nothing in a browser that cannot", () => {
    vi.stubGlobal("CSS", {});
    expect(() => paint("rd-gold", [range])).not.toThrow();
  });
});
