import { describe, expect, it } from "vitest";
import { bitePoint, FORWARD_PX, nextDirection, REWIND_PX, stopState } from "./threadEat";

describe("bitePoint", () => {
  const box = { left: 100, top: 200, width: 400, height: 100 };
  it("is where the thread meets the element, in percent of its box", () => {
    expect(bitePoint({ x: 300, y: 250 }, box)).toEqual({ x: 50, y: 50 });
    expect(bitePoint({ x: 200, y: 225 }, box)).toEqual({ x: 25, y: 25 });
  });
  it("keeps off the very edge", () => {
    expect(bitePoint({ x: 100, y: 200 }, box)).toEqual({ x: 8, y: 8 });
    expect(bitePoint({ x: 900, y: 900 }, box)).toEqual({ x: 92, y: 92 });
  });
  it("an empty box bites the middle", () => {
    expect(bitePoint({ x: 1, y: 1 }, { left: 0, top: 0, width: 0, height: 0 })).toEqual({
      x: 50,
      y: 50,
    });
  });
});

describe("nextDirection", () => {
  const down = (extreme: number) => ({ rewinding: false, extreme });
  const back = (extreme: number) => ({ rewinding: true, extreme });
  it("going down, keeps the furthest point", () => {
    expect(nextDirection(down(100), 150)).toEqual(down(150));
    expect(nextDirection(down(150), 150)).toEqual(down(150));
  });
  it("a small nudge back is not a turn", () => {
    expect(nextDirection(down(500), 500 - REWIND_PX)).toEqual(down(500));
    expect(nextDirection(down(500), 460)).toEqual(down(500));
  });
  it("turns to rewinding past REWIND_PX back from the furthest point", () => {
    expect(nextDirection(down(500), 500 - REWIND_PX - 1)).toEqual(back(500 - REWIND_PX - 1));
  });
  it("rewinding, keeps the highest point and turns forward past FORWARD_PX down", () => {
    expect(nextDirection(back(300), 250)).toEqual(back(250));
    expect(nextDirection(back(250), 250 + FORWARD_PX)).toEqual(back(250));
    expect(nextDirection(back(250), 250 + FORWARD_PX + 1)).toEqual(down(250 + FORWARD_PX + 1));
  });
});

describe("stopState", () => {
  const off = { lit: false, eaten: false };
  const on = { lit: true, eaten: false };
  it("lights an element once the thread reaches it", () => {
    expect(stopState(off, 50, 60, false)).toEqual({ lit: true, eaten: false });
    expect(stopState(off, 50, 49.6, false)).toEqual({ lit: true, eaten: false });
    expect(stopState(off, 50, 40, false)).toEqual(off);
  });
  it("eats a lit element the thread runs back out of", () => {
    expect(stopState(on, 50, 40, true)).toEqual({ lit: false, eaten: true });
  });
  it("does not eat on the way down, nor what was never lit", () => {
    expect(stopState(on, 50, 40, false)).toEqual(off);
    expect(stopState(off, 50, 40, true)).toEqual(off);
  });
  it("keeps it eaten until lit again, then restores it", () => {
    const eaten = { lit: false, eaten: true };
    expect(stopState(eaten, 50, 30, false)).toEqual(eaten);
    expect(stopState(eaten, 50, 70, false)).toEqual(on);
  });
});
