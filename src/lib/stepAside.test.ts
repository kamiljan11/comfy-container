import { describe, expect, it } from "vitest";
import { stepsAside } from "./stepAside";

const middle = { left: 3000, now: false };

describe("stepsAside", () => {
  it("goes away on the way down and comes back on the way up", () => {
    expect(stepsAside({ ...middle, from: 1000, to: 1040 })).toBe(true);
    expect(stepsAside({ ...middle, now: true, from: 1040, to: 1000 })).toBe(false);
  });
  it("stays as it is when the finger only trembles", () => {
    expect(stepsAside({ ...middle, from: 1000, to: 1002 })).toBe(false);
    expect(stepsAside({ ...middle, now: true, from: 1000, to: 998 })).toBe(true);
  });
  it("is there on the first screen and at the end of the page", () => {
    expect(stepsAside({ ...middle, from: 100, to: 200 })).toBe(false);
    expect(stepsAside({ left: 40, now: true, from: 5000, to: 5060 })).toBe(false);
  });
});
