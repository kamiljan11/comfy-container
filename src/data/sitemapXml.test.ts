import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AREA_SLUGS } from "./areas";
import { POSTS } from "./posts";
import { SERVICE_SLUGS } from "./services";

const SITE = "https://kamiljan.com";
const read = (file: string) => readFileSync(`public/${file}`, "utf8");
const locs = (file: string) => [...read(file).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

describe("what search engines are told about", () => {
  it("lists every page of the menus, the services and the areas", () => {
    const listed = new Set(locs("sitemap.xml"));
    const pages = [
      ...["uslugi", "obszary", "case-studies", "blog", "kurs", "slowniczek", "ksiazki"],
      ...["o-mnie", "cv", "claude", "kontakt"],
      ...SERVICE_SLUGS.map((s) => `uslugi/${s}`),
      ...AREA_SLUGS.map((s) => `obszary/${s}`),
    ];
    expect(pages.filter((p) => !listed.has(`${SITE}/${p}`))).toEqual([]);
  });

  it("lists exactly the blog posts that exist", () => {
    const listed = locs("sitemap.xml").filter((loc) => loc.startsWith(`${SITE}/blog/`));
    expect(listed.sort()).toEqual(POSTS.map((post) => `${SITE}/blog/${post.slug}`).sort());
  });

  it("lists exactly the dictionary entries that exist", () => {
    const entries = readdirSync("src/content/slowniczek/hasla")
      .filter((f) => f.endsWith(".json"))
      .map((f) => `${SITE}/slowniczek/${f.slice(0, -5)}`)
      .sort();
    expect(locs("sitemap-slowniczek.xml")).toEqual(entries);
  });

  it("names both sitemaps in robots.txt", () => {
    expect(read("robots.txt")).toContain(`Sitemap: ${SITE}/sitemap.xml`);
    expect(read("robots.txt")).toContain(`Sitemap: ${SITE}/sitemap-slowniczek.xml`);
  });
});

describe("share pictures", () => {
  it("has one for every service and area page", () => {
    const files = [
      ...["uslugi", "obszary", "kontakt", "o-mnie", "cv"],
      ...SERVICE_SLUGS.map((s) => `uslugi-${s}`),
      ...AREA_SLUGS.map((s) => `obszary-${s}`),
    ].map((n) => `public/og/${n}.jpg`);
    expect(files.filter((f) => !existsSync(f))).toEqual([]);
  });
});
