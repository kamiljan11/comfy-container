import type { Post } from "../data/posts";
import { SITE, modified, postUrl } from "./blogSeo";

const escapeXml = (s: string): string =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c] ?? c,
  );

/** sitemap.xml: the fixed pages, the list of posts (as new as its newest post), then every blog post. No changefreq or priority: Google ignores both. */
export function sitemapXml(
  pages: readonly { path: string; lastmod: string }[],
  posts: readonly Pick<Post, "slug" | "date" | "updated">[],
  today: string,
): string {
  // a post may carry the day of a premiere that is still to come: the last change is never in the future
  const changed = (p: Pick<Post, "date" | "updated">) =>
    modified(p) < today ? modified(p) : today;
  const entries = [
    ...pages.map((p) => ({ loc: SITE + p.path, lastmod: p.lastmod })),
    { loc: `${SITE}/blog`, lastmod: posts.map(changed).sort().at(-1) ?? "" },
    ...posts.map((p) => ({ loc: postUrl(p.slug), lastmod: changed(p) })),
  ];
  const urls = entries.map(
    (e) =>
      `  <url>\n    <loc>${escapeXml(e.loc)}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n  </url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
}
