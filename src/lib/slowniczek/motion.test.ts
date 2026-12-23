import { describe, expect, it } from "vitest";
import {
  createMotion,
  hold,
  hoveredSlug,
  indexGraph,
  kick,
  MAX_DT,
  nearestIndex,
  pull,
  release,
  SAMPLE_FRAMES,
  settle,
  step,
  tooSlow,
  wake,
  xOf,
  yOf,
} from "./motion";

// a chain a - b - c - d and a point e with no links
const PLACES = [
  { x: 100, y: 100 },
  { x: 200, y: 100 },
  { x: 300, y: 100 },
  { x: 400, y: 100 },
  { x: 100, y: 300 },
];
const CHAIN = [[1], [0, 2], [1, 3], [2], []];
const chain = () => createMotion(PLACES, CHAIN);
const run = (m: ReturnType<typeof chain>, seconds: number) => {
  let moving = true;
  for (let t = 0; t < seconds; t += 1 / 60) moving = step(m, 1 / 60);
  return moving;
};

describe("indexGraph", () => {
  it("turns slugs into positions, each link once, and skips unknown neighbours", () => {
    const neighbours = new Map([
      ["a", ["b", "ghost"]],
      ["b", ["a", "c"]],
      ["c", ["b"]],
    ]);
    const g = indexGraph(["a", "b", "c", "alone"], neighbours);
    expect(g.links).toEqual([[1], [0, 2], [1], []]);
    expect(g.edges).toEqual([
      [0, 1],
      [1, 2],
    ]);
  });
});

describe("a map at rest", () => {
  it("starts on its places and stays there", () => {
    const m = chain();
    expect([xOf(m, 2), yOf(m, 2)]).toEqual([300, 100]);
    expect(step(m, 1 / 60)).toBe(false);
    expect([xOf(m, 2), yOf(m, 2)]).toEqual([300, 100]);
  });
});

describe("a push", () => {
  it("moves the point, takes its neighbour along and ends exactly at rest", () => {
    const m = chain();
    kick(m, 0, 0, 120);
    expect(step(m, 1 / 60)).toBe(true);
    expect(yOf(m, 0)).toBeGreaterThan(100);
    expect(xOf(m, 0)).toBe(100);
    run(m, 0.2);
    // the link carried the move to b; the unlinked point never moved
    expect(yOf(m, 1)).toBeGreaterThan(100.1);
    expect(yOf(m, 4)).toBe(300);
    expect(run(m, 4)).toBe(false);
    for (let i = 0; i < m.n; i++) {
      expect([xOf(m, i), yOf(m, i)]).toEqual([PLACES[i].x, PLACES[i].y]);
    }
    expect([...m.vel].every((v) => v === 0)).toBe(true);
  });

  it("swings past its place once: the spring is not stiff", () => {
    const m = createMotion([{ x: 0, y: 0 }], [[]]);
    kick(m, 0, 100, 0);
    let min = 0;
    let max = 0;
    for (let i = 0; i < 240; i++) {
      step(m, 1 / 60);
      min = Math.min(min, xOf(m, 0));
      max = Math.max(max, xOf(m, 0));
    }
    expect(max).toBeGreaterThan(5);
    expect(max).toBeLessThan(15);
    expect(min).toBeLessThan(-0.3);
    expect(min).toBeGreaterThan(-max / 3);
  });

  it("treats a long pause between frames as one short frame", () => {
    const a = chain();
    const b = chain();
    kick(a, 0, 50, 0);
    kick(b, 0, 50, 0);
    step(a, 5);
    step(b, MAX_DT);
    expect(xOf(a, 0)).toBe(xOf(b, 0));
    expect(xOf(a, 0)).toBeCloseTo(100 + 50 * MAX_DT * (1 - 7 * MAX_DT), 6);
  });

  it("does not step backwards on a negative time", () => {
    const m = chain();
    kick(m, 0, 50, 0);
    expect(step(m, -0.5)).toBe(true);
    expect(xOf(m, 0)).toBe(100);
    expect(m.vel[0]).toBe(50);
  });

  it("stays bounded on a hub with many links", () => {
    const n = 60;
    const places = Array.from({ length: n }, (_, i) => ({ x: i * 10, y: 0 }));
    const links = places.map((_, i) => (i === 0 ? places.map((_, j) => j).slice(1) : [0]));
    const m = createMotion(places, links);
    wake(m, 400, 300, 50);
    let far = 0;
    for (let i = 0; i < 600; i++) {
      step(m, 1 / 30);
      for (const v of m.off) far = Math.max(far, Math.abs(v));
    }
    expect(far).toBeLessThan(60);
    expect(step(m, 1 / 30)).toBe(false);
  });
});

