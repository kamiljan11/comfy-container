import { describe, expect, it } from "vitest";
import {
  INTRO_GATE_SCRIPT,
  INTRO_SEEN_KEY,
  INTRO_SKIP_ATTR,
  markIntroSeen,
  shouldSkipIntro,
} from "./kursIntroGate";

function memory() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
}
const fresh = { reducedMotion: false, hash: "" };

describe("shouldSkipIntro", () => {
  it("plays the intro on the first visit of a session", () => {
    expect(shouldSkipIntro({ ...fresh, storage: memory() })).toBe(false);
  });

  it("skips it once it has played in this session", () => {
    const storage = memory();
    markIntroSeen(storage);
    expect(storage.getItem(INTRO_SEEN_KEY)).toBe("1");
    expect(shouldSkipIntro({ ...fresh, storage })).toBe(true);
  });

  it("skips it with reduced motion or on a link to a section", () => {
    expect(shouldSkipIntro({ ...fresh, reducedMotion: true, storage: memory() })).toBe(true);
    expect(shouldSkipIntro({ ...fresh, hash: "#zapis", storage: memory() })).toBe(true);
  });

  it("plays it when storage is missing or blocked, and marking never throws", () => {
    const blocked = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("SecurityError");
      },
    };
    expect(shouldSkipIntro({ ...fresh, storage: null })).toBe(false);
    expect(shouldSkipIntro({ ...fresh, storage: blocked })).toBe(false);
    expect(() => markIntroSeen(blocked)).not.toThrow();
    expect(() => markIntroSeen(null)).not.toThrow();
  });
});

describe("INTRO_GATE_SCRIPT", () => {
  it("checks the same key and sets the attribute kurs.css reads", () => {
    expect(INTRO_GATE_SCRIPT).toContain(`"${INTRO_SEEN_KEY}"`);
    expect(INTRO_GATE_SCRIPT).toContain(`"${INTRO_SKIP_ATTR}","skip"`);
    expect(INTRO_GATE_SCRIPT).toContain("prefers-reduced-motion: reduce");
    expect(INTRO_GATE_SCRIPT).toContain("location.hash");
  });
});
