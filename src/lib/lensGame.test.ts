import { describe, expect, it } from "vitest";
import { BUGS, bugAt, catchBug, liveSpots, scoreLine } from "./lensGame";

describe("BUGS", () => {
  it("are five, inside the area and not on top of each other", () => {
    expect(BUGS).toHaveLength(5);
    for (const b of BUGS) {
      expect(b.x).toBeGreaterThan(0.05);
      expect(b.x).toBeLessThan(0.95);
      expect(b.y).toBeGreaterThan(0.05);
      expect(b.y).toBeLessThan(0.95);
    }
    for (let i = 0; i < BUGS.length; i++)
      for (let j = i + 1; j < BUGS.length; j++)
        expect(Math.hypot(BUGS[i].x - BUGS[j].x, BUGS[i].y - BUGS[j].y)).toBeGreaterThan(0.2);
  });
});

describe("bugAt", () => {
  const bugs = [
    { x: 0.1, y: 0.1 },
    { x: 0.5, y: 0.5 },
  ];
  it("finds the bug under the click within the radius", () => {
    expect(bugAt(bugs, new Set(), 105, 52, 1000, 500, 20)).toBe(0);
    expect(bugAt(bugs, new Set(), 500, 250, 1000, 500, 20)).toBe(1);
    expect(bugAt(bugs, new Set(), 100, 70, 1000, 500, 20)).toBe(0);
  });
  it("misses outside the radius and skips bugs already caught", () => {
    expect(bugAt(bugs, new Set(), 100, 71, 1000, 500, 20)).toBe(-1);
    expect(bugAt(bugs, new Set([1]), 500, 250, 1000, 500, 20)).toBe(-1);
  });
  it("picks the nearest of two in reach", () => {
    const close = [
      { x: 0.5, y: 0.5 },
      { x: 0.52, y: 0.5 },
    ];
    expect(bugAt(close, new Set(), 518, 250, 1000, 500, 30)).toBe(1);
  });
});

describe("scoreLine", () => {
  const text = { start: "find {total}", count: "{n} of {total}", win: "all!" };
  it("invites, counts, then wins", () => {
    // every line has its placeholders filled, the invitation too
    expect(scoreLine(0, 5, text)).toBe("find 5");
    expect(scoreLine(2, 5, text)).toBe("2 of 5");
    expect(scoreLine(5, 5, text)).toBe("all!");
  });
});

describe("liveSpots", () => {
  it("turns boxes on screen into fractions of the area", () => {
    const area = { left: 100, top: 50, width: 400, height: 200 };
    expect(liveSpots([{ left: 190, top: 90, width: 20, height: 20 }], area)).toEqual([
      { x: 0.25, y: 0.25 },
    ]);
  });
  it("an empty area gives 0, not NaN", () => {
    expect(
      liveSpots([{ left: 1, top: 1, width: 2, height: 2 }], {
        left: 0,
        top: 0,
        width: 0,
        height: 0,
      }),
    ).toEqual([{ x: 0, y: 0 }]);
  });
});

describe("catchBug", () => {
  it("adds a new catch", () => {
    expect([...catchBug(new Set([1]), 3, 5)].sort()).toEqual([1, 3]);
  });
  it("keeps the same set for a repeat, a non-bug or NaN", () => {
    const s = new Set([2]);
    expect(catchBug(s, 2, 5)).toBe(s);
    expect(catchBug(s, 7, 5)).toBe(s);
    expect(catchBug(s, -1, 5)).toBe(s);
    expect(catchBug(s, Number.NaN, 5)).toBe(s);
  });
});
