import { createFileRoute } from "@tanstack/react-router";
import { SITE_PAGES } from "../data/sitePages";
import { sitemapXml } from "../lib/sitemap";
import { postsOut, today } from "../server/blog.server";

/**
 * /sitemap.xml, built from the data at every request, so that a post dated ahead is named from its
 * day on. No `s-maxage`: a copy kept by Vercel would name it up to that much later (ADR 0021).
 */
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        const day = today();
        return new Response(sitemapXml(SITE_PAGES, postsOut(day), day), {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=0, must-revalidate",
          },
        });
      },
    },
  },
});
