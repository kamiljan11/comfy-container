/**
 * A small game under the hero lens: bugs hidden in the code under the page. Move the lens to find
 * one and click to catch it. Pure: where the bugs sit (fractions of the area, spread out and away
 * from the edges), which one a click hits, and the score line.
 */
export interface Bug {
  /** 0..1 across the area */
  x: number;
  /** 0..1 down the area */
  y: number;
}

/** Fixed spots spread over the hero, all within the first screen (1280x720 up), so everyone gets the same game (and SSR matches). */
export const BUGS: readonly Bug[] = [
  { x: 0.12, y: 0.32 },
  { x: 0.41, y: 0.71 },
  { x: 0.63, y: 0.2 },
  { x: 0.86, y: 0.55 },
  { x: 0.22, y: 0.6 },
];

/** The uncaught bug within `radius` px of the click at (px, py) in an area `w` x `h`, else -1. */
export function bugAt(
  bugs: readonly Bug[],
  caught: ReadonlySet<number>,
  px: number,
  py: number,
  w: number,
  h: number,
  radius: number,
): number {
  let best = -1;
  let bestD = radius;
  bugs.forEach((b, i) => {
    if (caught.has(i)) return;
    const d = Math.hypot(b.x * w - px, b.y * h - py);
    if (d <= bestD) {
      best = i;
      bestD = d;
    }
  });
  return best;
}

/** The score line: the invitation before the first catch, the count after, the win at the end. */
export function scoreLine(
  caught: number,
  total: number,
  text: { start: string; count: string; win: string },
): string {
  const fill = (s: string) => s.replace("{n}", String(caught)).replace("{total}", String(total));
  if (caught <= 0) return fill(text.start);
  if (caught >= total) return fill(text.win);
  return fill(text.count);
}
