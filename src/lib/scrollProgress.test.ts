import { describe, expect, it } from "vitest";
import { pathProgress } from "./scrollProgress";

describe("pathProgress", () => {
  it("is 0 while the block is below the reading line", () => {
    expect(pathProgress(900, 2000, 1000)).toBe(0);
    expect(pathProgress(600, 2000, 1000)).toBe(0);
  });
  it("grows with the share of the block above the reading line", () => {
    expect(pathProgress(-400, 2000, 1000)).toBeCloseTo(0.5);
  });
  it("is 1 once the block's end has passed the line, and for an empty block", () => {
    expect(pathProgress(-1500, 2000, 1000)).toBe(1);
    expect(pathProgress(0, 0, 1000)).toBe(1);
  });
});
