// The books' own sitemap, the title page and every chapter of both: node scripts/books/sitemap.mjs
// Run after a chapter gets another title; src/lib/reader/sitemap.test.ts fails when it was forgotten.
import { readFileSync, writeFileSync } from "node:fs";
import { bookSitemap } from "../../src/lib/reader/sitemap.ts";

const root = new URL("../../", import.meta.url);
const book = (key) => JSON.parse(readFileSync(new URL(`src/data/books/${key}.json`, root), "utf8"));
const xml = bookSitemap([book("short"), book("full")]);
writeFileSync(new URL("public/sitemap-ksiazki.xml", root), xml);
console.log(`public/sitemap-ksiazki.xml: ${String(xml.match(/<loc>/g).length)} addresses`);
