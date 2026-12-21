import { describe, expect, it } from "vitest";
import { pageMeta } from "./seo";

const find = (tags: ReturnType<typeof pageMeta>, key: string) =>
  tags.find((t) => ("property" in t && t.property === key) || ("name" in t && t.name === key));

describe("pageMeta", () => {
  it("gives share previews the page's own title, description and url", () => {
    const tags = pageMeta({ title: "T", description: "D", url: "https://kamiljan.com/x" });
    expect(tags[0]).toEqual({ title: "T" });
    expect(find(tags, "og:title")).toEqual({ property: "og:title", content: "T" });
    expect(find(tags, "twitter:title")).toEqual({ name: "twitter:title", content: "T" });
    expect(find(tags, "og:description")).toEqual({ property: "og:description", content: "D" });
    expect(find(tags, "twitter:description")).toEqual({
      name: "twitter:description",
      content: "D",
    });
    expect(find(tags, "og:url")).toEqual({ property: "og:url", content: "https://kamiljan.com/x" });
  });

  it("sets og:locale only when asked, so English pages keep the root default", () => {
    expect(find(pageMeta({ title: "T", description: "D", url: "u" }), "og:locale")).toBeUndefined();
    expect(
      find(pageMeta({ title: "T", description: "D", url: "u", locale: "pl_PL" }), "og:locale"),
    ).toEqual({ property: "og:locale", content: "pl_PL" });
  });

  it("gives a page its own share picture when it has one, else the root's stays", () => {
    const own = pageMeta({
      title: "T",
      description: "D",
      url: "u",
      image: "https://kamiljan.com/og/kurs.png",
    });
    expect(find(own, "og:image")).toEqual({
      property: "og:image",
      content: "https://kamiljan.com/og/kurs.png",
    });
    expect(find(own, "twitter:image")).toEqual({
      name: "twitter:image",
      content: "https://kamiljan.com/og/kurs.png",
    });
    expect(find(own, "og:image:width")).toEqual({ property: "og:image:width", content: "1200" });
    expect(find(own, "og:image:height")).toEqual({ property: "og:image:height", content: "630" });
    // the picture is a screenshot full of text: say what it shows
    expect(find(own, "og:image:alt")).toEqual({
      property: "og:image:alt",
      content: "Screenshot: T",
    });
    expect(find(own, "twitter:image:alt")).toEqual({
      name: "twitter:image:alt",
      content: "Screenshot: T",
    });
    // a drawn card (not a screenshot) says what it shows
    const card = pageMeta({
      title: "T",
      description: "D",
      url: "u",
      image: "i",
      imageAlt: "RAG: x",
    });
    expect(find(card, "og:image:alt")).toEqual({ property: "og:image:alt", content: "RAG: x" });
    expect(find(card, "twitter:image:alt")).toEqual({
      name: "twitter:image:alt",
      content: "RAG: x",
    });
    const none = pageMeta({ title: "T", description: "D", url: "u" });
    expect(find(none, "og:image")).toBeUndefined();
    expect(find(none, "twitter:image")).toBeUndefined();
  });
});
