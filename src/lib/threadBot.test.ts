import { describe, expect, it } from "vitest";
import { sectionAt, typedLength } from "./threadBot";

describe("sectionAt", () => {
  const tops = [0, 500, 1200];
  it("is the last section starting at or above the height", () => {
    expect(sectionAt(tops, 0)).toBe(0);
    expect(sectionAt(tops, 499)).toBe(0);
    expect(sectionAt(tops, 500)).toBe(1);
    expect(sectionAt(tops, 5000)).toBe(2);
  });
  it("is -1 above the first section (the line still in the hero) and with no sections", () => {
    expect(sectionAt(tops, -40)).toBe(-1);
    expect(sectionAt([], 100)).toBe(-1);
  });
});

describe("typedLength", () => {
  it("types one character per step, up to the whole line", () => {
    expect(typedLength("rysuję", 0, 30)).toBe(0);
    expect(typedLength("rysuję", 95, 30)).toBe(3);
    expect(typedLength("rysuję", 10_000, 30)).toBe(6);
  });
  it("shows the whole line at once with no step (reduced motion), never a negative length", () => {
    expect(typedLength("abc", 0, 0)).toBe(3);
    expect(typedLength("abc", -50, 30)).toBe(0);
  });
});
