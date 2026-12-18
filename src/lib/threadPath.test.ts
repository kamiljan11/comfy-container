import { describe, expect, it } from "vitest";
import { buildThreadPath, lengthAtY, pointAtLength } from "./threadPath";

// down 100, right 200, down 100: two right-angle corners
const zig = [
  { x: 0, y: 0 },
  { x: 0, y: 100 },
  { x: 200, y: 100 },
  { x: 200, y: 200 },
];

describe("buildThreadPath", () => {
  it("rounds right-angle corners with quarter circles", () => {
    const p = buildThreadPath(zig, 10);
    expect(p.d).toBe("M0 0 L0 90 A10 10 0 0 0 10 100 L190 100 A10 10 0 0 1 200 110 L200 200");
    // straight parts 90 + 180 + 90 and two quarter circles of radius 10
    expect(p.total).toBeCloseTo(360 + Math.PI * 10, 6);
  });

  it("keeps the corner radius within half of each side", () => {
    const p = buildThreadPath(
      [
        { x: 0, y: 0 },
        { x: 0, y: 8 },
        { x: 100, y: 8 },
      ],
      16,
    );
    expect(p.d).toContain("A4 4");
  });

  it("goes into a branch and back with a sharp turn, counting both ways", () => {
    const p = buildThreadPath([
      { x: 0, y: 0 },
      { x: 0, y: 100 },
      { x: 50, y: 100 },
      { x: 0, y: 100 },
      { x: 0, y: 200 },
    ]);
    // sharp where the branch leaves and rejoins the line, and at its end
    expect(p.d).toBe("M0 0 L0 100 L50 100 L0 100 L0 200");
    expect(p.vertexLengths).toEqual([0, 100, 150, 200, 300]);
    expect(p.total).toBe(300);
  });

  it("gives each vertex its length along the path", () => {
    const p = buildThreadPath(zig, 10);
    expect(p.vertexLengths[0]).toBe(0);
    expect(p.vertexLengths[1]).toBeCloseTo(90 + (Math.PI * 10) / 4, 6);
    expect(p.vertexLengths[3]).toBeCloseTo(p.total, 6);
  });

  it("is empty with no points", () => {
    expect(buildThreadPath([])).toEqual({ d: "", total: 0, pieces: [], vertexLengths: [] });
  });
});

describe("pointAtLength", () => {
  const p = buildThreadPath(zig, 10);
  it("walks the straight parts and the arcs", () => {
    expect(pointAtLength(p, 50)).toEqual({ x: 0, y: 50 });
    const mid = pointAtLength(p, 90 + (Math.PI * 10) / 4);
    expect(mid.x).toBeCloseTo(10 - 10 * Math.SQRT1_2, 6);
    expect(mid.y).toBeCloseTo(90 + 10 * Math.SQRT1_2, 6);
    const across = pointAtLength(p, 90 + (Math.PI * 10) / 2 + 90);
    expect(across.x).toBeCloseTo(100, 6);
    expect(across.y).toBeCloseTo(100, 6);
  });
  it("is clamped to the ends", () => {
    expect(pointAtLength(p, -5)).toEqual({ x: 0, y: 0 });
    const end = pointAtLength(p, 1e9);
    expect(end.x).toBeCloseTo(200, 6);
    expect(end.y).toBeCloseTo(200, 6);
    expect(pointAtLength(buildThreadPath([]), 3)).toEqual({ x: 0, y: 0 });
  });
});

describe("lengthAtY", () => {
  const p = buildThreadPath(zig, 10);
  it("maps a height on a straight part exactly", () => {
    expect(lengthAtY(p, 40)).toBeCloseTo(40, 6);
  });
  it("is past the whole flat stretch once the height is reached", () => {
    const flatEnd = 90 + (Math.PI * 10) / 2 + 180;
    expect(lengthAtY(p, 100)).toBeCloseTo(flatEnd, 6);
  });
  it("finds a height inside an arc", () => {
    const l = lengthAtY(p, 95);
    expect(pointAtLength(p, l).y).toBeCloseTo(95, 3);
    expect(l).toBeGreaterThan(90);
    expect(l).toBeLessThan(90 + (Math.PI * 10) / 2);
  });
  it("is 0 above the start and the whole length below the end", () => {
    expect(lengthAtY(p, -10)).toBe(0);
    expect(lengthAtY(p, 999)).toBeCloseTo(p.total, 6);
  });
});
