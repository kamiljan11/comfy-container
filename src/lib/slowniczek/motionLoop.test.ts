import { describe, expect, it } from "vitest";
import { createMotion, hold, kick, release, SAMPLE_FRAMES, xOf } from "./motion";
import { createLoop } from "./motionLoop";

/** A browser clock driven by hand: frames come only when `tick` is called. */
function rig(still = false) {
  const motion = createMotion(
    [
      { x: 100, y: 100 },
      { x: 200, y: 100 },
    ],
    [[1], [0]],
  );
  const drawn: { resting: boolean; light: boolean }[] = [];
  let time = 1000;
  let nextId = 1;
  const waiting = new Map<number, (now: number) => void>();
  const cancelled: number[] = [];
  const told = { weak: 0 };
  const loop = createLoop({
    motion,
    onWeak: () => {
      told.weak += 1;
    },
    draw: (resting, light) => drawn.push({ resting, light }),
    still,
    now: () => time,
    requestFrame: (frame) => {
      waiting.set(nextId, frame);
      return nextId++;
    },
    cancelFrame: (id) => {
      cancelled.push(id);
      waiting.delete(id);
    },
  });
  /** Lets `ms` pass and delivers the frame that was asked for; false when none was. */
  const tick = (ms: number) => {
    time += ms;
    const [entry] = waiting;
    if (!entry) return false;
    waiting.delete(entry[0]);
    entry[1](time);
    return true;
  };
  const ticks = (n: number, ms: number) => {
    let delivered = 0;
    for (let i = 0; i < n; i++) if (tick(ms)) delivered += 1;
    return delivered;
  };
  return { motion, loop, drawn, tick, ticks, waiting, cancelled, told };
}

describe("the frame loop on a device that keeps up", () => {
  it("asks for frames while the map moves and stops at rest, with a last drawing at rest", () => {
    const r = rig();
    kick(r.motion, 0, 60, 0);
    r.loop.run();
    expect(r.waiting.size).toBe(1);
    expect(r.tick(16)).toBe(true);
    expect(xOf(r.motion, 0)).toBeGreaterThan(100);
    expect(r.drawn.at(-1)).toEqual({ resting: false, light: false });
    const delivered = r.ticks(600, 16);
    expect(delivered).toBeGreaterThan(20);
    expect(delivered).toBeLessThan(600);
    expect(r.waiting.size).toBe(0);
    expect(r.drawn.at(-1)).toEqual({ resting: true, light: false });
    expect(r.drawn.filter((d) => d.resting)).toHaveLength(1);
    expect(xOf(r.motion, 0)).toBe(100);
    expect(r.loop.isWeak()).toBe(false);
  });

  it("does not ask twice while frames are coming, and steps by the time that passed", () => {
    const r = rig();
    kick(r.motion, 0, 60, 0);
    r.loop.run();
    r.loop.run();
    expect(r.waiting.size).toBe(1);
    r.tick(10);
    // one step of 10 ms: speed 60 minus friction 7 * 60 * 0.01, times 0.01 s
    expect(xOf(r.motion, 0)).toBeCloseTo(100 + (60 - 7 * 60 * 0.01) * 0.01, 9);
  });

  it("pulls the links of a picked entry and starts the frames", () => {
    const r = rig();
    r.loop.pullTowards(0, 90);
    expect(r.motion.vel[2]).toBe(-90);
    expect(r.waiting.size).toBe(1);
  });

  it("stop cancels the frame that was asked for, once", () => {
    const r = rig();
    kick(r.motion, 0, 60, 0);
    r.loop.run();
    r.loop.stop();
    expect(r.cancelled).toEqual([1]);
    expect(r.waiting.size).toBe(0);
    r.loop.stop();
    expect(r.cancelled).toEqual([1]);
    // and the loop can be started again
    r.loop.run();
    expect(r.waiting.size).toBe(1);
  });
});

describe("the frame loop with nothing allowed to move", () => {
  it("never asks for a frame and never pushes a point", () => {
    const r = rig(true);
    r.loop.run();
    r.loop.pullTowards(0, 90);
    expect(r.waiting.size).toBe(0);
    expect([...r.motion.vel]).toEqual([0, 0, 0, 0]);
    expect(r.drawn).toEqual([]);
  });
});

describe("the frame loop on a device that does not keep up", () => {
  it("ends the map's own motion after the measured frames and puts everything at rest", () => {
    const r = rig();
    kick(r.motion, 0, 400, 0);
    r.loop.run();
    // the first frame is not measured, the next SAMPLE_FRAMES are
    expect(r.ticks(SAMPLE_FRAMES, 50)).toBe(SAMPLE_FRAMES);
    expect(r.loop.isWeak()).toBe(false);
    expect(r.told.weak).toBe(0);
    expect(xOf(r.motion, 0)).not.toBe(100);
    expect(r.tick(50)).toBe(true);
    expect(r.loop.isWeak()).toBe(true);
    expect(r.told.weak).toBe(1);
    expect(r.waiting.size).toBe(0);
    expect(xOf(r.motion, 0)).toBe(100);
    expect([...r.motion.vel]).toEqual([0, 0, 0, 0]);
    expect(r.drawn.at(-1)).toEqual({ resting: true, light: true });
  });

  it("then refuses the pull of a picked entry", () => {
    const r = rig();
    kick(r.motion, 0, 400, 0);
    r.loop.run();
    r.ticks(SAMPLE_FRAMES + 1, 50);
    r.loop.pullTowards(0, 90);
    expect([...r.motion.vel]).toEqual([0, 0, 0, 0]);
    expect(r.waiting.size).toBe(0);
  });

  it("keeps a held point held, drawn without the web of links, and lets it return after release", () => {
    const r = rig();
    hold(r.motion, 0, 150, 100);
    r.loop.run();
    r.ticks(SAMPLE_FRAMES + 1, 50);
    expect(r.loop.isWeak()).toBe(true);
    expect(r.motion.held).toBe(0);
    expect(xOf(r.motion, 0)).toBe(150);
    expect(r.waiting.size).toBe(1);
    r.tick(50);
    expect(r.drawn.at(-1)).toEqual({ resting: false, light: true });
    release(r.motion);
    r.ticks(400, 50);
    expect(r.waiting.size).toBe(0);
    expect(xOf(r.motion, 0)).toBe(100);
    expect(r.drawn.at(-1)).toEqual({ resting: true, light: true });
    // a later drag still works: the loop starts again
    hold(r.motion, 1, 230, 100);
    r.loop.run();
    expect(r.tick(50)).toBe(true);
    expect(xOf(r.motion, 1)).toBe(230);
  });

  it("is not fooled by one long pause, nor by the first frame after each start", () => {
    const r = rig();
    for (let i = 0; i < 6; i++) {
      kick(r.motion, 0, 400, 0);
      r.loop.run();
      // every start begins with a very late frame; it is not counted
      r.tick(900);
      r.ticks(3, 16);
      r.loop.stop();
    }
    expect(r.loop.isWeak()).toBe(false);
    kick(r.motion, 0, 400, 0);
    r.loop.run();
    r.tick(16);
    r.tick(700);
    r.ticks(30, 16);
    expect(r.loop.isWeak()).toBe(false);
  });

  it("stops measuring once it has decided the device keeps up", () => {
    const r = rig();
    hold(r.motion, 0, 150, 100);
    r.loop.run();
    r.ticks(SAMPLE_FRAMES + 1, 16);
    expect(r.loop.isWeak()).toBe(false);
    r.ticks(40, 60);
    expect(r.loop.isWeak()).toBe(false);
    expect(r.told.weak).toBe(0);
  });
});
