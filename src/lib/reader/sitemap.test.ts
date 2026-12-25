import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import full from "../../data/books/full.json";
import short from "../../data/books/short.json";
import type { Book } from "../books/model";
import { bookSitemap } from "./sitemap";

it("tells search engines about every chapter that exists, and only about those", () => {
  const xml = bookSitemap([short as Book, full as Book]);
  expect(readFileSync("public/sitemap-ksiazki.xml", "utf8")).toBe(xml);
  expect(xml.match(/<loc>/g)).toHaveLength(2 + short.chapters.length + full.chapters.length);
  expect(xml).not.toContain("/opening<");
});

it("is named in robots.txt", () => {
  expect(readFileSync("public/robots.txt", "utf8")).toContain(
    "Sitemap: https://kamiljan.com/sitemap-ksiazki.xml",
  );
});
