import { CATEGORY_IDS, type CategoryId, type Entry } from "./entry";

/**
 * The dictionary as a network (/slowniczek/mapa): entries are points, `powiazane` are lines, and
 * every entry gets its number of steps from the core, the category of words a reader meets in any
 * AI chat. Pure functions, no layout library: positions come from the steps (ring) and the
 * category (sector), so the same entries always give the same picture.
 */

/** Entries of this category are the core: 0 steps from AI. */
export const CORE: CategoryId = "rozmowa-z-ai";

/**
 * The last ring. An entry this many steps away is at the edge of the dictionary; one that would be
 * further does not belong in it (see `candidateSteps`). Entries that are further, or not linked to
 * the core at all, are still drawn on this ring, and `beyond` / `unreached` count them, so the
 * page never claims more than the data shows.
 */
export const MAX_STEPS = 4;

export type Graph = {
  /** slug -> slugs it is linked with, in either direction */
  neighbours: ReadonlyMap<string, readonly string[]>;
  /** each link once, as [a, b] with a < b */
  edges: readonly (readonly [string, string])[];
  /** slug -> true number of steps from the core; an entry not linked to the core is missing */
  steps: ReadonlyMap<string, number>;
};

/** The ring an entry is drawn on: its steps, capped at the last ring. */
export function ringOf(graph: Graph, slug: string): number {
  return Math.min(graph.steps.get(slug) ?? MAX_STEPS, MAX_STEPS);
}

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
        steps.set(other, d);
        next.push(other);
      }
    }
    frontier = next;
  }
  return { neighbours, edges, steps };
}

/** How many entries sit on each ring: index = ring. */
export function countBySteps(graph: Graph): number[] {
  const counts = Array.from({ length: MAX_STEPS + 1 }, () => 0);
  for (const slug of graph.neighbours.keys()) counts[ringOf(graph, slug)] += 1;
  return counts;
}

/** What the map cannot show as a ring of its own. Both are 0 in a healthy dictionary. */
export function reach(graph: Graph): { unreached: number; beyond: number } {
  let unreached = 0;
  let beyond = 0;
  for (const slug of graph.neighbours.keys()) {
    const d = graph.steps.get(slug);
    if (d === undefined) unreached += 1;
    else if (d > MAX_STEPS) beyond += 1;
  }
  return { unreached, beyond };
}

/**
 * Where a word that is not an entry yet would land: one step past the closest of the entries it
 * would be linked with. `null` = none of them is linked to the core. This is the stop rule, usable
 * before the entry is written: a result above MAX_STEPS means the word is out of scope.
 */
export function candidateSteps(graph: Graph, related: readonly string[]): number | null {
  const known = related.map((slug) => graph.steps.get(slug)).filter((d) => d !== undefined);
  return known.length ? Math.min(...known) + 1 : null;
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
  const outer = entries.filter((e) => ringOf(graph, e.slug) !== 0);
  const sectors = new Map<CategoryId, readonly [number, number]>();
  let from = 0;
  for (const id of CATEGORY_IDS) {
    const share = outer.length ? outer.filter((e) => e.kategoria === id).length / outer.length : 0;
    sectors.set(id, [from, from + share]);
    from += share;
  }

  const points: Point[] = [];
  for (let d = 0; d <= MAX_STEPS; d++) {
    const ring = entries.filter((e) => ringOf(graph, e.slug) === d);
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

/**
 * The point a click or tap means: the nearest one within `reach` (in map units) among the points
 * `allowed` lets through, or `null` when none is that close. A point alone is too small for a
 * finger, so the map answers to a tap near it.
 */
export function nearestPoint(
  points: readonly Point[],
  x: number,
  y: number,
  reach: number,
  allowed: (slug: string) => boolean,
): string | null {
  let best: string | null = null;
  let bestDistance = reach;
  for (const p of points) {
    if (!allowed(p.slug)) continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestDistance) {
      bestDistance = d;
      best = p.slug;
    }
  }
  return best;
}

/**
 * Whether a point carries its name on the map. With nothing picked: the hubs. With a pick (or a
 * point under the mouse, which the map treats the same here): that entry, its neighbours when they
 * are few enough to read or the map is zoomed in, and otherwise only the hubs among them.
 */
export function isNamed(o: {
  isPicked: boolean;
  isNeighbour: boolean;
  isHub: boolean;
  anyPicked: boolean;
  neighbourCount: number;
  maxNames: number;
  zoomed: boolean;
}): boolean {
  if (o.isPicked) return true;
  // too many neighbours to name them all: the hubs among them still are, as landmarks
  if (o.isNeighbour) return o.neighbourCount <= o.maxNames || o.zoomed || o.isHub;
  return !o.anyPicked && o.isHub;
}