describe("wake", () => {
  it("pushes every point away from the middle, each by its own share, and skips the middle", () => {
    const m = createMotion(
      [
        { x: 500, y: 500 },
        { x: 600, y: 500 },
        { x: 500, y: 300 },
        { x: 200, y: 100 },
      ],
      [[], [], [], []],
    );
    wake(m, 100, 500, 500);
    expect([m.vel[0], m.vel[1]]).toEqual([0, 0]);
    // index 1: share 0.5 + 0.618034, straight to the right
    expect(m.vel[2]).toBeCloseTo(111.8034, 4);
    expect(m.vel[3]).toBe(0);
    // index 2: share 0.5 + 0.236068, straight up
    expect(m.vel[4]).toBeCloseTo(0, 10);
    expect(m.vel[5]).toBeCloseTo(-73.6068, 4);
    // index 3: share 0.5 + 0.854102, along (-3, -4) / 5
    expect(m.vel[6]).toBeCloseTo(-135.4102 * 0.6, 3);
    expect(m.vel[7]).toBeCloseTo(-135.4102 * 0.8, 3);
  });
});

describe("pull", () => {
  it("pushes only the linked points, towards the picked one", () => {
    const m = chain();
    pull(m, 1, 90);
    expect([m.vel[0], m.vel[1]]).toEqual([90, 0]);
    expect([m.vel[4], m.vel[5]]).toEqual([-90, 0]);
    expect([m.vel[2], m.vel[3], m.vel[6], m.vel[7], m.vel[8], m.vel[9]]).toEqual([
      0, 0, 0, 0, 0, 0,
    ]);
  });

  it("leaves a neighbour that sits on the same spot alone", () => {
    const m = createMotion(
      [
        { x: 5, y: 5 },
        { x: 5, y: 5 },
      ],
      [[1], [0]],
    );
    pull(m, 0, 90);
    expect([...m.vel]).toEqual([0, 0, 0, 0]);
  });
});

describe("holding a point", () => {
  it("keeps it under the pointer and drags linked points along, nearer ones more", () => {
    const m = chain();
    hold(m, 0, 100, 180);
    expect(m.held).toBe(0);
    expect([...m.gripped]).toEqual([0, 1, 0, 0, 0]);
    expect(run(m, 3)).toBe(true);
    expect([xOf(m, 0), yOf(m, 0)]).toEqual([100, 180]);
    const b = yOf(m, 1) - 100;
    const c = yOf(m, 2) - 100;
    const d = yOf(m, 3) - 100;
    expect(b).toBeGreaterThan(30);
    expect(b).toBeLessThan(80);
    expect(c).toBeGreaterThan(5);
    expect(c).toBeLessThan(b);
    expect(d).toBeGreaterThan(1);
    expect(d).toBeLessThan(c);
    expect(yOf(m, 4)).toBe(300);
  });

  it("the grip is what takes the neighbour this far", () => {
    // at rest under a hold of 80: b = (LINK * (80 + c) / 2 + GRIP * 80) / (HOME + LINK + GRIP)
    const m = chain();
    hold(m, 0, 100, 180);
    run(m, 6);
    const b = yOf(m, 1) - 100;
    const c = yOf(m, 2) - 100;
    expect(b).toBeCloseTo((120 * ((80 + c) / 2) + 60 * 80) / 220, 1);
  });

  it("moves with the pointer, stops the point's own speed and changes grip with the point", () => {
    const m = chain();
    kick(m, 1, 40, 40);
    hold(m, 1, 210, 120);
    expect([m.vel[2], m.vel[3]]).toEqual([0, 0]);
    expect([...m.gripped]).toEqual([1, 0, 1, 0, 0]);
    hold(m, 1, 230, 90);
    expect([xOf(m, 1), yOf(m, 1)]).toEqual([230, 90]);
    expect([...m.gripped]).toEqual([1, 0, 1, 0, 0]);
    hold(m, 3, 400, 100);
    expect(m.held).toBe(3);
    expect([...m.gripped]).toEqual([0, 0, 1, 0, 0]);
  });

  it("after release everything returns to its place", () => {
    const m = chain();
    hold(m, 0, 160, 180);
    run(m, 1);
    release(m);
    expect(m.held).toBe(-1);
    expect([...m.gripped]).toEqual([0, 0, 0, 0, 0]);
    expect(run(m, 5)).toBe(false);
    expect([xOf(m, 0), yOf(m, 0)]).toEqual([100, 100]);
  });

  it("settle puts everything back at once", () => {
    const m = chain();
    hold(m, 0, 160, 180);
    run(m, 0.5);
    settle(m);
    expect(m.held).toBe(-1);
    expect([...m.off].every((v) => v === 0)).toBe(true);
    expect([...m.vel].every((v) => v === 0)).toBe(true);
    expect([...m.gripped]).toEqual([0, 0, 0, 0, 0]);
    expect(step(m, 1 / 60)).toBe(false);
  });
});

