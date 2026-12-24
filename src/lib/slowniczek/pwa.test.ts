import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { installMode, isIos, PRECACHE_MAX, precacheUrls } from "./pwa";

describe("precacheUrls", () => {
  it("keeps the start page, the map and every entry while the dictionary is small", () => {
    expect(precacheUrls(["api", "rag"])).toEqual([
      "/slowniczek",
      "/slowniczek/spis",
      "/slowniczek/mapa",
      "/slowniczek/api",
      "/slowniczek/rag",
    ]);
  });
  it("keeps only the start page and the map once there are too many entries", () => {
    const many = Array.from({ length: PRECACHE_MAX + 1 }, (_, i) => `s${i}`);
    expect(precacheUrls(many)).toEqual(["/slowniczek", "/slowniczek/spis", "/slowniczek/mapa"]);
  });
});

describe("service worker", () => {
  it("caps the precache at the same number as the page", () => {
    const sw = readFileSync(new URL("../../../public/slowniczek-sw.js", import.meta.url), "utf8");
    expect(sw).toContain(`const PRECACHE_MAX = ${PRECACHE_MAX};`);
  });
  it("leaves room for the start page, the A-Z index and the map next to a full set of entries", () => {
    const sw = readFileSync(new URL("../../../public/slowniczek-sw.js", import.meta.url), "utf8");
    const full = Array.from({ length: PRECACHE_MAX }, (_, i) => `s${i}`);
    expect(precacheUrls(full)).toHaveLength(PRECACHE_MAX + 3);
    expect(sw).toContain(".slice(0, PRECACHE_MAX + 3)");
  });
});

describe("installMode", () => {
  it("android/chrome with the install event -> the browser dialog", () => {
    expect(installMode({ standalone: false, hasPrompt: true, ios: false })).toBe("prompt");
  });
  it("iPhone Safari -> the Share steps", () => {
    expect(installMode({ standalone: false, hasPrompt: false, ios: true })).toBe("ios");
  });
  it("already installed -> no button, even with an event", () => {
    expect(installMode({ standalone: true, hasPrompt: true, ios: false })).toBe("none");
    expect(installMode({ standalone: true, hasPrompt: false, ios: true })).toBe("none");
  });
  it("no install event (Firefox, a refused dialog) -> the steps through the menu", () => {
    expect(installMode({ standalone: false, hasPrompt: false, ios: false })).toBe("menu");
  });
});

describe("isIos", () => {
  it("knows iPhone, and iPad that reports a touch Mac", () => {
    expect(isIos("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", "iPhone", 5)).toBe(true);
    expect(isIos("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", "MacIntel", 5)).toBe(true);
    expect(isIos("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", "MacIntel", 0)).toBe(false);
    expect(isIos("Mozilla/5.0 (Linux; Android 15; Pixel 7)", "Linux armv8l", 5)).toBe(false);
  });
});
