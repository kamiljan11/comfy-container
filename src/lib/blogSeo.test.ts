import { describe, expect, it } from "vitest";
import type { Post } from "../data/posts";
import {
  blogPostingLd,
  ldJson,
  lengthNotes,
  internalLinks,
  relatedPosts,
  searchTitle,
} from "./blogSeo";
import { sitemapXml } from "./sitemap";

const post = (
  slug: string,
  more: Partial<Post> = {},
  title = "Tytuł",
  seoTitle?: string,
): Post => ({
  slug,
  date: "2026-12-01",
  related: [],
  cover: { src: `/blog/${slug}/cover.webp`, width: 1200, height: 630, alt: { pl: "", en: "" } },
  body: {
    pl: { title, seoTitle, description: "Opis", lead: "", blocks: [] },
    en: { title: "Title", description: "Text", lead: "", blocks: [] },
  },
  ...more,
});

describe("searchTitle", () => {
  it("adds the site's name only when the whole fits in 60 characters", () => {
    expect(searchTitle(post("a", {}, "x".repeat(48)))).toBe(`${"x".repeat(48)} | Kamil Jan`);
    expect(searchTitle(post("a", {}, "x".repeat(49)))).toBe("x".repeat(49));
  });
  it("is in the language of the address", () => {
    expect(searchTitle(post("a"), "en")).toBe("Title | Kamil Jan");
    expect(blogPostingLd(post("a"), "en")).toMatchObject({ headline: "Title", inLanguage: "en" });
  });
  it("prefers the short title", () => {
    expect(searchTitle(post("a", {}, "x".repeat(90), "Krótki"))).toBe("Krótki | Kamil Jan");
  });
});

it("lengthNotes names a text over the advised length and says nothing about a short one", () => {
  expect(lengthNotes(post("a"))).toEqual([]);
  expect(lengthNotes(post("a", {}, "x".repeat(63)))[0]).toMatch(/^search title: 63 characters, 60/);
});

describe("blogPostingLd", () => {
  it("names the picture, both dates and the page", () => {
    expect(blogPostingLd(post("a", { updated: "2026-12-05" }))).toMatchObject({
      "@type": "BlogPosting",
      image: { url: "https://kamiljan.com/blog/a/cover.webp", width: 1200, height: 630 },
      datePublished: "2026-12-01",
      dateModified: "2026-12-05",
      mainEntityOfPage: "https://kamiljan.com/blog/a",
    });
  });
  it("an unchanged post was last changed on the day it came out", () => {
    const ld = blogPostingLd(post("a"));
    expect(ld.dateModified).toBe("2026-12-01");
    expect(ld).not.toHaveProperty("isBasedOn");
  });
  it("a teaser points to the original", () => {
    const external = { url: "https://portal.pl/x", source: "Portal" };
    expect(blogPostingLd(post("a", { external })).isBasedOn).toBe("https://portal.pl/x");
  });
});

describe("relatedPosts", () => {
  it("links both ways, each post once", () => {
    const a = post("a", { related: ["b"] });
    const b = post("b", { related: ["a"] });
    const c = post("c", { related: ["a", "missing"] });
    const slugs = (p: Post) => relatedPosts(p, [a, b, c]).map((x) => x.slug);
    expect(slugs(a)).toEqual(["b", "c"]);
    expect(slugs(b)).toEqual(["a"]);
    expect(slugs(c)).toEqual(["a"]);
  });
});

it("ldJson cannot close the script element it stands in", () => {
  const text = ldJson({ headline: "a</script><b>" });
  expect(text).not.toContain("<");
  expect(JSON.parse(text)).toEqual({ headline: "a</script><b>" });
});

it("internalLinks leaves out other sites and the post itself", () => {
  expect(
    internalLinks(["/claude", "/blog/a#x", "https://kamiljan.com/blog/b", "https://x.pl"], "a"),
  ).toEqual(["/claude", "/blog/b"]);
});

it("sitemapXml lists pages and posts with the day of the last change", () => {
  const xml = sitemapXml(
    [{ path: "/a&b", lastmod: "2026-01-02" }],
    [post("p", { updated: "2026-12-09" }), post("soon", { date: "2026-12-30" })],
    "2026-12-10",
  );
  expect(xml).toContain("<loc>https://kamiljan.com/a&amp;b</loc>\n    <lastmod>2026-01-02<");
  // a premiere to come is not a change of tomorrow, and the list is as new as its newest post
  expect(xml).toContain("<loc>https://kamiljan.com/blog/soon</loc>\n    <lastmod>2026-12-10<");
  expect(xml).toContain("<loc>https://kamiljan.com/blog</loc>\n    <lastmod>2026-12-10<");
  expect(xml).toContain("<loc>https://kamiljan.com/blog/p</loc>\n    <lastmod>2026-12-09<");
});
