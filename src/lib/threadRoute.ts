/**
 * The page thread's route: one line down /kurs that goes THROUGH the page's elements, like a trace
 * on a circuit board. It runs in two lanes just outside the content and, from there:
 * - "cross": passes horizontally through a row of cards (behind them, visible in the gaps) and comes
 *   out in the other lane; a single full-width card is crossed the same way;
 * - "pass": runs vertically through a column of markers (the program's level circles);
 * - "tap": branches into one element (the author photo) and back to its lane;
 * - "end": ends inside an element (the signup button).
 * Lanes switch only in empty bands: a section's top padding or the gap between two rows. The line
 * never goes up, so a height on the page maps to one length on it. Pure: the component measures.
 */
export interface Point {
  x: number;
  y: number;
}

export type StopKind = "cross" | "pass" | "tap" | "end";

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Stop extends Box {
  kind: StopKind;
  /** index of the section the stop is in */
  section: number;
  /** for "pass": bottom of the column the markers stand in (the line runs down it to there) */
  columnBottom?: number;
}

export interface ThreadLayout {
  /** x of the left and right lane */
  left: number;
  right: number;
  height: number;
  /** top edge of each section (px from the thread top) */
  sectionTops: readonly number[];
  /** in page order */
  stops: readonly Stop[];
}

export interface Route {
  points: Point[];
  /** for each stop (layout order), the index in `points` where the line reaches it */
  arrivals: number[];
}

/** How far into a section's top padding the lanes switch. */
export const SECTION_BAND = 30;

const cx = (b: Box) => b.left + b.width / 2;
const cy = (b: Box) => b.top + b.height / 2;

type Group =
  | { kind: "cross"; stops: number[] }
  | { kind: "pass"; stops: number[] }
  | { kind: "tap" | "end"; stops: [number] };

/** Cards side by side form one row; markers one above the other form one column. */
export function groupStops(stops: readonly Stop[]): Group[] {
  const groups: Group[] = [];
  stops.forEach((s, i) => {
    const last = groups.at(-1);
    const prev = last ? stops[last.stops[last.stops.length - 1]] : undefined;
    const sameSection = prev !== undefined && prev.section === s.section;
    if (last?.kind === "cross" && s.kind === "cross" && sameSection) {
      const rowY = cy(stops[last.stops[0]]);
      if (Math.abs(cy(s) - rowY) < Math.min(s.height, stops[last.stops[0]].height) / 2) {
        last.stops.push(i);
        return;
      }
    }
    if (
      last?.kind === "pass" &&
      s.kind === "pass" &&
      sameSection &&
      Math.abs(cx(s) - cx(prev)) < 3
    ) {
      last.stops.push(i);
      return;
    }
    groups.push({ kind: s.kind, stops: [i] } as Group);
  });
  return groups;
}

export function routeThread(layout: ThreadLayout): Route {
  const { left, right, height, sectionTops, stops } = layout;
  const lane = (side: "L" | "R") => (side === "L" ? left : right);
  const nearest = (x: number): "L" | "R" => (Math.abs(x - left) <= Math.abs(x - right) ? "L" : "R");
  const points: Point[] = [{ x: left, y: 0 }];
  const arrivals: number[] = new Array(stops.length).fill(0);
  let side: "L" | "R" | null = "L";
  let ended = false;
  /** bottom of what the line last went through, in the current section; -1 = none yet */
  let lastBottom = -1;
  let lastSection = -1;

  const here = () => points[points.length - 1];
  const to = (x: number, y: number) => {
    const p = here();
    if (p.x !== x || p.y !== y) points.push({ x, y });
  };
  const down = (y: number) => to(here().x, Math.max(here().y, y));
  const across = (x: number) => to(x, here().y);
  const arrive = (stop: number, x: number, y: number) => {
    to(x, y);
    arrivals[stop] = points.length - 1;
  };
  /** onto a lane, switching in the band at `band` (clamped so the line never goes up or past `max`) */
  const toLane = (want: "L" | "R", band: number, max: number) => {
    if (side === want && here().x === lane(want)) return;
    down(Math.min(Math.max(band, here().y), max));
    across(lane(want));
    side = want;
  };

  for (const g of groupStops(stops)) {
    if (ended) break;
    const first = stops[g.stops[0]];
    const topOfGroup = Math.min(...g.stops.map((i) => stops[i].top));
    const band =
      first.section !== lastSection || lastBottom < 0
        ? (sectionTops[first.section] ?? topOfGroup) + SECTION_BAND
        : (lastBottom + topOfGroup) / 2;
    const y = cy(first);

    if (g.kind === "cross") {
      const rowY = g.stops.reduce((sum, i) => sum + cy(stops[i]), 0) / g.stops.length;
      // already in a lane: cross from it; else (out of a column) to the lane nearer the line
      const from: "L" | "R" = side !== null && here().x === lane(side) ? side : nearest(here().x);
      toLane(from, band, rowY);
      down(rowY);
      const order = [...g.stops].sort((a, b) =>
        from === "L" ? stops[a].left - stops[b].left : stops[b].left - stops[a].left,
      );
      for (const i of order) {
        const s = stops[i];
        arrive(i, from === "L" ? s.left : s.left + s.width, rowY);
      }
      side = from === "L" ? "R" : "L";
      across(lane(side));
      lastBottom = Math.max(...g.stops.map((i) => stops[i].top + stops[i].height));
    } else if (g.kind === "pass") {
      toLane(nearest(cx(first)), band, y);
      down(y);
      arrive(g.stops[0], cx(first), y);
      for (const i of g.stops.slice(1)) arrive(i, cx(first), cy(stops[i]));
      const lastStop = stops[g.stops[g.stops.length - 1]];
      down(first.columnBottom ?? lastStop.top + lastStop.height);
      lastBottom = here().y;
      side = null; // in the column, not in a lane
    } else {
      const want = nearest(cx(first));
      toLane(want, band, y);
      down(y);
      arrive(g.stops[0], cx(first), y);
      if (g.kind === "end") ended = true;
      else {
        across(lane(want));
        lastBottom = first.top + first.height;
      }
    }
    lastSection = first.section;
  }
  if (!ended) {
    if (side === null) {
      // left a column: out to the nearer lane before running down
      side = nearest(here().x);
      across(lane(side));
    }
    down(height);
  }
  return { points, arrivals };
}
