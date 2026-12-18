import { describe, expect, it } from "vitest";
import {
  activeAt,
  DEFAULT_TIMING,
  drawSchedule,
  progressAt,
  type DrawTiming,
} from "./drawSchedule";

const timing: DrawTiming = {
  strokePxPerS: 1000,
  msPerChar: 20,
  revealMs: 300,
  gapMs: 10,
  minMs: 50,
  maxMs: 500,
};

describe("drawSchedule", () => {
  it("draws one mark after another, timed by length, letters or a fixed reveal", () => {
    const { slots, total } = drawSchedule(
      [
        { kind: "stroke", size: 200, order: 0 }, // 200 ms
        { kind: "text", size: 5, order: 0 }, // 100 ms
        { kind: "reveal", size: 0, order: 0 }, // 300 ms
      ],
      timing,
    );
    expect(slots).toEqual([
      { start: 0, end: 200 },
      { start: 210, end: 310 },
      { start: 320, end: 620 },
    ]);
    expect(total).toBe(620);
  });

  it("draws lower orders first and keeps page order within one order", () => {
    const { slots } = drawSchedule(
      [
        { kind: "text", size: 5, order: 2 },
        { kind: "text", size: 5, order: 1 },
        { kind: "text", size: 5, order: 1 },
      ],
      timing,
    );
    expect(slots[1].start).toBe(0);
    expect(slots[2].start).toBe(110);
    expect(slots[0].start).toBe(220);
  });

  it("keeps each mark between the shortest and the longest time", () => {
    const { slots } = drawSchedule(
      [
        { kind: "stroke", size: 1, order: 0 },
        { kind: "stroke", size: 99999, order: 0 },
      ],
      timing,
    );
    expect(slots[0].end - slots[0].start).toBe(50);
    expect(slots[1].end - slots[1].start).toBe(500);
  });

  it("is empty with nothing to draw, and has sane defaults", () => {
    expect(drawSchedule([])).toEqual({ slots: [], total: 0 });
    expect(drawSchedule([{ kind: "reveal", size: 0, order: 0 }]).total).toBe(
      DEFAULT_TIMING.revealMs,
    );
  });
});

describe("progressAt / activeAt", () => {
  const slots = [
    { start: 0, end: 100 },
    { start: 110, end: 210 },
  ];
  it("is 0 before a slot, 1 after, linear inside", () => {
    expect(progressAt(slots[1], 50)).toBe(0);
    expect(progressAt(slots[1], 160)).toBe(0.5);
    expect(progressAt(slots[1], 500)).toBe(1);
  });
  it("names the mark in progress, none in a gap or after the end", () => {
    expect(activeAt(slots, 0)).toBe(0);
    expect(activeAt(slots, 105)).toBe(-1);
    expect(activeAt(slots, 150)).toBe(1);
    expect(activeAt(slots, 999)).toBe(-1);
  });
});
