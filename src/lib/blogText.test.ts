import { describe, expect, it } from "vitest";
import type { Block, Post, PostBody } from "../data/posts";
import {
  claimNumbers,
  copiedShare,
  copySources,
  editableText,
  links,
  placesToExplain,
  plainText,
  readerText,
  sitePath,
} from "./blogText";

const body = (blocks: Block[]): PostBody => ({ title: "T", description: "D", lead: "L", blocks });

describe("plainText", () => {
  it("is what a reader sees: no link addresses, no markup, no code", () => {
    const b = body([
      { t: "h2", id: "x", text: "Head" },
      { t: "p", text: "See [the page](https://a.pl/x) and **bold** `code`." },
      { t: "code", code: "git clone 99" },
      { t: "list", items: ["one", "two"] },
    ]);
    expect(plainText(b)).toBe("T\nD\nL\nHead\nSee the page and bold code.\none\ntwo");
    // the cold reader sees the code too, where it stands
    expect(readerText(b)).toBe(
      "T\nD\nL\nHead\nSee the page and bold code.\n[a box with text to copy] git clone 99\none\ntwo",
    );
  });
});

describe("claimNumbers", () => {
  it.each([
    ["3 rzeczy i 5 pytań", []],
    ["5% firm, 3 mln zł, 5 razy więcej", ["5", "3", "5"]],
    ["1 500 zł i 1500 zł", ["1500", "1500"]],
    ["w 2026 r. ponad 3,2 mln", ["2026", "3.2"]],
    ["[link](https://a.pl/2024/11) bez liczby", []],
    ["3 miliony osób, 5 miliardów, 7 procent", ["3", "5", "7"]],
    ["1.500 i 1,500 to nie 1,5", ["1500", "1500", "1.5"]],
    ["it costs $5, 6 dollars or € 7", ["5", "6", "7"]],
    ["Microsoft 365 ma 12 aplikacji", ["12"]],
    ["od 10, 20 i 30", ["10", "20", "30"]],
  ])("%s", (text, want) => {
    expect(claimNumbers(text)).toEqual(want);
  });
});

describe("copiedShare", () => {
  const a = "one two three four five six seven eight nine ten eleven twelve";
  it("is 1 for a copy, also inside a longer text, and 0 for other words", () => {
    expect(copiedShare(a, a)).toBe(1);
    expect(copiedShare(a, `before ${a.toUpperCase()}, after it all`)).toBe(1);
    expect(copiedShare(a, "something else entirely with other words in every place of it")).toBe(0);
  });
  it("is 0 when there is nothing to compare", () => {
    expect(copiedShare("", a)).toBe(0);
  });
});

describe("links", () => {
  it("lists them in order", () => {
    const b = body([{ t: "list", items: ["[a](/x) [b](https://b.pl)"] }]);
    expect(links(b)).toEqual(["/x", "https://b.pl"]);
  });
  it.each([
    ["/claude?utm=1", "/claude"],
    ["/case-studies#a", "/case-studies#a"],
    ["https://kamiljan.com/claude?utm_source=y&b=1", "/claude"],
    ["https://kamiljan.com", "/"],
    ["https://kamiljan.com.evil.pl/x", null],
    ["//evil.pl/x", null],
    ["https://github.com/kamiljan11", null],
  ])("sitePath(%s)", (href, want) => {
    expect(sitePath(href)).toBe(want);
  });
});

describe("copySources", () => {
  it("names the guest article and each film once", () => {
    const video: Block = { t: "youtube", id: "abcdefghijk", title: "t", poster: "/blog/x.webp" };
    const post: Post = {
      slug: "s",
      date: "2026-01-01",
      related: [],
      external: { url: "https://a.pl/x", source: "A" },
      cover: { src: "", width: 1, height: 1, alt: { pl: "", en: "" } },
      body: { pl: body([video]), en: body([video]) },
    };
    expect(copySources(post)).toEqual(["https://a.pl/x", "youtube:abcdefghijk"]);
  });
});

describe("placesToExplain", () => {
  const picture: Block = {
    t: "img",
    src: "/x.webp",
    alt: "Karta RAG",
    caption: "RAG",
    width: 1,
    height: 1,
  };
  const b = body([
    { t: "p", text: "Before the picture." },
    picture,
    { t: "h2", id: "h", text: "Head" },
    { t: "p", text: "After the picture, MCP is a cable." },
    { t: "p", text: "MCP again." },
  ]);
  it("a term of the text: the first paragraph that has it, in any case of letters", () => {
    expect(placesToExplain(b, "mcp")).toBe("After the picture, MCP is a cable.");
  });
  it("a term of a picture: the paragraphs beside it", () => {
    expect(placesToExplain(b, "RAG")).toBe(
      "Before the picture.\nAfter the picture, MCP is a cable.",
    );
  });
  it("a short term is a word, not letters inside another word", () => {
    const mail = body([
      { t: "p", text: "Wklejasz maila od klienta." },
      { t: "p", text: "AI, czyli program." },
    ]);
    expect(placesToExplain(mail, "AI")).toBe("AI, czyli program.");
    expect(placesToExplain(mail, "c.y")).toBe("");
  });
  it("nothing for a word that is not there", () => {
    expect(placesToExplain(b, "zzz")).toBe("");
  });
});

it("editableText changes with an address or the original, not with the picture on the card", () => {
  const make = (text: string, more: Partial<Post> = {}): Post => ({
    slug: "s",
    date: "2026-01-01",
    related: [],
    cover: { src: "/c.webp", width: 1, height: 1, alt: { pl: "a", en: "b" } },
    body: { pl: body([{ t: "p", text }]), en: body([]) },
    ...more,
  });
  const old = editableText(make("[a](https://a.pl)"), "pl");
  expect(editableText(make("[a](https://b.pl)"), "pl")).not.toBe(old);
  const cover = { src: "/d.webp", width: 1, height: 1, alt: { pl: "c", en: "d" } };
  expect(editableText(make("[a](https://a.pl)", { cover }), "pl")).toBe(old);
  const external = { url: "https://x.pl", source: "X" };
  expect(editableText(make("[a](https://a.pl)", { external }), "pl")).not.toBe(old);
});
