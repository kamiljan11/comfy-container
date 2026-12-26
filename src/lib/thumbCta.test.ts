import { describe, expect, it } from "vitest";
import { thumbCtaShown } from "./thumbCta";

const box = (top: number, height = 50) => ({ top, bottom: top + height });
const H = 780;

describe("the button at the bottom edge of a service page", () => {
  it("waits until the one in the first screen is gone", () => {
    expect(thumbCtaShown([box(600), box(4000), box(6000)], H)).toBe(false);
    expect(thumbCtaShown([box(-60), box(3400), box(5400)], H)).toBe(true);
  });

  it("steps aside for the strip halfway down and comes back after it", () => {
    expect(thumbCtaShown([box(-2000), box(700), box(3000)], H)).toBe(false);
    expect(thumbCtaShown([box(-2800), box(-60), box(2100)], H)).toBe(true);
  });

  it("goes when the form comes and stays away below it", () => {
    expect(thumbCtaShown([box(-5000), box(-2000), box(779, 900)], H)).toBe(false);
    expect(thumbCtaShown([box(-7000), box(-4000), box(-1500, 900)], H)).toBe(false);
  });
});
