import { createFileRoute } from "@tanstack/react-router";
import { POSTS } from "../data/posts";
import { SITE_PAGES } from "../data/sitePages";
import { sitemapXml } from "../lib/sitemap";

/** /sitemap.xml, built from the data, so that a new post cannot be missing from it. */
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(sitemapXml(SITE_PAGES, POSTS, new Date().toISOString().slice(0, 10)), {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=0, s-maxage=3600",
          },
        }),
    },
  },
});
