/**
 * Draws an orthogonal polyline (each step straight down, left or right) as an SVG path with rounded
 * corners, and answers the questions the drawing needs without asking the browser: total length,
 * the point at a length, the length at which the line reaches a height, and the length at each
 * polyline vertex. Arcs are quarter circles, so every length is exact.
 */
import type { Point } from "./threadRoute";

type Piece =
  | { kind: "line"; from: Point; to: Point; start: number; length: number }
  | {
      kind: "arc";
      center: Point;
      radius: number;
      /** angles in radians, screen coordinates (y down) */
      a0: number;
      a1: number;
      from: Point;
      to: Point;
      start: number;
      length: number;
    };

export interface ThreadPath {
  d: string;
  total: number;
  pieces: Piece[];
  /** length along the path at each input vertex (the middle of its corner when rounded) */
  vertexLengths: number[];
}

const dist = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
const dir = (a: Point, b: Point): Point => {
  const l = dist(a, b) || 1;
  return { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
};
const r1 = (n: number) => Math.round(n * 10) / 10;

export function buildThreadPath(points: readonly Point[], radius = 16): ThreadPath {
  const pieces: Piece[] = [];
  const vertexLengths: number[] = [];
  if (points.length === 0) return { d: "", total: 0, pieces, vertexLengths };
  let d = `M${r1(points[0].x)} ${r1(points[0].y)}`;
  let cursor = points[0];
  let total = 0;
  vertexLengths.push(0);
  const line = (to: Point) => {
    const length = dist(cursor, to);
    if (length > 0) {
      pieces.push({ kind: "line", from: cursor, to, start: total, length });
      d += ` L${r1(to.x)} ${r1(to.y)}`;
      total += length;
    }
    cursor = to;
  };
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    const next = points[i + 1];
    if (!next) {
      line(p);
      vertexLengths.push(total);
      break;
    }
    const u = dir(points[i - 1], p);
    const v = dir(p, next);
    const turn = u.x * v.y - u.y * v.x; // ±1 for a right angle, 0 straight on or back
    const same = (q: Point | undefined) => q !== undefined && q.x === p.x && q.y === p.y;
    // where a branch leaves the line and where it rejoins: a clean junction, not two arcs in a loop
    const junction = same(points[i + 2]) || same(points[i - 2]);
    if (Math.abs(turn) < 0.5 || junction) {
      // straight on, a branch that comes back the way it went, or a junction: a sharp vertex
      line(p);
      vertexLengths.push(total);
      continue;
    }
    const r = Math.min(radius, dist(points[i - 1], p) / 2, dist(p, next) / 2);
    const a = { x: p.x - u.x * r, y: p.y - u.y * r };
    const b = { x: p.x + v.x * r, y: p.y + v.y * r };
    line(a);
    const center = { x: a.x + v.x * r, y: a.y + v.y * r };
    const a0 = Math.atan2(a.y - center.y, a.x - center.x);
    const a1 = a0 + (turn > 0 ? Math.PI / 2 : -Math.PI / 2);
    const length = (Math.PI / 2) * r;
    pieces.push({ kind: "arc", center, radius: r, a0, a1, from: a, to: b, start: total, length });
    d += ` A${r1(r)} ${r1(r)} 0 0 ${turn > 0 ? 1 : 0} ${r1(b.x)} ${r1(b.y)}`;
    vertexLengths.push(total + length / 2);
    total += length;
    cursor = b;
  }
  return { d, total, pieces, vertexLengths };
}

function pointOn(piece: Piece, t: number): Point {
  if (piece.kind === "line") {
    return {
      x: piece.from.x + (piece.to.x - piece.from.x) * t,
      y: piece.from.y + (piece.to.y - piece.from.y) * t,
    };
  }
  const a = piece.a0 + (piece.a1 - piece.a0) * t;
  return {
    x: piece.center.x + piece.radius * Math.cos(a),
    y: piece.center.y + piece.radius * Math.sin(a),
  };
}

/** The point at `length` along the path (clamped to its ends). */
export function pointAtLength(path: ThreadPath, length: number): Point {
  const { pieces } = path;
  if (pieces.length === 0) return { x: 0, y: 0 };
  const l = Math.min(Math.max(length, 0), path.total);
  const piece = pieces.find((p) => l <= p.start + p.length) ?? pieces[pieces.length - 1];
  return pointOn(piece, piece.length ? (l - piece.start) / piece.length : 0);
}

/**
 * The length at which the line has got down to height `y`: past every flat stretch at that height.
 * The path's y must never decrease (routeThread's never does).
 */
export function lengthAtY(path: ThreadPath, y: number): number {
  let reached = 0;
  for (const p of path.pieces) {
    const endY = p.to.y;
    if (endY <= y) {
      reached = p.start + p.length;
      continue;
    }
    if (p.from.y >= y) break;
    // the height falls inside this piece: find it (exact for lines, bisection on arcs)
    if (p.kind === "line") return p.start + p.length * ((y - p.from.y) / (endY - p.from.y));
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      if (pointOn(p, mid).y < y) lo = mid;
      else hi = mid;
    }
    return p.start + p.length * hi;
  }
  return reached;
}
