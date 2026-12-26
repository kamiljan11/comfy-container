import { describe, expect, it } from "vitest";
import { ALL, kindsOf, ofKind } from "./blogList";

const card = (slug: string, film = false, source?: string) => ({
  slug,
  film,
  ...(source ? { external: { source } } : {}),
});
const posts = [card("a", true), card("b", false, "X.pl"), card("c"), card("d", false, "Y.pl")];

describe("kindsOf", () => {
  it("offers a film and every outlet found in the data", () => {
    expect(kindsOf(posts)).toEqual([ALL, "film", "X.pl", "Y.pl"]);
  });
  it("offers nothing that would show no post or all of them", () => {
    expect(kindsOf([card("a", true), card("b", true)])).toEqual([ALL]);
    expect(kindsOf([])).toEqual([ALL]);
  });
});

describe("ofKind", () => {
  const slugs = (kind: string) => ofKind(posts, kind).map((p) => p.slug);
  it("keeps the order of the list", () => {
    expect(slugs(ALL)).toEqual(["a", "b", "c", "d"]);
    expect(slugs("film")).toEqual(["a"]);
    expect(slugs("X.pl")).toEqual(["b"]);
    expect(slugs("gone.pl")).toEqual([]);
  });
});
