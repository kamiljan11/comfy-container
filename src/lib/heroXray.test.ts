import { describe, expect, it } from "vitest";
import { CTA, hero, intro } from "../content/kurs/pl";
import { xraySource } from "./heroXray";

describe("xraySource", () => {
  const src = xraySource(hero, intro.heroLines, CTA);

  it("puts each terminal command before the markup it built, in order", () => {
    const cmds = src.filter((l) => l.kind === "cmd").map((l) => l.text);
    expect(cmds).toEqual(intro.heroLines.map((l) => `> ${l.cmd}`));
    const h1 = src.findIndex((l) => l.text.startsWith("<h1>"));
    expect(src[h1 - 1].text).toBe("> napisz nagłówek");
  });

  it("shows only text the page has: headline, lead, facts, the sign-up button", () => {
    const code = src
      .filter((l) => l.kind === "code")
      .map((l) => l.text)
      .join("\n");
    expect(code).toContain(hero.titleMarked);
    expect(code).toContain(hero.lead);
    for (const f of hero.facts) expect(code).toContain(f);
    expect(code).toContain(`<button>${CTA}</button>`);
  });

  it("skips lines that build nothing", () => {
    const out = xraySource(hero, [{ cmd: "ls", out: "" }], CTA);
    expect(out).toEqual([{ kind: "cmd", text: "> ls" }]);
  });
});
