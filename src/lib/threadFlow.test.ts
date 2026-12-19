import { describe, expect, it } from "vitest";
import { createFlow, type FlowEnv } from "./threadFlow";

/** frames run by hand, each `ms` after the last */
function setup(speed = 1000, instant = false) {
  let clock = 0;
  let next = 1;
  const queued = new Map<number, (now: number) => void>();
  const cancelled: number[] = [];
  const env: FlowEnv = {
    requestAnimationFrame: (cb) => {
      queued.set(next, cb);
      return next++;
    },
    cancelAnimationFrame: (id) => {
      cancelled.push(id);
      queued.delete(id);
    },
    now: () => clock,
  };
  const painted: number[] = [];
  const flow = createFlow(env, (l) => painted.push(l), { speed, instant });
  const tick = (ms: number) => {
    clock += ms;
    const due = [...queued.entries()];
    queued.clear();
    for (const [, cb] of due) cb(clock);
  };
  return { flow, painted, tick, queued, cancelled };
}

describe("createFlow", () => {
  it("flows towards the target at its speed, then stops asking for frames", () => {
    const t = setup(1000);
    t.flow.aim(100);
    expect(t.queued.size).toBe(1);
    t.tick(40); // 1000 px/s * 0.04 s
    expect(t.flow.drawn()).toBeCloseTo(40, 6);
    t.tick(40);
    expect(t.flow.drawn()).toBeCloseTo(80, 6);
    t.tick(40);
    expect(t.flow.drawn()).toBe(100);
    expect(t.queued.size).toBe(0);
    expect(t.painted).toHaveLength(3);
  });

  it("flows back when the reader scrolls up", () => {
    const t = setup(1000);
    t.flow.reset(100);
    t.flow.aim(50);
    t.tick(20);
    expect(t.flow.drawn()).toBeCloseTo(80, 6);
  });

  it("catches up faster the further behind it is", () => {
    const t = setup(1000);
    t.flow.aim(10000);
    t.tick(50); // 4 * 10000 px/s beats the 1000 px/s floor
    expect(t.flow.drawn()).toBeCloseTo(2000, 6);
  });

  it("caps one frame's step after a long pause", () => {
    const t = setup(1000);
    t.flow.aim(100);
    t.tick(5000);
    expect(t.flow.drawn()).toBeCloseTo(50, 6);
  });

  it("follows a new target mid-flow without a second frame loop", () => {
    const t = setup(1000);
    t.flow.aim(100);
    t.tick(10);
    t.flow.aim(200); // 190 behind * 4 stays under the 1000 px/s floor
    expect(t.queued.size).toBe(1);
    t.tick(10);
    expect(t.flow.drawn()).toBeCloseTo(20, 6);
  });

  it("does nothing when already there", () => {
    const t = setup();
    t.flow.aim(0);
    expect(t.queued.size).toBe(0);
    expect(t.painted).toEqual([]);
  });

  it("jumps at once with reduced motion", () => {
    const t = setup(1, true);
    t.flow.aim(5000);
    t.tick(16);
    expect(t.flow.drawn()).toBe(5000);
    expect(t.queued.size).toBe(0);
  });

  it("reset paints the new length; stop cancels the pending frame", () => {
    const t = setup();
    t.flow.reset(42);
    expect(t.painted).toEqual([42]);
    t.flow.aim(100);
    t.flow.stop();
    expect(t.cancelled).toHaveLength(1);
    expect(t.queued.size).toBe(0);
  });
});
