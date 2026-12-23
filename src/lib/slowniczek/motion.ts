/**
 * Motion of the word map (/slowniczek/mapa): every point hangs on a spring at its place from
 * `layout`, and is tied by softer springs to the points it is linked with. A push or a drag moves a
 * point, its links carry the move to the neighbours, and everything swings back to rest. The rest
 * places never change, so the rings (steps from the core) and the wedges (categories) stay readable.
 * Pure numbers, no DOM: `useMapMotion` writes the result to the drawing. See ADR 0015.
 */

/** Pull of a point towards its own place, per second squared. */
const HOME = 40;
/** Pull of a point towards the average shift of the points it is linked with. */
const LINK = 120;
/** Extra pull of the held point on its own links, so a drag visibly takes the neighbours along. */
const GRIP = 60;
/** Friction. Low enough for one soft overshoot, high enough to stop within about a second. */
const DAMP = 7;
/** A frame longer than this (a tab that was in the background) is simulated as this long. */
export const MAX_DT = 1 / 30;
/** Below this shift (map units) and speed (map units per second) a point counts as resting. */
const STILL_SHIFT = 0.05;
const STILL_SPEED = 0.5;

export type Motion = {
  readonly n: number;
  /** rest places: x0, y0, x1, y1, … */
  readonly rest: Float64Array;
  /** shift from the rest place */
  readonly off: Float64Array;
  readonly vel: Float64Array;
  /** for each point, the indices of the points it is linked with */
  readonly links: readonly (readonly number[])[];
  /** 1 for the points linked with the held one */
  readonly gripped: Uint8Array;
  /** index of the point under the pointer, or -1 */
  held: number;
};

type Place = { readonly x: number; readonly y: number };

/**
 * The graph by position in the list of points instead of by slug: for each point its neighbours,
 * and each link once as a pair. A neighbour that is not among the points is left out.
 */
export function indexGraph(
  slugs: readonly string[],
  neighbours: ReadonlyMap<string, readonly string[]>,
): { links: number[][]; edges: [number, number][] } {
  const at = new Map(slugs.map((slug, i) => [slug, i]));
  const links = slugs.map((slug) =>
    (neighbours.get(slug) ?? []).map((other) => at.get(other)).filter((i) => i !== undefined),
  );
  const edges: [number, number][] = [];
  links.forEach((list, a) => {
    for (const b of list) if (a < b) edges.push([a, b]);
  });
  return { links, edges };
}

export function createMotion(
  points: readonly Place[],
  links: readonly (readonly number[])[],
): Motion {
  const n = points.length;
  const rest = new Float64Array(n * 2);
  points.forEach((p, i) => {
    rest[i * 2] = p.x;
    rest[i * 2 + 1] = p.y;
  });
  return {
    n,
    rest,
    off: new Float64Array(n * 2),
    vel: new Float64Array(n * 2),
    links,
    gripped: new Uint8Array(n),
    held: -1,
  };
}

export const xOf = (m: Motion, i: number) => m.rest[i * 2] + m.off[i * 2];
export const yOf = (m: Motion, i: number) => m.rest[i * 2 + 1] + m.off[i * 2 + 1];

/** A push: adds speed to one point. */
export function kick(m: Motion, i: number, vx: number, vy: number): void {
  m.vel[i * 2] += vx;
  m.vel[i * 2 + 1] += vy;
}

/**
 * The first breath of the map: every point is pushed away from (cx, cy), each a little differently
 * (between half and one and a half of `speed`, set by its index, so the same map always moves the
 * same way). A point exactly in the middle has no direction and stays.
 */
export function wake(m: Motion, speed: number, cx: number, cy: number): void {
  for (let i = 0; i < m.n; i++) {
    const dx = m.rest[i * 2] - cx;
    const dy = m.rest[i * 2 + 1] - cy;
    const far = Math.hypot(dx, dy);
    if (far === 0) continue;
    const share = 0.5 + ((i * 0.618034) % 1);
    kick(m, i, (dx / far) * speed * share, (dy / far) * speed * share);
  }
}

/** A picked point draws the points it is linked with towards itself for a moment. */
export function pull(m: Motion, i: number, speed: number): void {
  for (const j of m.links[i]) {
    const dx = xOf(m, i) - xOf(m, j);
    const dy = yOf(m, i) - yOf(m, j);
    const far = Math.hypot(dx, dy);
    if (far === 0) continue;
    kick(m, j, (dx / far) * speed, (dy / far) * speed);
  }
}

/** Puts point `i` under the pointer at (x, y) and keeps it there until `release`. */
export function hold(m: Motion, i: number, x: number, y: number): void {
  if (m.held !== i) {
    m.gripped.fill(0);
    for (const j of m.links[i]) m.gripped[j] = 1;
    m.held = i;
  }
  m.off[i * 2] = x - m.rest[i * 2];
  m.off[i * 2 + 1] = y - m.rest[i * 2 + 1];
  m.vel[i * 2] = 0;
  m.vel[i * 2 + 1] = 0;
}

export function release(m: Motion): void {
  m.held = -1;
  m.gripped.fill(0);
}

