import { describe, expect, it } from "vitest";
import {
  aheadOfThread,
  BOT_OUT_AT,
  FLICK_SPEED,
  isFlick,
  BOT_IN_AT,
  botOut,
  revealDelay,
  sectionAt,
  sectionsToReveal,
  typedLength,
} from "./threadBot";

describe("aheadOfThread", () => {
  const order = ["a", "b", "c", "d"];
  it("reading at the thread's pace: nothing extra, the robot types first", () => {
    expect(aheadOfThread(order, 2, 2)).toEqual([]);
    expect(aheadOfThread(order, 2, 1)).toEqual([]);
    // one section ahead is ordinary reading too: the thread catches up in a moment
    expect(aheadOfThread(order, 1, 2)).toEqual([]);
  });
  it("a fast scroll past the thread: everything up to the reader shows now", () => {
    expect(aheadOfThread(order, 0, 2)).toEqual(["a", "b", "c"]);
    expect(aheadOfThread(order, -1, 1)).toEqual(["a", "b"]);
    expect(aheadOfThread(order, 1, 3)).toEqual(order);
  });
  it("never past the last section, nothing before the first", () => {
    expect(aheadOfThread(order, 0, 9)).toEqual(order);
    expect(aheadOfThread(order, -1, -1)).toEqual([]);
  });
});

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

describe("revealDelay", () => {
  it("waits for the line to be typed, then a beat", () => {
    expect(revealDelay("abcd", 32)).toBe(4 * 32 + 150);
  });
  it("shows at once without a line or without typing", () => {
    expect(revealDelay(undefined, 32)).toBe(0);
    expect(revealDelay("", 32)).toBe(0);
    expect(revealDelay("abcd", 0)).toBe(0);
  });
});

describe("sectionsToReveal", () => {
  const order = ["a", "b", "c", "d"];
  it("shows everything above at once and the current one after its line", () => {
    expect(sectionsToReveal(order, "c")).toEqual({ now: ["a", "b"], after: "c" });
    expect(sectionsToReveal(order, "a")).toEqual({ now: [], after: "a" });
  });
  it("does nothing for an unknown section", () => {
    expect(sectionsToReveal(order, "x")).toEqual({ now: [], after: null });
  });
});

describe("botOut", () => {
  const view = 900;
  const at = view * BOT_OUT_AT;
  // Kamil 2026-12-19: stopping at the edge folded and unfolded the terminal in a loop
  it("stays out until the terminal is well back: no flip-flop at the edge", () => {
    const edge = at + 10; // just below the out line
    expect(botOut({ termBottom: edge, viewHeight: view, rewinding: false, tipY: null })).toBe(
      false,
    );
    expect(
      botOut({ termBottom: edge, viewHeight: view, rewinding: false, tipY: null, wasOut: true }),
    ).toBe(true);
    expect(
      botOut({
        termBottom: view * BOT_IN_AT + 1,
        viewHeight: view,
        rewinding: false,
        tipY: null,
        wasOut: true,
      }),
    ).toBe(false);
  });
  it("out as the terminal leaves the top of the screen, while it is still in sight", () => {
    expect(botOut({ termBottom: at - 1, viewHeight: view, rewinding: false, tipY: null })).toBe(
      true,
    );
    expect(botOut({ termBottom: -5, viewHeight: view, rewinding: false, tipY: null })).toBe(true);
  });
  it("back in once the terminal is well on screen, also running back", () => {
    expect(botOut({ termBottom: 600, viewHeight: view, rewinding: false, tipY: 800 })).toBe(false);
    expect(botOut({ termBottom: 600, viewHeight: view, rewinding: true, tipY: 800 })).toBe(false);
  });
  it("terminal still below the screen (a phone): out only when running back with the tip below it", () => {
    expect(botOut({ termBottom: 1200, viewHeight: view, rewinding: false, tipY: null })).toBe(
      false,
    );
    expect(botOut({ termBottom: 1200, viewHeight: view, rewinding: true, tipY: 1400 })).toBe(true);
    expect(botOut({ termBottom: 1200, viewHeight: view, rewinding: true, tipY: 1210 })).toBe(false);
    expect(botOut({ termBottom: 1200, viewHeight: view, rewinding: true, tipY: null })).toBe(false);
  });
});

describe("isFlick", () => {
  it("fast is a flick, reading is not", () => {
    expect(isFlick(2000, 100)).toBe(true);
    expect(isFlick(-2000, 100)).toBe(true);
    expect(isFlick(100, 200)).toBe(false);
    expect(isFlick(FLICK_SPEED * 100, 100)).toBe(false);
    // reading with the wheel: about a step of 100 px every few hundred ms
    expect(isFlick(400, 250)).toBe(false);
  });
  it("a jump in no time counts; no move does not", () => {
    expect(isFlick(500, 0)).toBe(true);
    expect(isFlick(0, 0)).toBe(false);
  });
});
