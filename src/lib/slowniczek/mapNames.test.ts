import { describe, expect, it } from "vitest";
import { nameBox, placeNames, type NameWish, type PlacedName } from "./mapNames";

const wish = (i: number, x: number, y: number, more: Partial<NameWish> = {}): NameWish => ({
  i,
  x,
  y,
  r: 4,
  text: "grounding",
  size: 20,
  ...more,
});
const boxOf = (w: NameWish, p: PlacedName) => nameBox(p.text, p.size, w.x + p.dx, w.y + p.dy);
/** Pairs of names that cover each other. */
function clashes(wishes: NameWish[], placed: PlacedName[]) {
  const boxes = placed.map((p) =>
    boxOf(
      wishes.find((w) => w.i === p.i)!,
      p,
    ),
  );
  let n = 0;
  boxes.forEach((a, i) =>
    boxes.slice(i + 1).forEach((b) => {
      if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) n += 1;
    }),
  );
  return n;
}

describe("nameBox", () => {
  it("is as wide as the letters plus a margin, around the baseline", () => {
    const box = nameBox("abcde", 10, 100, 50);
    expect(box.x0).toBeCloseTo(100 - 15 - 1.2, 9);
    expect(box.x1).toBeCloseTo(100 + 15 + 1.2, 9);
    expect(box.y0).toBeCloseTo(50 - 9.2, 9);
    expect(box.y1).toBeCloseTo(50 + 3.7, 9);
  });
});

describe("placeNames", () => {
  it("puts a lone name above its point, centred, clear of the point", () => {
    const [p] = placeNames([wish(7, 500, 500)], 1000);
    expect(p).toMatchObject({ i: 7, text: "grounding", size: 20, must: false, dx: 0 });
    expect(p.dy).toBeCloseTo(-4 - 6 - 2.5, 9);
  });

  it("moves the second of two close names out of the way of the first", () => {
    const wishes = [wish(0, 500, 500), wish(1, 520, 500)];
    const placed = placeNames(wishes, 1000);
    expect(placed.map((p) => p.i)).toEqual([0, 1]);
    // the first free place after "above" is "below"
    expect(placed[1].dx).toBe(0);
    expect(placed[1].dy).toBeCloseTo(4 + 6 + 16, 9);
    expect(clashes(wishes, placed)).toBe(0);
  });

  it("leaves names out when there is no room, and never lets two cover each other", () => {
    const wishes = Array.from({ length: 40 }, (_, i) => wish(i, 500 + (i % 7) * 6, 500 + i));
    const placed = placeNames(wishes, 1000);
    expect(placed.length).toBeGreaterThan(2);
    expect(placed.length).toBeLessThan(40);
    expect(placed[0].i).toBe(0);
    expect(clashes(wishes, placed)).toBe(0);
  });

  it("keeps every name inside the frame", () => {
    const wishes = [wish(0, 5, 5), wish(1, 995, 995), wish(2, 995, 5), wish(3, 5, 995)];
    const placed = placeNames(wishes, 1000);
    expect(placed).toHaveLength(4);
    placed.forEach((p, k) => {
      const box = boxOf(wishes[k], p);
      expect(Math.min(box.x0, box.y0)).toBeGreaterThanOrEqual(-1e-6);
      expect(Math.max(box.x1, box.y1)).toBeLessThanOrEqual(1000 + 1e-6);
    });
  });

  it("names the entry in focus even when nothing fits", () => {
    const long = { text: "zasada najmniejszych uprawnien", size: 50 };
    // 30 letters of size 50 are 912 wide: too much for a map of 800
    expect(placeNames([wish(0, 100, 500, long)], 800)).toEqual([]);
    const [p] = placeNames([wish(0, 100, 500, { ...long, must: true })], 800);
    expect(p.must).toBe(true);
    expect(p.dy).toBeLessThan(0);
    // at the top edge it goes under its point
    const [top] = placeNames([wish(0, 100, 10, { ...long, must: true })], 800);
    expect(top.dy).toBeGreaterThan(0);
  });

  it("stops at the limit", () => {
    const wishes = [wish(0, 100, 100), wish(1, 500, 500), wish(2, 800, 800)];
    expect(placeNames(wishes, 1000, 2).map((p) => p.i)).toEqual([0, 1]);
  });
});
