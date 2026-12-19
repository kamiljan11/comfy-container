import { describe, expect, it } from "vitest";
import { dancerMode, danceSpot, PORTAL_MS } from "./dancerTrip";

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
  it("dances under the left column on a wide screen, centred on a phone", () => {
    expect(danceSpot({ width: 1000, height: 700 }, false)).toEqual({ x: 250, y: 676 });
    expect(danceSpot({ width: 375, height: 900 }, true)).toEqual({ x: 187.5, y: 876 });
  });
  it("never above the hero's top, even in a tiny hero", () => {
    expect(danceSpot({ width: 300, height: 10 }, true).y).toBe(0);
  });
});
