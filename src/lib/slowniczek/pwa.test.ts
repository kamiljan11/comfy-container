import { describe, expect, it } from "vitest";
import { PRECACHE_MAX, precacheUrls } from "./pwa";

describe("precacheUrls", () => {
  it("keeps the start page and every entry while the dictionary is small", () => {
    expect(precacheUrls(["api", "rag"])).toEqual([
      "/slowniczek",
      "/slowniczek/api",
      "/slowniczek/rag",
    ]);
  });
  it("keeps only the start page once there are too many entries", () => {
    const many = Array.from({ length: PRECACHE_MAX + 1 }, (_, i) => `s${i}`);
    expect(precacheUrls(many)).toEqual(["/slowniczek"]);
  });
});
