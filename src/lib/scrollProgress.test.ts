import { describe, expect, it } from "vitest";
import {
  pathProgress,
  trackProgress,
  type ProgressBlock,
  type ProgressEnv,
  type ProgressStep,
} from "./scrollProgress";

describe("pathProgress", () => {
  it("is 0 while the block is below the reading line", () => {
    expect(pathProgress(900, 2000, 1000)).toBe(0);
    expect(pathProgress(600, 2000, 1000)).toBe(0);
  });
  it("grows with the share of the block above the reading line", () => {
    expect(pathProgress(-400, 2000, 1000)).toBeCloseTo(0.5);
    expect(pathProgress(0, 2000, 1000)).toBeCloseTo(0.3);
  });
  it("puts the reading line at `anchor` of the viewport", () => {
    expect(pathProgress(0, 1000, 1000, 0.8)).toBeCloseTo(0.8);
    expect(pathProgress(0, 1000, 1000, 0.2)).toBeCloseTo(0.2);
  });
  it("is 1 once the block's end has passed the line, and for an empty block", () => {
    expect(pathProgress(-1500, 2000, 1000)).toBe(1);
    expect(pathProgress(-1400, 2000, 1000)).toBe(1);
    expect(pathProgress(0, 0, 1000)).toBe(1);
    expect(pathProgress(5000, -10, 1000)).toBe(1);
  });
});

type Listener = () => void;

/** A browser stand-in: the test moves the block (`top`) and runs the queued frame itself. */
function setup({ reduced = false, top = 0, height = 1000, viewportH = 1000 } = {}) {
  const listeners: Record<string, Listener[]> = { scroll: [], resize: [], transitionend: [] };
  const passive: Record<string, boolean | undefined> = {};
  const frames = new Map<number, Listener>();
  const observers: { cb: Listener; observed: Element[]; disconnected: boolean }[] = [];
  let nextFrame = 1;
  const cancelled: number[] = [];
  const env: ProgressEnv = {
    innerHeight: viewportH,
    matchMedia: (q) => ({ matches: reduced && q === "(prefers-reduced-motion: reduce)" }),
    requestAnimationFrame: (cb) => {
      frames.set(nextFrame, cb);
      return nextFrame++;
    },
    cancelAnimationFrame: (id) => {
      cancelled.push(id);
      frames.delete(id);
    },
    addEventListener: (type, cb, opts) => {
      listeners[type].push(cb);
      passive[type] = opts?.passive;
    },
    removeEventListener: (type, cb) => {
      listeners[type] = listeners[type].filter((l) => l !== cb);
    },
    ResizeObserver: class {
      entry: { cb: Listener; observed: Element[]; disconnected: boolean };
      constructor(cb: Listener) {
        this.entry = { cb, observed: [], disconnected: false };
        observers.push(this.entry);
      }
      observe(el: Element) {
        this.entry.observed.push(el);
      }
      disconnect() {
        this.entry.disconnected = true;
      }
    },
  };
  const props = new Map<string, string>();
  const box = { top, height };
  const block = {
    get offsetHeight() {
      return box.height;
    },
    style: { setProperty: (n: string, v: string) => void props.set(n, v) },
    toggleAttribute: (n: string) => props.set(n, "").has(n),
    addEventListener: (type: string, cb: Listener) => {
      if (type === "transitionend") listeners.transitionend.push(cb);
    },
    removeEventListener: (type: string, cb: Listener) => {
      if (type === "transitionend")
        listeners.transitionend = listeners.transitionend.filter((l) => l !== cb);
    },
    getBoundingClientRect: () => ({ top: box.top, height: box.height }),
  } as unknown as ProgressBlock;
  const mkStep = (offsetTop: number) => {
    const attrs = new Set<string>();
    const step: ProgressStep & { reached: () => boolean } = {
      offsetTop,
      toggleAttribute: (name, force) => {
        if (force) attrs.add(name);
        else attrs.delete(name);
        return force;
      },
      reached: () => attrs.has("data-reached"),
    };
    return step;
  };
  const runFrames = () => {
    const due = [...frames.values()];
    frames.clear();
    for (const f of due) f();
  };
  return {
    env,
    block,
    box,
    props,
    listeners,
    passive,
    frames,
    observers,
    cancelled,
    mkStep,
    runFrames,
  };
}

