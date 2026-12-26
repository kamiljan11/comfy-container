import { afterEach, describe, expect, it, vi } from "vitest";
import { holdsWords, isFree, meets } from "./freeSpot";

const box = (left: number, top: number, width: number, height: number) => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});
const SPOT = box(100, 100, 60, 30);

describe("meets", () => {
  it("counts an overlap, not a shared edge or a gap", () => {
    expect(meets(SPOT, box(150, 120, 50, 50))).toBe(true);
    expect(meets(SPOT, box(160, 100, 50, 30))).toBe(false);
    expect(meets(SPOT, box(100, 200, 50, 30))).toBe(false);
  });
});

type Fake = { tag: string; at: ReturnType<typeof box>; words?: ReturnType<typeof box> };

/** A page of elements given by their boxes; `words` is where the text of an element stands. */
function page(...items: Fake[]) {
  const els = items.map((f) => ({
    f,
    matches: (list: string) => list.split(", ").includes(f.tag),
    closest: () => ({}),
    childNodes: f.words ? [{ nodeType: 3, textContent: "words", words: f.words }] : [],
  }));
  vi.stubGlobal("Node", { TEXT_NODE: 3 });
  vi.stubGlobal("document", {
    elementsFromPoint: (x: number, y: number) =>
      els.filter(({ f }) => meets(f.at, box(x, y, 0.1, 0.1))),
    createRange: () => {
      let rects: unknown[] = [];
      return {
        selectNodeContents: (node: { words: unknown }) => {
          rects = [node.words];
        },
        getClientRects: () => rects,
      };
    },
  });
  return els as unknown as Element[];
}
const nobody = { contains: () => false } as unknown as Element;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("isFree", () => {
  it("is free over an empty section, also one whose words stand elsewhere", () => {
    page({ tag: "section", at: box(0, 0, 400, 800), words: box(20, 300, 300, 40) });
    expect(isFree(SPOT, nobody)).toBe(true);
  });

  it("is taken by words, and by a picture or a control of any size", () => {
    page({ tag: "p", at: box(0, 0, 400, 800), words: box(20, 110, 300, 20) });
    expect(isFree(SPOT, nobody)).toBe(false);
    page({ tag: "img", at: box(140, 105, 200, 200) });
    expect(isFree(SPOT, nobody)).toBe(false);
    page({ tag: "a", at: box(110, 110, 14, 14) });
    expect(isFree(SPOT, nobody)).toBe(false);
  });

  it("does not count what belongs to the hint itself", () => {
    const [button] = page({ tag: "button", at: SPOT });
    expect(isFree(SPOT, { contains: (el: unknown) => el === button } as unknown as Element)).toBe(
      true,
    );
  });
});

describe("holdsWords", () => {
  it("does not count a picture or the empty edge of a tile, but counts its label", () => {
    page({ tag: "img", at: box(0, 0, 400, 800) });
    expect(holdsWords(SPOT, nobody)).toBe(false);
    page({ tag: "a", at: box(0, 90, 400, 80), words: box(10, 110, 60, 20) });
    expect(holdsWords(SPOT, nobody)).toBe(false);
    page({ tag: "a", at: box(0, 90, 400, 80), words: box(10, 110, 300, 20) });
    expect(holdsWords(SPOT, nobody)).toBe(true);
  });
});
