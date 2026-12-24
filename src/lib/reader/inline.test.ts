import { describe, expect, it } from "vitest";
import { leadingMark, parseInline } from "./inline";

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
