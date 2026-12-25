import { describe, expect, it } from "vitest";
import { restoresScroll } from "./earlyScroll";

const to = (href: string) => ({
  location: { href, hash: href.includes("#") ? href.split("#")[1] : "" },
});

describe("restoresScroll", () => {
  it("leaves a reader who scrolled before the script came where they are, also when ?lang= is written", () => {
    const restores = restoresScroll({ scrollY: 1500 });
    expect(restores(to("/claude?tab=skills"))).toBe(false);
    expect(restores(to("/claude?tab=skills&lang=pl"))).toBe(false);
    expect(restores(to("/claude?lang=pl"))).toBe(true);
  });
  it("scrolls as before from the first move on, also on the way back", () => {
    const restores = restoresScroll({ scrollY: 1500 });
    restores(to("/blog"));
    expect(restores(to("/kontakt"))).toBe(true);
    expect(restores(to("/blog"))).toBe(true);
  });
  it("lets the router scroll at the top of a page, with a #hash and on the server", () => {
    expect(restoresScroll({ scrollY: 0 })(to("/blog"))).toBe(true);
    expect(restoresScroll({ scrollY: 1500 })(to("/o-mnie#engage"))).toBe(true);
    expect(restoresScroll(undefined)(to("/blog"))).toBe(true);
  });
});
