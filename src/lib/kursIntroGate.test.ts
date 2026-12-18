import { describe, expect, it } from "vitest";
import { INTRO_GATE_SCRIPT, INTRO_SKIP_ATTR, shouldSkipIntro, startsAtTop } from "./kursIntroGate";

const fresh = { reducedMotion: false, hash: "" };

describe("shouldSkipIntro", () => {
  it("plays the intro on every load", () => {
    expect(shouldSkipIntro(fresh)).toBe(false);
  });

  it("skips it with reduced motion or on a link to a section", () => {
    expect(shouldSkipIntro({ ...fresh, reducedMotion: true })).toBe(true);
    expect(shouldSkipIntro({ ...fresh, hash: "#zapis" })).toBe(true);
  });
});

describe("startsAtTop", () => {
  it("a load or reload without a #hash starts at the top", () => {
    expect(startsAtTop({ hash: "", firstMount: true })).toBe(true);
  });
  it("a #hash link keeps its section", () => {
    expect(startsAtTop({ hash: "#zapis", firstMount: true })).toBe(false);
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
});
