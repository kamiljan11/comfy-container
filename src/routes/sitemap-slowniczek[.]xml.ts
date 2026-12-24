import { createFileRoute } from "@tanstack/react-router";
import { dictionarySitemap } from "../lib/slowniczek/sitemap";

/** /sitemap-slowniczek.xml, built from the entries, so that a new word cannot be missing from it. */
export const Route = createFileRoute("/sitemap-slowniczek.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { ENTRIES } = await import("../content/slowniczek");
        return new Response(dictionarySitemap(ENTRIES.map((e) => e.slug)), {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=0, s-maxage=3600",
          },
        });
      },
    },
  },
});
