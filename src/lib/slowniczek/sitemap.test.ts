import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ENTRIES } from "../../content/slowniczek";
import { HELD_BACK, dictionarySitemap } from "./sitemap";

const root = (...p: string[]) => join(process.cwd(), ...p);
const files = readdirSync(root("src/content/slowniczek/hasla")).map((f) =>
  f.replace(/\.json$/, ""),
);

describe("/sitemap-slowniczek.xml", () => {
  const xml = dictionarySitemap(ENTRIES.map((e) => e.slug));
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

  it("names every entry file that is not held back once, and the pages around them", () => {
    const pages = ["", "/spis", "/mapa"].map((p) => `https://kamiljan.com/slowniczek${p}`);
    const entries = files
      .filter((s) => !Object.hasOwn(HELD_BACK, s))
      .map((s) => `https://kamiljan.com/slowniczek/${s}`);
    expect([...locs].sort()).toEqual([...pages, ...entries].sort());
  });

  it("holds back only entries that exist", () => {
    expect(Object.keys(HELD_BACK).filter((s) => !files.includes(s))).toEqual([]);
  });

  it("is named in robots.txt, next to the site's own", () => {
    const robots = readFileSync(root("public/robots.txt"), "utf8");
    expect(robots).toContain("Sitemap: https://kamiljan.com/sitemap.xml");
    expect(robots).toContain("Sitemap: https://kamiljan.com/sitemap-slowniczek.xml");
  });

  it("no entry has the address of a page of the dictionary", () => {
    const pages = readdirSync(root("src/routes")).flatMap((f) => {
      const m = /^slowniczek\.([a-z]+)\.tsx$/.exec(f);
      return m ? [m[1]] : [];
    });
    expect(pages).toContain("spis");
    expect(files.filter((s) => pages.includes(s))).toEqual([]);
  });
});
