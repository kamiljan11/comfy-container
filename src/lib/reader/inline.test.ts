import { describe, expect, it } from "vitest";
import { leadingMark, linkAddresses, linkNames, parseInline } from "./inline";

const text = (t: string) => ({ kind: "text", text: t });

describe("parseInline", () => {
  it("reads em, strong, links and marks, also inside each other", () => {
    expect(parseInline("a *b* **c** [d *e*](https://x.org/?a=1) [[think]]!")).toEqual([
      text("a "),
      { kind: "em", children: [text("b")] },
      text(" "),
      { kind: "strong", children: [text("c")] },
      text(" "),
      {
        kind: "link",
        href: "https://x.org/?a=1",
        children: [text("d "), { kind: "em", children: [text("e")] }],
      },
      text(" "),
      { kind: "mark", name: "think" },
      text("!"),
    ]);
  });

  it("keeps escaped and unpaired signs as the author typed them", () => {
    expect(parseInline("2 \\* 3 \\[x\\] * [y] [[other]] end")).toEqual([
      text("2 * 3 [x] * [y] [[other]] end"),
    ]);
    expect(parseInline("5 * 6")).toEqual([text("5 * 6")]);
    expect(parseInline("****")).toEqual([text("****")]);
  });

  it("closes em on a single star, not on half of a double one", () => {
    expect(parseInline("*a **b** c*")).toEqual([
      {
        kind: "em",
        children: [text("a "), { kind: "strong", children: [text("b")] }, text(" c")],
      },
    ]);
  });

  it("never makes a link out of a script address", () => {
    expect(parseInline("[x](javascript:alert(1))")).toEqual([text("[x](javascript:alert(1))")]);
  });
});

describe("leadingMark", () => {
  it("takes a known sign off the front only", () => {
    expect(leadingMark("[[think]] What?")).toEqual(["think", "What?"]);
    expect(leadingMark("When you see [[write]], write")).toEqual([
      null,
      "When you see [[write]], write",
    ]);
    expect(leadingMark("[[toString]] x")).toEqual([null, "[[toString]] x"]);
  });
});

describe("linkAddresses", () => {
  it("makes an address in plain text a link and keeps every letter", () => {
    expect(linkAddresses(parseInline("write to *me at hello@kamiljan.com.*"))).toEqual([
      { kind: "text", text: "write to " },
      {
        kind: "em",
        children: [
          { kind: "text", text: "me at " },
          {
            kind: "link",
            href: "mailto:hello@kamiljan.com",
            children: [{ kind: "text", text: "hello@kamiljan.com" }],
          },
          { kind: "text", text: "." },
        ],
      },
    ]);
  });
  it("makes the address of the books a link to them", () => {
    expect(linkAddresses(parseInline("Share: kamiljan.com/#beyond"))[1]).toEqual({
      kind: "link",
      href: "/ksiazki",
      children: [{ kind: "text", text: "kamiljan.com/#beyond" }],
    });
  });
  it("leaves a link of the author alone", () => {
    const link = parseInline("[a@b.is](mailto:a@b.is)");
    expect(linkAddresses(link)).toEqual(link);
  });
});

describe("a name made a link", () => {
  const names = [{ name: "DMT", href: "/ksiazki/short/activation-sessions#b3" }];
  it("changes no word, and takes the name only where it stands alone", () => {
    const out = linkNames(parseInline("two rounds of **DMT** breathing, not DMTx or aDMT"), names);
    expect(out).toEqual([
      { kind: "text", text: "two rounds of " },
      {
        kind: "strong",
        children: [
          { kind: "link", href: names[0].href, children: [{ kind: "text", text: "DMT" }] },
        ],
      },
      { kind: "text", text: " breathing, not DMTx or aDMT" },
    ]);
  });
  it("leaves a link of the author alone, and a text without the name as it is", () => {
    const link = parseInline("[DMT](https://example.com) and breath");
    expect(linkNames(link, names)).toEqual(link);
    expect(linkNames(link, [])).toEqual(link);
  });
});
