/**
 * Geometry of the page thread: a line that runs down /kurs under the hero, ties a knot at each
 * section's heading and, in the empty gap between two sections, swings across to the other side.
 * Pure: the component measures the page and draws what this returns.
 */
export interface Point {
  x: number;
  y: number;
}

export interface ThreadSection {
  /** top and bottom edge of the section, and the middle of its heading (px from the thread top) */
  top: number;
  bottom: number;
  headingY: number;
}

export interface ThreadLayout {
  /** the two lanes the thread runs in: just outside the content's left and right edge */
  left: number;
  right: number;
  /** total height of the thread block */
  height: number;
  sections: readonly ThreadSection[];
}

/** How far from a section edge the swing to the other side starts and ends (inside the padding). */
export const SWING_MARGIN = 36;

/** The knots (one per section heading) and the points the line passes, top to bottom. */
export function threadPoints(layout: ThreadLayout): { points: Point[]; knots: Point[] } {
  const { left, right, height, sections } = layout;
  const lane = (i: number) => (i % 2 === 0 ? left : right);
  const points: Point[] = [{ x: left, y: 0 }];
  const knots: Point[] = [];
  sections.forEach((s, i) => {
    const x = lane(i);
    const knot = { x, y: s.headingY };
    if (i > 0) points.push({ x, y: Math.min(s.top + SWING_MARGIN, s.headingY) });
    points.push(knot);
    knots.push(knot);
    if (i < sections.length - 1)
      points.push({ x, y: Math.max(s.bottom - SWING_MARGIN, s.headingY) });
  });
  points.push({ x: lane(Math.max(0, sections.length - 1)), y: height });
  return { points, knots };
}

/**
 * SVG path through the points: straight down within a lane, an S-curve (vertical tangents at both
 * ends) where the lane changes. y only ever grows, so a height on the page maps to one spot on it.
 */
export function threadPathD(points: readonly Point[]): string {
  if (points.length === 0) return "";
  const r = (n: number) => Math.round(n * 10) / 10;
  let d = `M${r(points[0].x)} ${r(points[0].y)}`;
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1];
    const q = points[i];
    if (p.x === q.x) {
      d += ` L${r(q.x)} ${r(q.y)}`;
    } else {
      const mid = r((p.y + q.y) / 2);
      d += ` C${r(p.x)} ${mid} ${r(q.x)} ${mid} ${r(q.x)} ${r(q.y)}`;
    }
  }
  return d;
}

/**
 * The length along a path at which it reaches height `y` (binary search; the path's y must only
 * grow, as threadPathD's does). `pointAt` is SVGPathElement.getPointAtLength.
 */
export function lengthAtY(pointAt: (len: number) => Point, total: number, y: number): number {
  let lo = 0;
  let hi = total;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (pointAt(mid).y < y) lo = mid;
    else hi = mid;
  }
  return hi;
}
