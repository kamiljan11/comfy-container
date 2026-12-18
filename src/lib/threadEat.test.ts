import { describe, expect, it } from "vitest";
import { isRewinding, stopState } from "./threadEat";

describe("isRewinding", () => {
  it("follows the drawn length's direction and keeps it while still", () => {
    expect(isRewinding(100, 80, false)).toBe(true);
    expect(isRewinding(80, 100, true)).toBe(false);
    expect(isRewinding(100, 100.2, true)).toBe(true);
    expect(isRewinding(100, 100.2, false)).toBe(false);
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
