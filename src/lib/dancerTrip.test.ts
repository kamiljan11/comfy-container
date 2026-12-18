import { describe, expect, it } from "vitest";
import { dancerMode, PORTAL_MS } from "./dancerTrip";

const scene = { sinceWin: PORTAL_MS + 1, rewinding: false, endLit: false, heroInView: false };

describe("dancerMode", () => {
  it("first they jump out of the portal, whatever the page does", () => {
    expect(dancerMode({ ...scene, sinceWin: 0, rewinding: true, endLit: true })).toBe("portal");
    expect(dancerMode({ ...scene, sinceWin: PORTAL_MS - 1 })).toBe("portal");
  });
  it("then they go along down the page", () => {
    expect(dancerMode(scene)).toBe("follow");
  });
  it("at the end they party with the robot at the signup button", () => {
    expect(dancerMode({ ...scene, endLit: true })).toBe("party");
  });
  it("running back up they flee ahead of the eating robot, also from the party", () => {
    expect(dancerMode({ ...scene, rewinding: true })).toBe("flee");
    expect(dancerMode({ ...scene, rewinding: true, endLit: true })).toBe("flee");
  });
  it("at the top of the page they are home", () => {
    expect(dancerMode({ ...scene, heroInView: true })).toBe("home");
    expect(dancerMode({ ...scene, heroInView: true, rewinding: true })).toBe("home");
  });
});
