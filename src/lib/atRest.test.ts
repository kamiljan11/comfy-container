import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRest, framesWhileSeen, HELD_MS, REST_MS, whileSeen, type Rest } from "./atRest";

/** A window with a finger or without one; the test sends the touches and the scrolls. */
function setup(touch = true) {
  const on = new Map<string, (e: Event) => void>();
  const passive: boolean[] = [];
  const rest = createRest({
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    matchMedia: () => ({ matches: touch }),
    addEventListener: (kind, run, options) => {
      on.set(kind, run);
      passive.push(options.passive);
    },
  } as Parameters<typeof createRest>[0]);
  const send = (kind: string, fingers = 0) =>
    on.get(kind)?.({ touches: { length: fingers } } as unknown as Event);
  return { rest, send, passive };
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("createRest", () => {
  it("never makes the browser wait for it before a scroll", () => {
    expect(setup().passive.every(Boolean)).toBe(true);
  });

  it("moves from the first touch on, and rests a moment after the page has run out", () => {
    const { rest, send } = setup();
    expect(rest.moving()).toBe(false);
    send("touchstart", 1);
    expect(rest.moving()).toBe(true);
    send("touchend");
    vi.advanceTimersByTime(REST_MS - 1);
    send("scroll"); // the page still runs on after the finger
    vi.advanceTimersByTime(REST_MS - 1);
    expect(rest.moving()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(rest.moving()).toBe(false);
  });

  it("a finger that only lies on the glass is no scroll, and a lost touchend stops nothing for good", () => {
    const { rest, send } = setup();
    send("touchstart", 1);
    vi.advanceTimersByTime(HELD_MS);
    expect(rest.moving()).toBe(false);
  });

  it("a mouse that scrolls a computer stops nothing", () => {
    const { rest, send } = setup(false);
    send("scroll");
    expect(rest.moving()).toBe(false);
  });

  it("tells once that it began and once that it ended, and no more after the end of the watching", () => {
    const { rest, send } = setup();
    const told = vi.fn();
    const end = rest.watch(told);
    send("touchstart", 1);
    send("touchmove", 1);
    send("touchend");
    vi.advanceTimersByTime(REST_MS);
    expect(told).toHaveBeenCalledTimes(2);
    end();
    send("touchstart", 1);
    expect(told).toHaveBeenCalledTimes(2);
  });
});

describe("whileSeen", () => {
  let see: (seen: boolean) => void;
  let moving = false;
  let tell: () => void = () => undefined;
  const rest: Rest = {
    moving: () => moving,
    watch: (on) => {
      tell = on;
      return () => {
        tell = () => undefined;
      };
    },
  };
  const page = Object.assign(new EventTarget(), { hidden: false });
  const start = vi.fn();
  const stop = vi.fn();
  const run = () => {
    start();
    return stop;
  };
  const runs = () => start.mock.calls.length - stop.mock.calls.length;

  beforeEach(() => {
    vi.clearAllMocks();
    moving = false;
    page.hidden = false;
    vi.stubGlobal("document", page);
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(on: (e: { isIntersecting: boolean }[]) => void) {
          see = (isIntersecting) => {
            on([{ isIntersecting }]);
          };
        }
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
  });

  it("runs only what is seen, on an open tab, while the page rests", () => {
    whileSeen({} as Element, run, {}, rest);
    expect(runs()).toBe(0);
    see(true);
    see(true);
    expect(runs()).toBe(1);
    moving = true;
    tell();
    expect(runs()).toBe(0);
    moving = false;
    tell();
    expect(runs()).toBe(1);
    page.hidden = true;
    page.dispatchEvent(new Event("visibilitychange"));
    expect(runs()).toBe(0);
    page.hidden = false;
    page.dispatchEvent(new Event("visibilitychange"));
    see(false);
    expect(runs()).toBe(0);
  });

  it("stops what runs when it is ended, and starts nothing after", () => {
    const end = whileSeen({} as Element, run, {}, rest);
    see(true);
    end();
    expect(runs()).toBe(0);
    tell();
    page.dispatchEvent(new Event("visibilitychange"));
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("asks for no frame between two drawings that are `every` so many milliseconds", () => {
    const asked: (() => void)[] = [];
    vi.stubGlobal("window", {
      setTimeout: globalThis.setTimeout,
      addEventListener: vi.fn(),
      matchMedia: () => ({ matches: false }),
      clearTimeout: globalThis.clearTimeout,
    });
    vi.stubGlobal("requestAnimationFrame", (draw: () => void) => asked.push(draw));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const draw = vi.fn();
    const end = framesWhileSeen({} as Element, draw, { every: 100 });
    see(true);
    asked[0]();
    expect(draw).toHaveBeenCalledTimes(1);
    expect(asked).toHaveLength(1);
    vi.advanceTimersByTime(100);
    expect(asked).toHaveLength(2);
    asked[1]();
    end();
    vi.advanceTimersByTime(1000);
    expect(asked).toHaveLength(2);
  });
});
