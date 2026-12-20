import { describe, expect, it } from "vitest";
import {
  aheadOfThread,
  bubbleOnLeft,
  followStep,
  FOLLOW_MAX_DT,
  FOLLOW_MAX_SPEED,
  BOT_OUT_AT,
  FLICK_SPEED,
  isFlick,
  BOT_IN_AT,
  botOut,
  PHONE_BOT_IN_PX,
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
  it("shows everything above and the section the line reached, at once", () => {
    expect(sectionsToReveal(order, "c")).toEqual(["a", "b", "c"]);
    expect(sectionsToReveal(order, "a")).toEqual(["a"]);
  });
  it("does nothing for an unknown section", () => {
    expect(sectionsToReveal(order, "x")).toEqual([]);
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
  it("on a phone the robot types while the terminal is not whole on screen", () => {
    // Kamil 2026-12-19: the terminal is below the copy on a phone, nobody sees it type
    const view = 812;
    const phone = { viewHeight: view, rewinding: false, tipY: null, phone: true };
    // below the screen, or only its top showing (375 x 812: top at 697, bottom at 1010)
    expect(botOut({ ...phone, termBottom: 1400 })).toBe(true);
    expect(botOut({ ...phone, termBottom: 1010 })).toBe(true);
    // whole on screen: back in, but once out only with a margin, so the edge does not loop
    expect(botOut({ ...phone, termBottom: view - 1 })).toBe(false);
    expect(botOut({ ...phone, termBottom: view - 1, wasOut: true })).toBe(true);
    expect(botOut({ ...phone, termBottom: view - PHONE_BOT_IN_PX - 1, wasOut: true })).toBe(false);
    // leaving the top it comes out again, as on a computer
    expect(botOut({ ...phone, termBottom: 100 })).toBe(true);
    // not a phone: a terminal below the screen keeps the robot in
    expect(botOut({ ...phone, phone: false, termBottom: 1400 })).toBe(false);
  });
});

describe("followStep", () => {
  it("never moves faster than the top speed, however far the target", () => {
    const next = followStep({ x: 0, y: 0 }, { x: 1200, y: 0 }, 16);
    expect(next.x).toBeCloseTo(FOLLOW_MAX_SPEED * 16, 5);
    expect(next.y).toBe(0);
  });
  it("eases in close to the target, and gets there", () => {
    let cur = { x: 0, y: 0 };
    for (let i = 0; i < 120; i++) cur = followStep(cur, { x: 30, y: -20 }, 16);
    expect(cur.x).toBeCloseTo(30, 1);
    expect(cur.y).toBeCloseTo(-20, 1);
    const near = followStep({ x: 0, y: 0 }, { x: 10, y: 0 }, 16);
    expect(near.x).toBeGreaterThan(0);
    expect(near.x).toBeLessThan(10);
  });
  it("a stalled frame does not make it jump", () => {
    const next = followStep({ x: 0, y: 0 }, { x: 5000, y: 0 }, 2000);
    expect(next.x).toBeCloseTo(FOLLOW_MAX_SPEED * FOLLOW_MAX_DT, 5);
  });
  it("a frame of no time does not move it", () => {
    expect(followStep({ x: 3, y: 4 }, { x: 100, y: 100 }, 0)).toEqual({ x: 3, y: 4 });
  });
});

describe("bubbleOnLeft", () => {
  it("turns left only past the right mark and back only past the left mark", () => {
    expect(bubbleOnLeft(false, 500, 1000)).toBe(false);
    expect(bubbleOnLeft(false, 601, 1000)).toBe(true);
    expect(bubbleOnLeft(true, 500, 1000)).toBe(true);
    expect(bubbleOnLeft(true, 399, 1000)).toBe(false);
  });
});
