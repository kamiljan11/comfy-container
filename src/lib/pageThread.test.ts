import { describe, expect, it } from "vitest";
import { lengthAtY, SWING_MARGIN, threadPathD, threadPoints, type Point } from "./pageThread";

const layout = {
  left: 10,
  right: 300,
  height: 1000,
  sections: [
    { top: 0, bottom: 400, headingY: 100 },
    { top: 400, bottom: 700, headingY: 500 },
    { top: 700, bottom: 1000, headingY: 800 },
  ],
};

describe("threadPoints", () => {
  it("ties a knot at each heading, lanes alternating left and right", () => {
    const { knots } = threadPoints(layout);
    expect(knots).toEqual([
      { x: 10, y: 100 },
      { x: 300, y: 500 },
      { x: 10, y: 800 },
    ]);
  });

  it("swings to the other lane only inside the gap between two sections", () => {
    const { points } = threadPoints(layout);
    expect(points).toEqual([
      { x: 10, y: 0 },
      { x: 10, y: 100 },
      { x: 10, y: 400 - SWING_MARGIN },
      { x: 300, y: 400 + SWING_MARGIN },
      { x: 300, y: 500 },
      { x: 300, y: 700 - SWING_MARGIN },
      { x: 10, y: 700 + SWING_MARGIN },
      { x: 10, y: 800 },
      { x: 10, y: 1000 },
    ]);
  });

  it("never goes back up, even when a heading sits inside the swing margin", () => {
    const { points } = threadPoints({
      ...layout,
      sections: [
        { top: 0, bottom: 100, headingY: 90 },
        { top: 100, bottom: 200, headingY: 110 },
      ],
    });
    for (let i = 1; i < points.length; i++)
      expect(points[i].y).toBeGreaterThanOrEqual(points[i - 1].y);
    expect(points[2]).toEqual({ x: 10, y: 90 });
    expect(points[3]).toEqual({ x: 300, y: 110 });
  });

  it("with no sections is a straight line down the left lane", () => {
    const { points, knots } = threadPoints({ ...layout, sections: [] });
    expect(knots).toEqual([]);
    expect(points).toEqual([
      { x: 10, y: 0 },
      { x: 10, y: 1000 },
    ]);
  });

  it("ends in the lane of the last section", () => {
    const { points } = threadPoints({ ...layout, sections: layout.sections.slice(0, 2) });
    expect(points.at(-1)).toEqual({ x: 300, y: 1000 });
  });
});

describe("threadPathD", () => {
  it("draws straight down a lane and an S-curve between lanes", () => {
    const d = threadPathD([
      { x: 10, y: 0 },
      { x: 10, y: 100 },
      { x: 300, y: 200 },
    ]);
    expect(d).toBe("M10 0 L10 100 C10 150 300 150 300 200");
  });

  it("rounds to a tenth of a pixel and is empty with no points", () => {
    expect(threadPathD([{ x: 1.234, y: 5.678 }])).toBe("M1.2 5.7");
    expect(threadPathD([])).toBe("");
  });
});

describe("lengthAtY", () => {
  // a straight line with the slope 2: at length l it is at height l / 2
  const pointAt = (len: number): Point => ({ x: 0, y: len / 2 });

  it("finds the length where the path reaches a height", () => {
    expect(lengthAtY(pointAt, 1000, 100)).toBeCloseTo(200, 3);
    expect(lengthAtY(pointAt, 1000, 499)).toBeCloseTo(998, 3);
  });

  it("stays within the path at both ends", () => {
    expect(lengthAtY(pointAt, 1000, -50)).toBeCloseTo(0, 3);
    expect(lengthAtY(pointAt, 1000, 9999)).toBe(1000);
  });
});
