import { CATEGORY_IDS, type CategoryId, type Entry } from "./entry";

/**
 * The dictionary as a network (/slowniczek/mapa): entries are points, `powiazane` are lines, and
 * every entry gets its number of steps from the core, the category of words a reader meets in any
 * AI chat. Pure functions, no layout library: positions come from the steps (ring) and the
 * category (sector), so the same entries always give the same picture.
 */

/** Entries of this category are the core: 0 steps from AI. */
export const CORE: CategoryId = "rozmowa-z-ai";

/** Steps shown as separate rings; anything further (or unreachable) sits on the last one. */
export const MAX_STEPS = 4;

export type Graph = {
  /** slug -> slugs it is linked with, in either direction */
  neighbours: ReadonlyMap<string, readonly string[]>;
  /** each link once, as [a, b] with a < b */
  edges: readonly (readonly [string, string])[];
  /** slug -> steps from the core, 0..MAX_STEPS */
  steps: ReadonlyMap<string, number>;
};

type Linked = Pick<Entry, "slug" | "kategoria" | "powiazane">;

export function buildGraph(entries: readonly Linked[]): Graph {
  const known = new Set(entries.map((e) => e.slug));
  const sets = new Map<string, Set<string>>(entries.map((e) => [e.slug, new Set<string>()]));
  for (const e of entries) {
    for (const other of e.powiazane) {
      if (other === e.slug || !known.has(other)) continue;
      sets.get(e.slug)!.add(other);
      sets.get(other)!.add(e.slug);
    }
  }
  const neighbours = new Map([...sets].map(([slug, s]) => [slug, [...s].sort()]));
  const edges: [string, string][] = [];
  for (const [a, list] of neighbours) for (const b of list) if (a < b) edges.push([a, b]);

  // breadth-first from every core entry at once
  const steps = new Map<string, number>();
  let frontier = entries.filter((e) => e.kategoria === CORE).map((e) => e.slug);
  for (const slug of frontier) steps.set(slug, 0);
  for (let d = 1; frontier.length > 0; d++) {
    const next: string[] = [];
    for (const slug of frontier) {
      for (const other of neighbours.get(slug)!) {
        if (steps.has(other)) continue;
        steps.set(other, Math.min(d, MAX_STEPS));
        next.push(other);
      }
    }
    frontier = next;
  }
  for (const e of entries) if (!steps.has(e.slug)) steps.set(e.slug, MAX_STEPS);
  return { neighbours, edges, steps };
}

/** How many entries sit on each ring: index = steps from the core. */
export function countBySteps(graph: Graph): number[] {
  const counts = Array.from({ length: MAX_STEPS + 1 }, () => 0);
  for (const d of graph.steps.values()) counts[d] += 1;
  return counts;
}

/** The picture is a square of this size; the core is in its middle. */
export const MAP_SIZE = 1000;
const CENTER = MAP_SIZE / 2;
/** Inner and outer radius of each ring, by steps. The core is a disc, the rest are bands. */
const BANDS: readonly (readonly [number, number])[] = [
  [40, 150],
  [185, 250],
  [285, 375],
  [405, 462],
  [485, 490],
];
/** Space left along a row for one point, so points do not sit on each other. */
const POINT_GAP = 13;
/** A band never gets more rows than this; past it the points simply sit closer. */
const MAX_ROWS = 8;

export type Point = { slug: string; x: number; y: number };

/**
 * Where each entry is drawn. Ring = steps from the core. On a ring the categories keep the same
 * order and each takes a share of the circle equal to its share of all entries outside the core,
 * so a category reads as a wedge from the middle outwards. The core has one category, so it fills
 * its disc alone. A band holds as many rows as its points need.
 */
export function layout(entries: readonly Linked[], graph: Graph): Point[] {
  const outer = entries.filter((e) => graph.steps.get(e.slug) !== 0);
  const sectors = new Map<CategoryId, readonly [number, number]>();
  let from = 0;
  for (const id of CATEGORY_IDS) {
    const share = outer.length ? outer.filter((e) => e.kategoria === id).length / outer.length : 0;
    sectors.set(id, [from, from + share]);
    from += share;
  }

  const points: Point[] = [];
  for (let d = 0; d <= MAX_STEPS; d++) {
    const ring = entries.filter((e) => graph.steps.get(e.slug) === d);
    const groups: { list: Linked[]; arc: readonly [number, number] }[] =
      d === 0
        ? [{ list: ring, arc: [0, 1] }]
        : CATEGORY_IDS.map((id) => ({
            list: ring.filter((e) => e.kategoria === id),
            arc: sectors.get(id)!,
          }));
    const [inner, outerR] = BANDS[d];
    for (const { list, arc } of groups) {
      if (list.length === 0) continue;
      const sorted = [...list].sort((a, b) => a.slug.localeCompare(b.slug));
      const turn = (arc[1] - arc[0]) * 2 * Math.PI;
      // as many rows as the points need; a row further out is longer, so it takes more of them
      let rows = 1;
      let radii = [(inner + outerR) / 2];
      const room = (rs: number[]) =>
        rs.reduce((n, r) => n + Math.max(1, (turn * r) / POINT_GAP), 0);
      while (room(radii) < sorted.length && rows < MAX_ROWS) {
        rows += 1;
        radii = Array.from({ length: rows }, (_, k) => inner + ((outerR - inner) * k) / (rows - 1));
      }
      const total = radii.reduce((n, r) => n + r, 0);
      let placed = 0;
      radii.forEach((radius, k) => {
        const last = k === radii.length - 1;
        const count = last
          ? sorted.length - placed
          : Math.min(sorted.length - placed, Math.round((sorted.length * radius) / total));
        for (let i = 0; i < count; i++) {
          // every second row is shifted by half a step, so points do not line up into spokes
          const angle =
            arc[0] * 2 * Math.PI + (turn * (i + (k % 2 ? 0.75 : 0.25))) / count - Math.PI / 2;
          points.push({
            slug: sorted[placed + i].slug,
            x: Math.round((CENTER + radius * Math.cos(angle)) * 10) / 10,
            y: Math.round((CENTER + radius * Math.sin(angle)) * 10) / 10,
          });
        }
        placed += count;
      });
    }
  }
  return points;
}
