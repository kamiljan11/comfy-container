import { describe, expect, it } from "vitest";
import { heroNet } from "./heroNet";

const PHONE = { w: 384, h: 690 };

describe("heroNet", () => {
  it("is the same drawing every time", () => {
    expect(heroNet(PHONE.h)).toEqual(heroNet(PHONE.h));
  });

  it("puts dots and links on a tall narrow screen, not only beside it", () => {
    const { dots, lines } = heroNet(PHONE.h);
    const seen = dots.filter((d) => Math.abs(d.x) < PHONE.w / 2 && Math.abs(d.y) < PHONE.h / 2);
    expect(seen.length).toBeGreaterThanOrEqual(10);
    expect(seen.some((d) => d.hub)).toBe(true);
    expect(lines.filter(([a, b]) => seen.includes(a) && seen.includes(b)).length).toBeGreaterThan(
      5,
    );
  });

  it("grows with the screen, as the camera of the moving net does", () => {
    const small = heroNet(400).dots[3];
    const large = heroNet(800).dots[3];
    expect(large.x).toBeCloseTo(small.x * 2);
    expect(large.r).toBeCloseTo(small.r * 2);
  });
});
