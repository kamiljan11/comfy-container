import { describe, expect, it } from "vitest";
import { ENTRIES } from "../../content/slowniczek";
import { buildGraph, CORE, countBySteps, layout, MAP_SIZE, MAX_STEPS } from "./graph";

const e = (slug: string, kategoria: string, powiazane: string[] = []) =>
  ({ slug, kategoria, powiazane }) as Parameters<typeof buildGraph>[0][number];

describe("buildGraph", () => {
  const entries = [
    e("prompt", CORE, ["kontekst", "api"]),
    e("kontekst", CORE),
    e("api", "technologie", ["endpoint", "nie-ma-takiego", "api"]),
    e("endpoint", "technologie", ["rest"]),
    e("rest", "technologie", ["port"]),
    e("port", "technologie", ["gniazdo"]),
    e("gniazdo", "technologie", ["kabel"]),
    e("kabel", "technologie"),
    e("samotne", "architektura"),
  ];
  const g = buildGraph(entries);

  it("links go both ways, once, and skip unknown slugs and self-links", () => {
    expect(g.neighbours.get("kontekst")).toEqual(["prompt"]);
    expect(g.neighbours.get("api")).toEqual(["endpoint", "prompt"]);
    expect(g.edges).toContainEqual(["api", "prompt"]);
    expect(g.edges).toHaveLength(7);
    expect(new Set(g.edges.map((x) => x.join(">"))).size).toBe(7);
  });

  it("counts steps from the core along the shortest way", () => {
    expect(g.steps.get("prompt")).toBe(0);
    expect(g.steps.get("kontekst")).toBe(0);
    expect(g.steps.get("api")).toBe(1);
    expect(g.steps.get("endpoint")).toBe(2);
    expect(g.steps.get("rest")).toBe(3);
  });

  it("puts everything further away, and anything unreachable, on the last ring", () => {
    expect(g.steps.get("port")).toBe(MAX_STEPS);
    expect(g.steps.get("gniazdo")).toBe(MAX_STEPS);
    expect(g.steps.get("kabel")).toBe(MAX_STEPS);
    expect(g.steps.get("samotne")).toBe(MAX_STEPS);
    expect(countBySteps(g)).toEqual([2, 1, 1, 1, 4]);
  });

  it("an entry without links still has an empty list, not a missing one", () => {
    expect(g.neighbours.get("samotne")).toEqual([]);
  });
});

describe("layout", () => {
  const g = buildGraph(ENTRIES);
  const points = layout(ENTRIES, g);
  const at = new Map(points.map((p) => [p.slug, p]));
  const fromCentre = (slug: string) =>
    Math.hypot(at.get(slug)!.x - MAP_SIZE / 2, at.get(slug)!.y - MAP_SIZE / 2);

  it("draws every entry once, inside the picture", () => {
    expect(points).toHaveLength(ENTRIES.length);
    expect(at.size).toBe(ENTRIES.length);
    for (const p of points) {
      expect(p.x, p.slug).toBeGreaterThanOrEqual(0);
      expect(p.x, p.slug).toBeLessThanOrEqual(MAP_SIZE);
      expect(p.y, p.slug).toBeGreaterThanOrEqual(0);
      expect(p.y, p.slug).toBeLessThanOrEqual(MAP_SIZE);
    }
  });

  it("an entry more steps away is never closer to the middle than one with fewer steps", () => {
    const reach = Array.from({ length: MAX_STEPS + 1 }, () => ({ min: Infinity, max: 0 }));
    for (const en of ENTRIES) {
      const r = fromCentre(en.slug);
      const band = reach[g.steps.get(en.slug)!];
      band.min = Math.min(band.min, r);
      band.max = Math.max(band.max, r);
    }
    for (let d = 1; d <= MAX_STEPS; d++)
      if (reach[d].max > 0) expect(reach[d].min, `ring ${d}`).toBeGreaterThan(reach[d - 1].max);
  });

  it("keeps the points apart, so each can be hit with a finger after zooming in", () => {
    let closest = Infinity;
    for (let i = 0; i < points.length; i++)
      for (let j = i + 1; j < points.length; j++)
        closest = Math.min(
          closest,
          Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y),
        );
    expect(closest).toBeGreaterThan(9);
  });

  it("gives the same picture every time", () => {
    expect(layout(ENTRIES, buildGraph(ENTRIES))).toEqual(points);
  });
});

describe("the dictionary as a network", () => {
  const g = buildGraph(ENTRIES);

  it("no entry is cut off: each has at least one link", () => {
    const alone = ENTRIES.filter((en) => g.neighbours.get(en.slug)!.length === 0).map(
      (en) => en.slug,
    );
    expect(alone).toEqual([]);
  });

  it("the core is the category a reader meets in any chat", () => {
    expect(countBySteps(g)[0]).toBe(ENTRIES.filter((en) => en.kategoria === CORE).length);
  });
});
