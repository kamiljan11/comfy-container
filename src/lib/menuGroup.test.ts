import { describe, expect, it } from "vitest";
import { AREAS } from "../data/areas";
import { SERVICES } from "../data/services";
import { ABOUT_ITEMS, KNOWLEDGE_ITEMS } from "../data/siteMap";
import { menuGroupOf } from "./menuGroup";

describe("menuGroupOf", () => {
  it("knows every page that the groups of the menu list", () => {
    for (const s of SERVICES.pl) expect(menuGroupOf(`/uslugi/${s.slug}`)).toBe("services");
    for (const a of AREAS.pl) expect(menuGroupOf(`/obszary/${a.slug}`)).toBe("areas");
    for (const k of KNOWLEDGE_ITEMS.pl) expect(menuGroupOf(k.to)).toBe("knowledge");
    for (const a of ABOUT_ITEMS.pl) expect(menuGroupOf(a.to)).toBe("about");
  });
  it("counts the pages below them too", () => {
    expect(menuGroupOf("/slowniczek/mapa")).toBe("knowledge");
  });
  it("opens nothing on the other pages", () => {
    for (const path of ["/", "/blog", "/case-studies", "/kontakt"])
      expect(menuGroupOf(path)).toBeNull();
  });
});
