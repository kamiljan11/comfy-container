import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PainIcon } from "./PainIcon";
import { SERVICE_GROUPS } from "../data/services";

// the homepage draws problem cards for the systems only (OfferSections.tsx)
const CARDS = SERVICE_GROUPS.pl
  .filter((g) => g.id === "systems")
  .flatMap((g) => g.list.map((s) => s.slug));
const render = (slug: string) => renderToStaticMarkup(createElement(PainIcon, { slug }));

describe("PainIcon", () => {
  it("has a drawing for every card", () => {
    // a typo in a BY_SLUG key would otherwise leave a homepage card without its drawing, silently
    for (const slug of CARDS) {
      const html = render(slug);
      expect(html, slug).toContain('class="pain-icon"');
      expect(html, slug).toContain('aria-hidden="true"');
      expect(html, `${slug} draws something`).toMatch(/<(path|rect|circle)\b/);
    }
  });

  it("gives every card its own drawing", () => {
    const drawings = new Set(CARDS.map(render));
    expect(drawings.size).toBe(CARDS.length);
  });

  it("renders nothing for a slug without a drawing", () => {
    expect(render("no-such-service")).toBe("");
  });
});
