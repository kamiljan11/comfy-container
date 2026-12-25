import { existsSync, readdirSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { sitemapXml } from "../lib/sitemap";
import { Route } from "../routes/sitemap[.]xml";
import { postsOut } from "../server/blog.server";
import { AREA_SLUGS } from "./areas";
import { POSTS } from "./posts";
import { SERVICE_SLUGS } from "./services";
import { SITE_PAGES } from "./sitePages";

const SITE = "https://kamiljan.com";
const read = (file: string) => readFileSync(`public/${file}`, "utf8");
const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const blog = (addresses: string[]) => addresses.filter((a) => a.startsWith(`${SITE}/blog/`)).sort();
const addresses = (posts: readonly { slug: string }[]) =>
  posts.map((p) => `${SITE}/blog/${p.slug}`).sort();

/** What /sitemap.xml answers at a moment: the route itself, not only the function that writes it. */
function answerAt(moment: string): Promise<Response> {
  vi.setSystemTime(Date.parse(moment));
  const handlers = Route.options.server?.handlers as { GET: () => Response | Promise<Response> };
  return Promise.resolve(handlers.GET());
}

describe("what search engines are told about", () => {
  afterEach(() => vi.useRealTimers());

  it("lists every page of the menus, the services and the areas, each once", async () => {
    const listed = locs(await (await answerAt("2026-12-24T12:00:00Z")).text());
    const pages = [
      ...["uslugi", "obszary", "case-studies", "blog", "kurs", "slowniczek", "ksiazki"],
      ...["o-mnie", "cv", "claude", "kontakt"],
      ...SERVICE_SLUGS.map((s) => `uslugi/${s}`),
      ...AREA_SLUGS.map((s) => `obszary/${s}`),
    ];
    expect(pages.filter((p) => !listed.includes(`${SITE}/${p}`))).toEqual([]);
    expect(new Set(listed).size).toBe(listed.length);
  });

  it("lists exactly the blog posts that exist on the day it is asked", async () => {
    // midnight in Poland on the date of every post: the day before without it, that day with it
    for (const { slug, date, early } of POSTS) {
      const noon = Date.parse(`${date}T12:00:00Z`);
      const before = new Date(noon - 86_400_000).toISOString();
      const there = blog(locs(await (await answerAt(`${date}T12:00:00Z`)).text()));
      expect(there).toEqual(addresses(postsOut(date)));
      expect(there).toContain(`${SITE}/blog/${slug}`);
      const notYet = blog(locs(await (await answerAt(before)).text()));
      expect(notYet.includes(`${SITE}/blog/${slug}`), slug).toBe(Boolean(early));
    }
  });

  it("leaves no copy at Vercel that would name a new post late", async () => {
    const res = await answerAt("2026-12-24T12:00:00Z");
    expect(res.headers.get("content-type")).toBe("application/xml; charset=utf-8");
    expect(res.headers.get("cache-control")).not.toMatch(/s-maxage|stale/);
    // a file in public/ is served before any route
    expect(existsSync("public/sitemap.xml")).toBe(false);
  });

  it("says when a post last changed, never a day that is still to come", () => {
    const xml = sitemapXml(
      [{ path: "/x?a=1&b=2", lastmod: "2026-01-01" }],
      [
        { ...POSTS[0], slug: "old", date: "2026-05-01" },
        { ...POSTS[0], slug: "dated-ahead", date: "2026-12-30" },
      ],
      "2026-12-24",
    );
    const rows = [...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)</g)].map((m) =>
      m.slice(1),
    );
    expect(rows).toEqual([
      [`${SITE}/x?a=1&amp;b=2`, "2026-01-01"],
      [`${SITE}/blog`, "2026-12-24"],
      [`${SITE}/blog/old`, "2026-05-01"],
      [`${SITE}/blog/dated-ahead`, "2026-12-24"],
    ]);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset ')).toBe(true);
  });

  it("knows the fixed pages by their address and the day they changed", () => {
    for (const p of SITE_PAGES) {
      expect(p.path).toMatch(/^\/[\w./-]*$/);
      expect(new Date(p.lastmod).toISOString().slice(0, 10), p.path).toBe(p.lastmod);
    }
  });

  it("lists exactly the dictionary entries that exist", () => {
    const entries = readdirSync("src/content/slowniczek/hasla")
      .filter((f) => f.endsWith(".json"))
      .map((f) => `${SITE}/slowniczek/${f.slice(0, -5)}`)
      .sort();
    expect(locs(read("sitemap-slowniczek.xml"))).toEqual(entries);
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