describe("step: when the map counts as resting", () => {
  const one = () => createMotion([{ x: 0, y: 0 }], [[]]);
  it("a shift or a speed above the threshold keeps it moving, on either axis", () => {
    for (const axis of [0, 1]) {
      const shifted = one();
      shifted.off[axis] = 0.2;
      expect(step(shifted, 1 / 60)).toBe(true);
      const back = one();
      back.off[axis] = -0.2;
      expect(step(back, 1 / 60)).toBe(true);
      const fast = one();
      fast.vel[axis] = 2;
      expect(step(fast, 1 / 60)).toBe(true);
      const fastBack = one();
      fastBack.vel[axis] = -2;
      expect(step(fastBack, 1 / 60)).toBe(true);
    }
  });
  it("a shift and a speed below the threshold are snapped to rest", () => {
    const m = one();
    m.off[0] = 0.01;
    m.vel[1] = 0.1;
    expect(step(m, 1 / 60)).toBe(false);
    expect([...m.off, ...m.vel]).toEqual([0, 0, 0, 0]);
  });
  it("a held point keeps the map awake even when nothing else moves", () => {
    const m = one();
    hold(m, 0, 0, 0);
    expect(step(m, 1 / 60)).toBe(true);
  });
});

describe("nearestIndex", () => {
  it("finds the nearest point as drawn now, within reach, among the allowed", () => {
    const m = chain();
    expect(nearestIndex(m, 205, 104, 20, () => true)).toBe(1);
    expect(nearestIndex(m, 250, 100, 20, () => true)).toBe(-1);
    expect(nearestIndex(m, 195, 104, 200, (i) => i !== 1)).toBe(0);
    // exactly at the reach is not within it
    expect(nearestIndex(m, 220, 100, 20, () => true)).toBe(-1);
    hold(m, 3, 205, 104);
    expect(nearestIndex(m, 205, 104, 20, () => true)).toBe(3);
  });
});

describe("tooSlow", () => {
  const frames = (ms: number, n = SAMPLE_FRAMES) => Array.from({ length: n }, () => ms);
  it("does not decide before enough frames", () => {
    expect(tooSlow(frames(50, SAMPLE_FRAMES - 1), 34)).toBe(false);
  });
  it("goes by the limit it is given", () => {
    expect(tooSlow(frames(60), 59)).toBe(true);
    expect(tooSlow(frames(60), 60)).toBe(false);
  });
  it("goes by the typical frame, not by one slow frame", () => {
    expect(tooSlow(frames(16), 34)).toBe(false);
    expect(tooSlow([...frames(16, SAMPLE_FRAMES - 1), 900], 34)).toBe(false);
    expect(tooSlow(frames(34), 34)).toBe(false);
    expect(tooSlow(frames(34.5), 34)).toBe(true);
    expect(tooSlow([900, ...frames(16, 4), ...frames(50, SAMPLE_FRAMES - 5)], 34)).toBe(true);
    // sorted as numbers, not as text: 100 is above 40
    expect(tooSlow([...frames(40, 5), ...frames(100, 7)], 34)).toBe(true);
    expect(tooSlow([...frames(30, 7), ...frames(100, 5)], 34)).toBe(false);
    expect(tooSlow([...frames(9, 7), ...frames(100, 5)], 34)).toBe(false);
  });
});

describe("hoveredSlug", () => {
  it("names the entry under the mouse while its category is shown", () => {
    const slugs = ["a", "b"];
    expect(hoveredSlug(slugs, 1, () => true)).toBe("b");
    expect(hoveredSlug(slugs, 0, () => true)).toBe("a");
    expect(hoveredSlug(slugs, 1, (slug) => slug !== "b")).toBeNull();
    expect(hoveredSlug(slugs, -1, () => true)).toBeNull();
    expect(hoveredSlug(slugs, 7, () => true)).toBeNull();
  });
});
