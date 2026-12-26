import { describe, expect, it } from "vitest";
import { AIR, leafAt, paginate, type Unit } from "./leaf";

/** `n` lines of 30 px with 10 px between them. */
const lines = (n: number, from = 0): Unit[] =>
  Array.from({ length: n }, (_, i) => ({ top: from + i * 40, bottom: from + i * 40 + 30 }));

const whole = (units: Unit[], leaves: { from: number; to: number }[]) =>
  units.every((u) => leaves.some((l) => u.top >= l.from - 1 && u.bottom <= l.to + 1));

describe("pages of a chapter", () => {
  it("divide no line, lose none and show none twice, whatever the height of the screen", () => {
    const units = lines(97);
    for (let height = 200; height < 900; height += 13) {
      const leaves = paginate(units, 97 * 40, height);
      expect(whole(units, leaves), String(height)).toBe(true);
      for (const u of units)
        expect(leaves.filter((l) => u.top >= l.from - 1 && u.bottom <= l.to + 1)).toHaveLength(1);
      for (const l of leaves) expect(l.to - l.from).toBeLessThanOrEqual(height);
      expect(leaves[0].from).toBe(0);
      expect(leaves.at(-1)!.to).toBe(97 * 40);
    }
  });
  it("begin with a line, not with the air above it", () => {
    const [, second] = paginate(lines(40), 1600, 500);
    expect(second.from % 40).toBe(0);
  });
  it("never end with a heading, also one of two lines", () => {
    const units = lines(40);
    units[10].keep = units[11].keep = true;
    // room for twelve lines and a bit: the heading would be the last
    const [first, second] = paginate(units, 1600, 485);
    expect(first.to).toBe(400);
    expect(second.from).toBe(400);
  });
  it("take a line that ends with a colon along, and the heading under it", () => {
    const units: Unit[] = [
      ...lines(10),
      { top: 400, bottom: 430, keep: true }, // "Core Transformations ...:"
      { top: 440, bottom: 470, keep: true }, // the heading of the first of them
      { top: 480, bottom: 800 }, // its picture
    ];
    const [first, second] = paginate(units, 1000, 500);
    expect(first.to).toBe(400);
    expect(second.from).toBe(400);
  });
  it("do not leave one heading alone when all of it together is higher than a page", () => {
    const units: Unit[] = [
      { top: 0, bottom: 40, keep: true },
      { top: 50, bottom: 80, keep: true },
      { top: 90, bottom: 120, keep: true },
      { top: 130, bottom: 580 },
      ...lines(3, 600),
    ];
    const [first, second] = paginate(units, 720, 500);
    expect(first.to).toBe(130);
    expect(second.from).toBe(130);
  });
  it("move a picture that does not fit to the next page, with its caption", () => {
    const units: Unit[] = [
      ...lines(5),
      { top: 200, bottom: 600, keep: true },
      { top: 610, bottom: 640 },
      ...lines(5, 700),
    ];
    const leaves = paginate(units, 900, 620);
    expect(leaves[0].to).toBe(200);
    expect(leaves[1].from).toBe(200);
    expect(leaves[1].to).toBeGreaterThanOrEqual(640);
  });
  it("cut only what is higher than a page itself, and go on inside it", () => {
    const units: Unit[] = [{ top: 0, bottom: 1500 }, ...lines(3, 1510)];
    const leaves = paginate(units, 1640, 600);
    expect(leaves[0]).toEqual({ from: 0, to: 600 });
    expect(leaves[1]).toEqual({ from: 600, to: 600 + 600 - AIR });
    expect(leaves.at(-1)!.to).toBe(1640);
  });
  it("leave the air at the end of a chapter off the page when it does not fit", () => {
    const leaves = paginate(lines(12), 12 * 40 + 200, 500);
    expect(leaves).toEqual([{ from: 0, to: 500 }]);
  });
  it("are one page for a short text, and always at least one", () => {
    expect(paginate(lines(3), 120, 700)).toEqual([{ from: 0, to: 120 }]);
    expect(paginate([], 0, 700)).toEqual([{ from: 0, to: 0 }]);
  });
  it("keep things that stand side by side on one page", () => {
    // a drawing beside the title and the words under it
    const units: Unit[] = [{ top: 40, bottom: 296 }, ...lines(5, 40), ...lines(10, 330)];
    const leaves = paginate(units, 730, 280);
    expect(whole(units, leaves)).toBe(true);
  });
});

describe("the page of a place", () => {
  const leaves = paginate(lines(40), 1600, 500);
  it("is the one its line stands on", () => {
    leaves.forEach((l, i) => {
      expect(leafAt(leaves, l.from)).toBe(i);
      expect(leafAt(leaves, l.to - 11)).toBe(i);
    });
    expect(leafAt(leaves, -50)).toBe(0);
    expect(leafAt(leaves, 99_999)).toBe(leaves.length - 1);
  });
});
