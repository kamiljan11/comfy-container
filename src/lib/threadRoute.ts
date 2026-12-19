/**
 * The page thread's route: one line down /kurs that goes THROUGH the page's elements, like a trace
 * on a circuit board. It runs in two lanes just outside the content and, from there:
 * - "cross": passes horizontally through a row of cards (behind them, visible in the gaps) and comes
 *   out in the other lane; a single full-width card is crossed the same way;
 * - "pass": runs vertically through a column of markers (the program's level circles);
 * - "tap": branches into one element (the author photo) and back to its lane;
 * - "end": ends inside an element (the signup button).
 * It starts in a source above the thread (the hero terminal): out of its side into the gutter beside
 * it, down the gutter, then on into the route. Lanes switch only in empty bands: a section's top
 * padding or the gap between two rows. The line never goes up, so a height on the page maps to one
 * length on it. Pure: the component measures.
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

/** Where the line comes from: a point above the thread (negative y) and the gutter x it runs down. */
export interface ThreadSource {
  x: number;
  y: number;
  gutter: number;
  /** a drawing under the source the line goes down through first (the stairs): its bottom y */
  through?: number;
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
  source?: ThreadSource;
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

type Side = "L" | "R";

/** The line being laid down: where it is, which lane it is in, and what it went through last. */
class Router {
  readonly points: Point[];
  readonly arrivals: number[];
  /** null = in a column of markers, not in a lane */
  side: Side | null = "L";
  /** bottom of what the line last went through in the current section; -1 = nothing yet */
  lastBottom = -1;
  lastSection = -1;

  constructor(private readonly layout: ThreadLayout) {
    this.points = [{ x: layout.left, y: 0 }];
    this.arrivals = new Array(layout.stops.length).fill(0);
    const src = layout.source;
    if (src) {
      // out of the source's side into its gutter: not in a lane until the first band
      this.points[0] = { x: src.x, y: Math.min(src.y, 0) };
      // straight down through the drawing under it first, then out to the gutter
      if (src.through !== undefined && src.through > this.here().y)
        this.down(Math.min(src.through, 0));
      this.across(src.gutter);
      this.side = null;
    }
  }

  lane(side: Side) {
    return side === "L" ? this.layout.left : this.layout.right;
  }
  nearest(x: number): Side {
    return Math.abs(x - this.layout.left) <= Math.abs(x - this.layout.right) ? "L" : "R";
  }
  here() {
    return this.points[this.points.length - 1];
  }
  inLane() {
    return this.side !== null && this.here().x === this.lane(this.side);
  }
  to(x: number, y: number) {
    const p = this.here();
    if (p.x !== x || p.y !== y) this.points.push({ x, y });
  }
  down(y: number) {
    this.to(this.here().x, Math.max(this.here().y, y));
  }
  across(x: number) {
    this.to(x, this.here().y);
  }
  arrive(stop: number, x: number, y: number) {
    this.to(x, y);
    this.arrivals[stop] = this.points.length - 1;
  }
  /** onto a lane, switching at height `band` (never up, never below `max`) */
  toLane(want: Side, band: number, max: number) {
    if (this.side === want && this.here().x === this.lane(want)) return;
    this.down(Math.min(Math.max(band, this.here().y), max));
    this.across(this.lane(want));
    this.side = want;
  }
  /** the empty band before a group: the section's top padding, or the gap after the last element */
  bandBefore(stops: readonly Stop[]) {
    const first = stops[0];
    const top = Math.min(...stops.map((s) => s.top));
    if (first.section !== this.lastSection || this.lastBottom < 0) {
      return (this.layout.sectionTops[first.section] ?? top) + SECTION_BAND;
    }
    return (this.lastBottom + top) / 2;
  }

  /** through a row of cards, from the current lane (or the lane nearer the line) to the other one */
  crossRow(ids: number[]) {
    const stops = this.layout.stops;
    const row = ids.map((i) => stops[i]);
    const rowY = row.reduce((sum, s) => sum + cy(s), 0) / row.length;
    const from: Side = this.inLane() ? (this.side as Side) : this.nearest(this.here().x);
    this.toLane(from, this.bandBefore(row), rowY);
    this.down(rowY);
    const order = [...ids].sort((a, b) =>
      from === "L" ? stops[a].left - stops[b].left : stops[b].left - stops[a].left,
    );
    for (const i of order) {
      const s = stops[i];
      this.arrive(i, from === "L" ? s.left : s.left + s.width, rowY);
    }
    this.side = from === "L" ? "R" : "L";
    this.across(this.lane(this.side));
    this.lastBottom = Math.max(...row.map((s) => s.top + s.height));
  }

  /** down through a column of markers, to the end of the column */
  passColumn(ids: number[]) {
    const stops = this.layout.stops;
    const first = stops[ids[0]];
    const x = cx(first);
    this.toLane(this.nearest(x), this.bandBefore([first]), cy(first));
    this.down(cy(first));
    for (const i of ids) this.arrive(i, x, cy(stops[i]));
    const last = stops[ids[ids.length - 1]];
    this.down(first.columnBottom ?? last.top + last.height);
    this.lastBottom = this.here().y;
    this.side = null;
  }

  /** into one element's middle; back to the lane unless the line ends there */
  branch(id: number, ends: boolean) {
    const s = this.layout.stops[id];
    const want = this.nearest(cx(s));
    this.toLane(want, this.bandBefore([s]), cy(s));
    this.down(cy(s));
    this.arrive(id, cx(s), cy(s));
    if (ends) return;
    this.across(this.lane(want));
    this.lastBottom = s.top + s.height;
  }

  /** after the last element: out of a column if in one, then down to the bottom */
  finish() {
    if (this.side === null) {
      this.side = this.nearest(this.here().x);
      this.across(this.lane(this.side));
    }
    this.down(this.layout.height);
  }
}

export function routeThread(layout: ThreadLayout): Route {
  const r = new Router(layout);
  for (const g of groupStops(layout.stops)) {
    if (g.kind === "cross") r.crossRow(g.stops);
    else if (g.kind === "pass") r.passColumn(g.stops);
    else r.branch(g.stops[0], g.kind === "end");
    r.lastSection = layout.stops[g.stops[0]].section;
    if (g.kind === "end") return { points: r.points, arrivals: r.arrivals };
  }
  r.finish();
  return { points: r.points, arrivals: r.arrivals };
}

/**
 * Whether an element is on the page across: a card in a row the reader swipes (a phone) sits to
 * the right of the screen until swiped in, and the thread must not run off the page to reach it.
 */
export function onPage(box: { left: number; width: number }, pageWidth: number): boolean {
  const middle = box.left + box.width / 2;
  return middle > 0 && middle < pageWidth;
}
