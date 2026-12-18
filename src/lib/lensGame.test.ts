import { describe, expect, it } from "vitest";
import { BUGS, bugAt, scoreLine } from "./lensGame";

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
