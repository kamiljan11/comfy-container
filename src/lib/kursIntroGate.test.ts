import { describe, expect, it, vi } from "vitest";
import {
  INTRO_GATE_SCRIPT,
  INTRO_SKIP_ATTR,
  LATE_MS,
  READER_MOVED_ATTR,
  shouldSkipIntro,
  startsAtTop,
} from "./kursIntroGate";

const fresh = { reducedMotion: false, hash: "" };

describe("shouldSkipIntro", () => {
  it("plays the intro on every load", () => {
    expect(shouldSkipIntro(fresh)).toBe(false);
  });

  it("skips it with reduced motion or on a link to a section", () => {
    expect(shouldSkipIntro({ ...fresh, reducedMotion: true })).toBe(true);
    expect(shouldSkipIntro({ ...fresh, hash: "#zapis" })).toBe(true);
  });

  it("skips it where the finished page is already on the screen of a slow phone", () => {
    expect(shouldSkipIntro({ ...fresh, shownAlready: true })).toBe(true);
    expect(shouldSkipIntro({ ...fresh, shownAlready: false })).toBe(false);
  });
});

describe("startsAtTop", () => {
  it("a load or reload without a #hash starts at the top", () => {
    expect(startsAtTop({ hash: "", firstMount: true })).toBe(true);
  });
  it("a #hash link keeps its section", () => {
    expect(startsAtTop({ hash: "#zapis", firstMount: true })).toBe(false);
  });
  it("a reader who has scrolled before the script came stays there", () => {
    expect(startsAtTop({ hash: "", firstMount: true, moved: true })).toBe(false);
  });
  it("coming back inside the site keeps the router's place", () => {
    expect(startsAtTop({ hash: "", firstMount: false })).toBe(false);
  });
});

describe("INTRO_GATE_SCRIPT", () => {
  it("applies the same rule, remembers nothing, and sets the attribute kurs.css reads", () => {
    expect(INTRO_GATE_SCRIPT).toContain(`"${INTRO_SKIP_ATTR}","skip"`);
    expect(INTRO_GATE_SCRIPT).toContain("prefers-reduced-motion: reduce");
    expect(INTRO_GATE_SCRIPT).toContain("location.hash");
    // a reload starts at the top: no scroll restoration without a #hash
    expect(INTRO_GATE_SCRIPT).toContain(
      'if(!location.hash&&"scrollRestoration" in history)history.scrollRestoration="manual"',
    );
    expect(INTRO_GATE_SCRIPT).not.toContain("Storage");
  });

  /** Runs the script in a small stand-in for the browser; tells whether the page was shown, and when. */
  function run(o: {
    phone: boolean;
    /** the page has taken over; null: its <main> has not even arrived */
    live: boolean | null;
    now: number;
    reduced?: boolean;
    inside?: boolean;
    /** the reader moves the page before the clock is up */
    moves?: boolean;
  }) {
    const set = vi.fn();
    const onMove: (() => void)[] = [];
    const later: { fn: () => void; ms: number }[] = [];
    const env = {
      location: { hash: "" },
      history: {},
      performance: { now: () => o.now },
      matchMedia: (q: string) => ({
        matches: q.includes("max-width") ? o.phone : o.reduced === true,
      }),
      document: {
        documentElement: { setAttribute: set },
        readyState: o.inside ? "complete" : "loading",
        querySelector: () => (o.live === null ? null : { hasAttribute: () => o.live }),
      },
      setTimeout: (fn: () => void, ms: number) => later.push({ fn, ms }),
      addEventListener: (_: string, fn: () => void, options: { passive: boolean }) => {
        expect(options.passive).toBe(true);
        onMove.push(fn);
      },
    };
    new Function(...Object.keys(env), INTRO_GATE_SCRIPT)(...Object.values(env));
    if (o.moves) onMove[0]();
    const atOnce = set.mock.calls.length;
    const moved = set.mock.calls.some(([name]) => name === READER_MOVED_ATTR);
    later.forEach((t) => t.fn());
    if (o.moves) return { atOnce, moved };
    return { atOnce, inTheEnd: set.mock.calls.length, waits: later.map((t) => t.ms) };
  }

  it("a move before the page has taken over shows the finished page and is remembered", () => {
    const early = { phone: true, now: 1200, moves: true };
    expect(run({ ...early, live: false })).toEqual({ atOnce: 2, moved: true });
    expect(run({ ...early, live: true })).toEqual({ atOnce: 0, moved: false });
  });

  it("shows the finished page to a phone whose script is late, counted from the start of the load", () => {
    expect(run({ phone: true, live: false, now: 1200 })).toEqual({
      atOnce: 0,
      inTheEnd: 1,
      waits: [LATE_MS - 1200],
    });
    // the head came after the clock was up, before the page itself
    expect(run({ phone: true, live: null, now: 9000 })).toEqual({
      atOnce: 0,
      inTheEnd: 1,
      waits: [0],
    });
  });

  it("leaves the intro to a phone that took over in time, and to every computer", () => {
    expect(run({ phone: true, live: true, now: 500 }).inTheEnd).toBe(0);
    expect(run({ phone: false, live: false, now: 500 })).toEqual({
      atOnce: 0,
      inTheEnd: 0,
      waits: [],
    });
  });

  it("does not touch a move to the course inside the site", () => {
    expect(run({ phone: true, live: null, now: 60_000, inside: true }).waits).toEqual([]);
  });

  it("with reduced motion shows it at once", () => {
    expect(run({ phone: true, live: false, now: 500, reduced: true }).atOnce).toBe(1);
  });
});
