import { describe, expect, it } from "vitest";
import { createMotion, hold, kick, release, SAMPLE_FRAMES, xOf } from "./motion";
import { createLoop, PAUSED_MS, type Pace } from "./motionLoop";

/** A browser clock driven by hand: frames come only when `tick` is called. */
function rig(still = false) {
  const motion = createMotion(
    [
      { x: 100, y: 100 },
      { x: 200, y: 100 },
    ],
    [[1], [0]],
  );
  const drawn: { resting: boolean; pace: Pace }[] = [];
  let time = 1000;
  let nextId = 1;
  const waiting = new Map<number, (now: number) => void>();
  const cancelled: number[] = [];
  const told: Pace[] = [];
  const loop = createLoop({
    motion,
    onSlower: (pace) => told.push(pace),
    draw: (resting, pace) => drawn.push({ resting, pace }),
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
    expect(r.drawn.at(-1)).toEqual({ resting: false, pace: "full" });
    const delivered = r.ticks(600, 16);
    expect(delivered).toBeGreaterThan(20);
    expect(delivered).toBeLessThan(600);
    expect(r.waiting.size).toBe(0);
    expect(r.drawn.at(-1)).toEqual({ resting: true, pace: "full" });
    expect(r.drawn.filter((d) => d.resting)).toHaveLength(1);
    expect(xOf(r.motion, 0)).toBe(100);
    expect(r.loop.pace()).toBe("full");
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
  /** Frames until the first decision: the first frame after a start is not measured. */
  const FIRST = SAMPLE_FRAMES + 1;

  it("first leaves out the web of links and goes on moving", () => {
    const r = rig();
    kick(r.motion, 0, 900, 0);
    r.loop.run();
    expect(r.ticks(SAMPLE_FRAMES, 50)).toBe(SAMPLE_FRAMES);
    expect(r.loop.pace()).toBe("full");
    expect(r.told).toEqual([]);
    r.tick(50);
    expect(r.loop.pace()).toBe("light");
    expect(r.told).toEqual(["light"]);
    expect(r.waiting.size).toBe(1);
    r.tick(50);
    expect(r.drawn.at(-1)).toEqual({ resting: false, pace: "light" });
  });

  it("stays at the light pace when that is enough", () => {
    const r = rig();
    hold(r.motion, 0, 150, 100);
    r.loop.run();
    r.ticks(FIRST, 50);
    r.ticks(SAMPLE_FRAMES + 5, 16);
    // rough, but not rough enough to end the motion
    r.ticks(SAMPLE_FRAMES * 3, 60);
    expect(r.loop.pace()).toBe("light");
    expect(r.told).toEqual(["light"]);
    r.loop.pullTowards(1, 90);
    expect(r.motion.vel[0]).not.toBe(0);
  });

  it("ends the map's own motion when the light pace is too much as well", () => {
    const r = rig();
    kick(r.motion, 0, 900, 0);
    r.loop.run();
    r.ticks(FIRST + SAMPLE_FRAMES - 1, 80);
    expect(r.loop.pace()).toBe("light");
    expect(xOf(r.motion, 0)).not.toBe(100);
    r.tick(80);
    expect(r.told).toEqual(["light", "still"]);
    expect(r.waiting.size).toBe(0);
    expect(xOf(r.motion, 0)).toBe(100);
    expect([...r.motion.vel]).toEqual([0, 0, 0, 0]);
    expect(r.drawn.at(-1)).toEqual({ resting: true, pace: "still" });
    // and then refuses the pull of a picked entry
    r.loop.pullTowards(0, 90);
    expect([...r.motion.vel]).toEqual([0, 0, 0, 0]);
    expect(r.waiting.size).toBe(0);
  });

  it("keeps a held point held and lets it return after release", () => {
    const r = rig();
    hold(r.motion, 0, 150, 100);
    r.loop.run();
    r.ticks(FIRST + SAMPLE_FRAMES, 80);
    expect(r.loop.pace()).toBe("still");
    expect(r.motion.held).toBe(0);
    expect(xOf(r.motion, 0)).toBe(150);
    expect(r.waiting.size).toBe(1);
    release(r.motion);
    r.ticks(400, 50);
    expect(r.waiting.size).toBe(0);
    expect(xOf(r.motion, 0)).toBe(100);
    expect(r.drawn.at(-1)).toEqual({ resting: true, pace: "still" });
    // a later drag still works: the loop starts again
    hold(r.motion, 1, 230, 100);
    r.loop.run();
    expect(r.tick(50)).toBe(true);
    expect(xOf(r.motion, 1)).toBe(230);
  });

  it("does not take a window the browser has stopped drawing for a slow device", () => {
    const r = rig();
    hold(r.motion, 0, 150, 100);
    r.loop.run();
    r.ticks(40, 1000);
    r.ticks(40, PAUSED_MS);
    expect(r.loop.pace()).toBe("full");
    // just below the limit it does count
    r.ticks(SAMPLE_FRAMES, PAUSED_MS - 1);
    expect(r.loop.pace()).toBe("light");
  });

  it("is not fooled by the first frame after each start", () => {
    const r = rig();
    for (let i = 0; i < 6; i++) {
      kick(r.motion, 0, 400, 0);
      r.loop.run();
      r.tick(400);
      r.ticks(1, 16);
      r.loop.stop();
    }
    kick(r.motion, 0, 400, 0);
    r.loop.run();
    r.tick(400);
    r.ticks(30, 16);
    expect(r.loop.pace()).toBe("full");
    expect(r.told).toEqual([]);
  });

  it("goes on measuring: a drag can be too much where the first swing was not", () => {
    const r = rig();
    hold(r.motion, 0, 150, 100);
    r.loop.run();
    r.ticks(FIRST, 16);
    expect(r.loop.pace()).toBe("full");
    r.ticks(SAMPLE_FRAMES, 60);
    expect(r.loop.pace()).toBe("light");
  });
});
