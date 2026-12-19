import { describe, expect, it } from "vitest";
import { swipeIndex } from "./swipeRow";

describe("swipeIndex", () => {
  const row = (scrollLeft: number) => ({ scrollLeft, scrollWidth: 1000, clientWidth: 400 });
  it("first card at the start, last card at the end", () => {
    expect(swipeIndex(row(0), 3)).toBe(0);
    expect(swipeIndex(row(600), 3)).toBe(2);
  });
  it("the middle card half way, rounding to the nearest", () => {
    expect(swipeIndex(row(300), 3)).toBe(1);
    expect(swipeIndex(row(140), 3)).toBe(0);
    expect(swipeIndex(row(160), 3)).toBe(1);
  });
  it("overscroll and a row that does not scroll stay in range", () => {
    expect(swipeIndex(row(-50), 3)).toBe(0);
    expect(swipeIndex(row(900), 3)).toBe(2);
    expect(swipeIndex({ scrollLeft: 0, scrollWidth: 400, clientWidth: 400 }, 3)).toBe(0);
  });
  it("one card or none: index 0", () => {
    expect(swipeIndex(row(300), 1)).toBe(0);
    expect(swipeIndex(row(300), 0)).toBe(0);
  });
});
