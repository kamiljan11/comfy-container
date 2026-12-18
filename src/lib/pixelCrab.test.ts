import { describe, expect, it } from "vitest";
import { CRAB_ROWS, crabEyes, crabPixels } from "./pixelCrab";

describe("crabPixels", () => {
  it("turns each block character into its quadrants", () => {
    expect(crabPixels(["█"]).pixels).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ]);
    expect(crabPixels(["▐"]).pixels).toEqual([
      { x: 1, y: 0 },
      { x: 1, y: 1 },
    ]);
    expect(crabPixels(["▘"]).pixels).toEqual([{ x: 0, y: 0 }]);
  });
  it("sizes the grid by the longest row; unknown characters stay empty", () => {
    const g = crabPixels(["a█", "▝"]);
    expect(g.width).toBe(4);
    expect(g.height).toBe(4);
    expect(g.pixels).toContainEqual({ x: 3, y: 1 });
    expect(g.pixels).toContainEqual({ x: 1, y: 2 });
  });
  it("the crab: 18 x 6 pixels, legs on the bottom row", () => {
    const g = crabPixels(CRAB_ROWS);
    expect(g.width).toBe(18);
    expect(g.height).toBe(6);
    expect(g.pixels.filter((p) => p.y === 4).length).toBe(4);
  });
});

describe("crabEyes", () => {
  it("the two holes the ▛ and ▜ leave in the top row", () => {
    const eyes = crabEyes(CRAB_ROWS);
    expect(eyes).toHaveLength(2);
    const body = crabPixels(CRAB_ROWS).pixels;
    for (const e of eyes) expect(body).not.toContainEqual(e);
    expect(eyes.every((e) => e.y === 1)).toBe(true);
  });
  it("no rows, no eyes", () => {
    expect(crabEyes([])).toEqual([]);
  });
});
