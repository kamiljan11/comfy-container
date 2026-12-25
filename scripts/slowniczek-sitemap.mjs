// The dictionary's own sitemap, one address per entry file: node scripts/slowniczek-sitemap.mjs
// Run after adding or removing an entry; src/data/sitemapXml.test.ts fails when it was forgotten.
import { readdirSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const slugs = readdirSync(new URL("src/content/slowniczek/hasla/", root))
  .filter((f) => f.endsWith(".json"))
  .map((f) => f.slice(0, -5))
  .sort();
const urls = slugs.map((s) => `  <url><loc>https://kamiljan.com/slowniczek/${s}</loc></url>`);
writeFileSync(
  new URL("public/sitemap-slowniczek.xml", root),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
);
console.log(`public/sitemap-slowniczek.xml: ${String(slugs.length)} entries`);
