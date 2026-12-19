import { describe, expect, it } from "vitest";
import {
  dancerMode,
  danceSpot,
  fanfare,
  FANFARE_FLIGHT_MS,
  FANFARE_TONES,
  PORTAL_MS,
} from "./dancerTrip";

describe("dancerMode", () => {
  it("first it jumps out of the portal", () => {
    expect(dancerMode(0)).toBe("portal");
    expect(dancerMode(PORTAL_MS - 1)).toBe("portal");
  });
  it("then it stays home in the hero, whatever the page does", () => {
    expect(dancerMode(PORTAL_MS)).toBe("home");
    expect(dancerMode(10 * 60_000)).toBe("home");
  });
});

describe("danceSpot", () => {
  it("stands on top of the x-ray badge, centred, when there is one", () => {
    // Kamil 2026-12-19: it dances on the box that set the bug-hunt task
    expect(
      danceSpot({ width: 1000, height: 700 }, false, { left: 40, top: 520, width: 300 }),
    ).toEqual({ x: 190, y: 520 });
    expect(
      danceSpot({ width: 375, height: 900 }, true, { left: 20, top: 610, width: 280 }),
    ).toEqual({
      x: 160,
      y: 610,
    });
  });
  it("a badge with no width (hidden) falls back to the old spot", () => {
    expect(danceSpot({ width: 1000, height: 700 }, false, { left: 0, top: 0, width: 0 })).toEqual({
      x: 250,
      y: 676,
    });
  });
  it("dances under the left column on a wide screen, centred on a phone", () => {
    expect(danceSpot({ width: 1000, height: 700 }, false)).toEqual({ x: 250, y: 676 });
    expect(danceSpot({ width: 375, height: 900 }, true)).toEqual({ x: 187.5, y: 876 });
  });
  it("never above the hero's top, even in a tiny hero", () => {
    expect(danceSpot({ width: 300, height: 10 }, true).y).toBe(0);
  });
});

describe("fanfare", () => {
  const burst = fanfare(24);
  it("fires the same number of pieces from each claw", () => {
    expect(burst).toHaveLength(24);
    expect(burst.filter((s) => s.side === -1)).toHaveLength(12);
    expect(burst.filter((s) => s.side === 1)).toHaveLength(12);
  });
  it("shoots up and outwards from the claw that fires it", () => {
    for (const s of burst) {
      expect(s.y).toBeLessThan(0);
      expect(Math.sign(s.x)).toBe(s.side);
    }
  });
  it("is over before the crab leaves the portal, so it never trails it to its spot", () => {
    for (const s of burst) expect(s.delay + FANFARE_FLIGHT_MS).toBeLessThanOrEqual(PORTAL_MS);
  });
  it("uses every colour and is the same burst every time", () => {
    expect(new Set(burst.map((s) => s.tone)).size).toBe(FANFARE_TONES);
    expect(fanfare(24)).toEqual(burst);
  });
  it("fires nothing for no pieces", () => {
    expect(fanfare(0)).toEqual([]);
  });
});