describe("trackProgress", () => {
  it("writes --p and marks the steps the line has passed, at once", () => {
    const t = setup({ top: 0, height: 1000, viewportH: 1000 });
    const steps = [t.mkStep(0), t.mkStep(600), t.mkStep(601), t.mkStep(602)];
    trackProgress(t.block, steps, t.env);
    expect(t.props.get("--p")).toBe("0.6000");
    expect(steps.map((s) => s.reached())).toEqual([true, true, true, false]);
  });

  it("tells onProgress every progress it writes", () => {
    const t = setup({ top: 0, height: 1000, viewportH: 1000 });
    const seen: number[] = [];
    trackProgress(t.block, [], t.env, 0.6, (p) => seen.push(p));
    t.box.top = -200;
    t.listeners.scroll[0]();
    t.runFrames();
    expect(seen).toEqual([0.6, 0.8]);
  });

  it("uses the given anchor for the line", () => {
    const t = setup({ top: 0, height: 1000, viewportH: 1000 });
    trackProgress(t.block, [], t.env, 0.8);
    expect(t.props.get("--p")).toBe("0.8000");
  });

  it("follows a scroll on the next frame, one frame per burst, and un-marks steps on the way back", () => {
    const t = setup({ top: 500, height: 1000, viewportH: 1000 });
    const step = t.mkStep(500);
    trackProgress(t.block, [step], t.env);
    expect(t.props.get("--p")).toBe("0.1000");
    expect(step.reached()).toBe(false);
    expect(t.passive.scroll).toBe(true);

    t.box.top = -200;
    t.listeners.scroll[0]();
    t.listeners.scroll[0]();
    expect(t.frames.size).toBe(1);
    expect(t.props.get("--p")).toBe("0.1000");
    t.runFrames();
    expect(t.props.get("--p")).toBe("0.8000");
    expect(step.reached()).toBe(true);

    t.box.top = 500;
    t.listeners.resize[0]();
    t.runFrames();
    expect(step.reached()).toBe(false);
    // a new burst gets a new frame
    t.listeners.scroll[0]();
    expect(t.frames.size).toBe(1);
  });

  it("re-measures when a transition ends (the block slid in under the reader)", () => {
    const t = setup({ top: 28, height: 1000, viewportH: 1000 });
    trackProgress(t.block, [], t.env);
    expect(t.props.get("--p")).toBe("0.5720");
    t.box.top = 0;
    t.listeners.transitionend[0]();
    t.runFrames();
    expect(t.props.get("--p")).toBe("0.6000");
  });

  it("follows the block's own size change (an opened lesson) without a scroll", () => {
    const t = setup({ top: 0, height: 1000, viewportH: 1000 });
    trackProgress(t.block, [], t.env);
    expect(t.observers).toHaveLength(1);
    expect(t.observers[0].observed).toEqual([t.block]);
    t.box.height = 2000;
    t.observers[0].cb();
    t.runFrames();
    expect(t.props.get("--p")).toBe("0.3000");
  });

  it("with reduced motion shows everything and listens to nothing", () => {
    const t = setup({ reduced: true, top: 900 });
    const steps = [t.mkStep(0), t.mkStep(999)];
    const stop = trackProgress(t.block, steps, t.env);
    expect(t.props.get("--p")).toBe("1.0000");
    expect(steps.every((s) => s.reached())).toBe(true);
    expect(t.listeners.scroll).toHaveLength(0);
    expect(t.listeners.resize).toHaveLength(0);
    expect(t.observers).toHaveLength(0);
    stop();
  });

  it("cleans up: listeners off, observer disconnected, pending frame cancelled", () => {
    const t = setup();
    const stop = trackProgress(t.block, [], t.env);
    t.listeners.scroll[0]();
    const pending = [...t.frames.keys()][0];
    stop();
    expect(t.listeners.scroll).toHaveLength(0);
    expect(t.listeners.resize).toHaveLength(0);
    expect(t.listeners.transitionend).toHaveLength(0);
    expect(t.observers[0].disconnected).toBe(true);
    expect(t.cancelled).toEqual([pending]);
    expect(t.frames.size).toBe(0);
  });
});