/** Everything back at rest at once (reduced motion, a device too slow for the animation). */
export function settle(m: Motion): void {
  release(m);
  m.off.fill(0);
  m.vel.fill(0);
}

/**
 * Moves the map forward by `dt` seconds. Returns whether anything still moves; when nothing does,
 * every point is put exactly on its place, so the caller can stop asking for frames.
 */
export function step(m: Motion, dt: number): boolean {
  // the first frame can carry a time stamp from before the clock was read: never step backwards
  const t = Math.max(0, Math.min(dt, MAX_DT));
  const { off, vel } = m;
  let moving = m.held !== -1;
  for (let i = 0; i < m.n; i++) {
    if (i === m.held) continue;
    const ix = i * 2;
    const iy = ix + 1;
    const list = m.links[i];
    let ax = -HOME * off[ix] - DAMP * vel[ix];
    let ay = -HOME * off[iy] - DAMP * vel[iy];
    if (list.length > 0) {
      let sx = 0;
      let sy = 0;
      for (const j of list) {
        sx += off[j * 2];
        sy += off[j * 2 + 1];
      }
      ax += LINK * (sx / list.length - off[ix]);
      ay += LINK * (sy / list.length - off[iy]);
    }
    if (m.gripped[i] === 1) {
      ax += GRIP * (off[m.held * 2] - off[ix]);
      ay += GRIP * (off[m.held * 2 + 1] - off[iy]);
    }
    vel[ix] += ax * t;
    vel[iy] += ay * t;
    off[ix] += vel[ix] * t;
    off[iy] += vel[iy] * t;
    if (
      Math.abs(off[ix]) > STILL_SHIFT ||
      Math.abs(off[iy]) > STILL_SHIFT ||
      Math.abs(vel[ix]) > STILL_SPEED ||
      Math.abs(vel[iy]) > STILL_SPEED
    ) {
      moving = true;
    }
  }
  if (!moving) {
    off.fill(0);
    vel.fill(0);
  }
  return moving;
}

/**
 * The point nearest to (x, y) as it is drawn now, within `reach` map units, among the points
 * `allowed` lets through; -1 when none is that close.
 */
export function nearestIndex(
  m: Motion,
  x: number,
  y: number,
  reach: number,
  allowed: (i: number) => boolean,
): number {
  let best = -1;
  let bestDistance = reach;
  for (let i = 0; i < m.n; i++) {
    if (!allowed(i)) continue;
    const d = Math.hypot(xOf(m, i) - x, yOf(m, i) - y);
    if (d < bestDistance) {
      bestDistance = d;
      best = i;
    }
  }
  return best;
}

/** A coordinate as written into the drawing: one decimal place is finer than a screen pixel. */
export const tenth = (v: number) => Math.round(v * 10) / 10;

/** The given links as one SVG path through the points where they are now. */
export function linesPath(m: Motion, edges: readonly (readonly [number, number])[]): string {
  let d = "";
  for (const [a, b] of edges) {
    d += `M${tenth(xOf(m, a))} ${tenth(yOf(m, a))}L${tenth(xOf(m, b))} ${tenth(yOf(m, b))}`;
  }
  return d;
}

/** Frames measured before deciding whether the device keeps up. */
export const SAMPLE_FRAMES = 12;
/** Frames further apart than this come slower than 30 a second: the motion would stutter. */
const SLOW_FRAME_MS = 34;

/**
 * Whether the device is too slow for the animation: the typical (median) time between frames,
 * taken over the first `SAMPLE_FRAMES`, is above the limit. The time between frames includes the
 * browser's own painting of the points and links, not only our script. One slow frame (the page
 * still loading) does not decide. Fewer samples than needed = not known yet = not too slow.
 */
export function tooSlow(frameGapsMs: readonly number[]): boolean {
  if (frameGapsMs.length < SAMPLE_FRAMES) return false;
  const sorted = [...frameGapsMs].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] > SLOW_FRAME_MS;
}

/**
 * How a point is drawn. The focus is the point under the pointer, or else the picked one; its
 * links decide who steps back. "on" = the picked entry; "hover" = the point under the pointer;
 * "dim" = stepped back because an entry is picked or its category is hidden; "far" = stepped back
 * only while the pointer rests on another point; "" = drawn fully.
 */
export function dotState(o: {
  isPicked: boolean;
  isFocus: boolean;
  isNear: boolean;
  categoryShown: boolean;
  anyFocus: boolean;
  anyPicked: boolean;
}): "on" | "hover" | "dim" | "far" | "" {
  if (!o.categoryShown) return "dim";
  if (o.isPicked) return "on";
  if (o.isFocus) return "hover";
  if (!o.anyFocus || o.isNear) return "";
  return o.anyPicked ? "dim" : "far";
}

/** The entry under the mouse, unless its category has been hidden since the mouse stopped there. */
export function hoveredSlug(
  slugs: readonly string[],
  index: number,
  isShown: (slug: string) => boolean,
): string | null {
  const slug = index >= 0 ? slugs[index] : undefined;
  return slug !== undefined && isShown(slug) ? slug : null;
}
