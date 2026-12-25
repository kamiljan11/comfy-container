import { describe, expect, it } from "vitest";
import { PACES, pixelsPerSecond } from "./pace";

const HEIGHT = 800;
/** A window full of text: 160 words in 800 px. */
const FULL = [{ words: 400, height: 2000, seen: 800 }];
const USUAL = 0.2;

describe("the pace of auto-scroll", () => {
  it("has five steps, and passes a window in the time its words take", () => {
    expect(PACES).toHaveLength(5);
    // 160 words at 160 a minute = one window a minute
    expect(pixelsPerSecond(160, FULL, USUAL, HEIGHT) * 60).toBeCloseTo(HEIGHT);
  });
  it("follows the words and not the pixels: letters twice as high, twice the pixels", () => {
    const large = [{ words: 400, height: 8000, seen: 800 }];
    const slow = pixelsPerSecond(100, FULL, USUAL, HEIGHT);
    expect(pixelsPerSecond(100, large, USUAL / 4, HEIGHT)).toBeCloseTo(slow * 4);
  });
  it("passes a picture faster than text, but not at once", () => {
    const text = pixelsPerSecond(150, FULL, USUAL, HEIGHT);
    const picture = pixelsPerSecond(150, [{ words: 0, height: 700, seen: 700 }], USUAL, HEIGHT);
    expect(picture).toBeCloseTo(text * 3);
    expect(pixelsPerSecond(300, [], 0.001, HEIGHT)).toBeLessThanOrEqual((HEIGHT * 6) / 60);
  });
  it("stands still when there is nothing to go by", () => {
    expect(pixelsPerSecond(150, [], 0, HEIGHT)).toBe(0);
  });
});
