import { describe, expect, it } from "vitest";
import { ENTRIES } from "../../content/slowniczek";
import {
  buildGraph,
  candidateSteps,
  CORE,
  countBySteps,
  isNamed,
  layout,
  MAP_SIZE,
  MAX_STEPS,
  nearestPoint,
  reach,
  ringOf,
} from "./graph";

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

  it("keeps the true number of steps, also past the last ring", () => {
    expect(g.steps.get("port")).toBe(4);
    expect(g.steps.get("gniazdo")).toBe(5);
    expect(g.steps.get("kabel")).toBe(6);
    expect(g.steps.has("samotne")).toBe(false);
  });

  it("draws everything further away, and anything unreachable, on the last ring and counts it", () => {
    expect(ringOf(g, "port")).toBe(MAX_STEPS);
    expect(ringOf(g, "kabel")).toBe(MAX_STEPS);
    expect(ringOf(g, "samotne")).toBe(MAX_STEPS);
    expect(countBySteps(g)).toEqual([2, 1, 1, 1, 4]);
    expect(reach(g)).toEqual({ unreached: 1, beyond: 2 });
  });

  it("tells where a word that is not an entry yet would land", () => {
    expect(candidateSteps(g, ["prompt", "rest"])).toBe(1);
    expect(candidateSteps(g, ["rest"])).toBe(4);
    expect(candidateSteps(g, ["port", "nie-ma-takiego"])).toBe(5); // past the last ring: out of scope
    expect(candidateSteps(g, ["samotne"])).toBeNull();
    expect(candidateSteps(g, [])).toBeNull();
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
    const bands = Array.from({ length: MAX_STEPS + 1 }, () => ({ min: Infinity, max: 0 }));
    for (const en of ENTRIES) {
      const r = fromCentre(en.slug);
      const band = bands[ringOf(g, en.slug)];
      band.min = Math.min(band.min, r);
      band.max = Math.max(band.max, r);
    }
    for (let d = 1; d <= MAX_STEPS; d++)
      if (bands[d].max > 0) expect(bands[d].min, `ring ${d}`).toBeGreaterThan(bands[d - 1].max);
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

  it("is one network, and no entry is further than the last ring (the map page says so)", () => {
    expect(reach(g)).toEqual({ unreached: 0, beyond: 0 });
  });

  it("the core is the category a reader meets in any chat", () => {
    expect(countBySteps(g)[0]).toBe(ENTRIES.filter((en) => en.kategoria === CORE).length);
  });
});

describe("nearestPoint", () => {
  const points = [
    { slug: "a", x: 100, y: 100 },
    { slug: "b", x: 120, y: 100 },
    { slug: "c", x: 500, y: 500 },
  ];
  const all = () => true;

  it("picks the closest point within reach", () => {
    expect(nearestPoint(points, 104, 100, 30, all)).toBe("a");
    expect(nearestPoint(points, 113, 100, 30, all)).toBe("b");
    expect(nearestPoint(points, 100, 100, 30, all)).toBe("a");
  });

  it("picks nothing when no point is within reach, the edge of the reach included", () => {
    expect(nearestPoint(points, 300, 300, 30, all)).toBeNull();
    expect(nearestPoint(points, 130, 100, 30, (slug) => slug === "a")).toBeNull(); // exactly 30 away
    expect(nearestPoint(points, 129, 100, 30, (slug) => slug === "a")).toBe("a");
  });

  it("skips points that are not allowed, even when they are closer", () => {
    expect(nearestPoint(points, 119, 100, 30, (slug) => slug !== "b")).toBe("a");
    expect(nearestPoint(points, 119, 100, 30, () => false)).toBeNull();
  });

  it("measures the distance in both directions", () => {
    expect(nearestPoint(points, 100, 125, 30, all)).toBe("a");
    expect(nearestPoint(points, 100, 135, 30, all)).toBeNull();
  });
});

describe("isNamed", () => {
  const base = {
    isPicked: false,
    isNeighbour: false,
    isHub: false,
    anyPicked: false,
    neighbourCount: 0,
    maxNames: 12,
    zoomed: false,
  };

  it("with nothing picked, only hubs carry a name", () => {
    expect(isNamed({ ...base, isHub: true })).toBe(true);
    expect(isNamed(base)).toBe(false);
  });

  it("the picked entry always does", () => {
    expect(isNamed({ ...base, isPicked: true, anyPicked: true })).toBe(true);
  });

  it("neighbours do when they are few, or when the map is zoomed in", () => {
    const n = { ...base, isNeighbour: true, anyPicked: true };
    expect(isNamed({ ...n, neighbourCount: 12 })).toBe(true);
    expect(isNamed({ ...n, neighbourCount: 13 })).toBe(false);
    expect(isNamed({ ...n, neighbourCount: 13, zoomed: true })).toBe(true);
  });

  it("among too many neighbours, the hubs are still named", () => {
    const n = { ...base, isNeighbour: true, anyPicked: true, neighbourCount: 33 };
    expect(isNamed({ ...n, isHub: true })).toBe(true);
    expect(isNamed(n)).toBe(false);
  });

  it("with a pick, a hub that is not a neighbour steps back", () => {
    expect(isNamed({ ...base, isHub: true, anyPicked: true })).toBe(false);
  });
});
