import { describe, expect, it } from "vitest";
import { keepPlace, pinchStep } from "./pinch";

describe("pinchStep", () => {
  it("fingers apart is a step in, together a step out, a tremble nothing", () => {
    expect(pinchStep(100, 140)).toBe(1);
    expect(pinchStep(100, 70)).toBe(-1);
    expect(pinchStep(100, 110)).toBe(0);
    expect(pinchStep(100, 90)).toBe(0);
  });
  it("two fingers on one spot mean nothing", () => {
    expect(pinchStep(0, 50)).toBe(0);
    expect(pinchStep(50, 0)).toBe(0);
  });
});

describe("keepPlace", () => {
  it("keeps the middle in the middle when the map grows", () => {
    const at = keepPlace({
      scroll: 0,
      margin: 0,
      sizeBefore: 400,
      sizeNow: 700,
      placeBefore: 200,
      placeNow: 200,
    });
    expect(at).toBe(150); // 350 (the middle of 700) stands at 200
  });
  it("counts from where the drawing begins, not the window, and never scrolls before the edge", () => {
    const o = { scroll: 0, margin: 100, sizeBefore: 200, sizeNow: 800, placeBefore: 200 };
    expect(keepPlace({ ...o, placeNow: 200 })).toBe(200);
    expect(keepPlace({ ...o, placeBefore: 100, placeNow: 100 })).toBe(0);
    expect(keepPlace({ ...o, sizeBefore: 0, placeNow: 200 })).toBe(0);
  });
});
