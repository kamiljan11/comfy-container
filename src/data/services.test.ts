import { describe, expect, it } from "vitest";
import { SERVICES, SERVICE_GROUPS, SERVICE_SLUGS, pickHomePains, type Service } from "./services";

const svc = (slug: string, tags: string[]): Service =>
  ({
    slug,
    problems: tags.map((tag) => ({ tag, title: `${slug}-${tag}`, body: "b" })),
  }) as unknown as Service;

describe("pickHomePains", () => {
  it.each(["en", "pl"] as const)("gives one card per system in %s, six different tags", (lang) => {
    // the homepage shows cards for the systems only (OfferSections.tsx)
    const systems = SERVICE_GROUPS[lang][0].list;
    const pains = pickHomePains(systems);
    expect(pains.map((p) => p.slug)).toEqual(systems.map((s) => s.slug));
    expect(pains).toHaveLength(6);
    expect(new Set(pains.map((p) => p.tag)).size).toBe(pains.length);
    expect(pains.every((p) => p.title.length > 0 && p.body.length > 0)).toBe(true);
  });

  it("takes the i-th problem of the i-th service", () => {
    const pains = pickHomePains([svc("a", ["x", "y"]), svc("b", ["x", "y"])]);
    expect(pains.map((p) => p.title)).toEqual(["a-x", "b-y"]);
  });

  it("wraps around when a service has fewer problems than its position", () => {
    const pains = pickHomePains([svc("a", ["x"]), svc("b", ["x"]), svc("c", ["x", "y"])]);
    expect(pains.map((p) => p.title)).toEqual(["a-x", "b-x", "c-x"]);
  });

  it("skips a service with no problems instead of emitting an empty card", () => {
    const pains = pickHomePains([svc("a", ["x"]), svc("b", []), svc("c", ["x", "y", "z"])]);
    expect(pains.map((p) => p.slug)).toEqual(["a", "c"]);
    expect(pains[1]?.title).toBe("c-z");
  });
});

describe("the services and their two parts", () => {
  it("are the same in both languages, in the same order, each once", () => {
    expect(SERVICES.en.map((s) => s.slug)).toEqual(SERVICES.pl.map((s) => s.slug));
    expect(new Set(SERVICE_SLUGS).size).toBe(SERVICE_SLUGS.length);
    for (const lang of ["en", "pl"] as const) {
      expect(SERVICE_GROUPS[lang].map((g) => g.id)).toEqual(["systems", "ai"]);
      expect(SERVICE_GROUPS[lang].flatMap((g) => g.list)).toEqual(SERVICES[lang]);
    }
  });

  it("keep the six addresses they had before the AI services came", () => {
    expect(SERVICE_GROUPS.pl[0].list.map((s) => s.slug)).toEqual([
      "systemy-dla-firm",
      "automatyzacja-procesow",
      "ai-w-procesach",
      "integracje",
      "doradztwo-ai",
      "wdrozenie-i-szkolenie",
    ]);
  });

  it("have names nobody takes for one another: only the AI training speaks of training", () => {
    for (const [lang, word] of [
      ["pl", /szkole/i],
      ["en", /training/i],
    ] as const)
      expect(SERVICES[lang].filter((s) => word.test(s.navLabel)).map((s) => s.slug)).toEqual([
        "szkolenia-ai-dla-firm",
      ]);
  });
});
