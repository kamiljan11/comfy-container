import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * The router keeps `loader` and `head` of every route in the one file that all pages download. An import of
 * the dictionary entries at the top of a route that uses them there adds 1.7 MB to every page of the site.
 */
describe("the dictionary stays out of the file every page downloads", () => {
  const dir = new URL("../../routes/", import.meta.url);
  const routes = readdirSync(dir).filter((f) => f.endsWith(".tsx"));

  it.each(routes)("%s does not import the entries at the top", (route) => {
    const source = readFileSync(new URL(encodeURIComponent(route), dir), "utf8");
    expect(source).not.toMatch(/^import [^;]*content\/slowniczek(\/enEntries)?"/m);
  });
});
