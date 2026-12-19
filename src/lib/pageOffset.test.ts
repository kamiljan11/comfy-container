import { describe, expect, it } from "vitest";
import { pageOffset, type OffsetNode } from "./pageOffset";

describe("pageOffset", () => {
  it("sums offsets up the offset parents", () => {
    const root: OffsetNode = { offsetLeft: 0, offsetTop: 100, offsetParent: null };
    const mid = { offsetLeft: 20, offsetTop: 300, offsetParent: root as unknown as Element };
    const el = { offsetLeft: 5, offsetTop: 40, offsetParent: mid as unknown as Element };
    expect(pageOffset(el)).toEqual({ left: 25, top: 440 });
  });
  it("an element without an offset parent is its own offset", () => {
    expect(pageOffset({ offsetLeft: 7, offsetTop: 9, offsetParent: null })).toEqual({
      left: 7,
      top: 9,
    });
  });
});
