/** Smaller moves are a trembling finger, not a direction. */
const TREMBLE = 4;
/** At the first screen and at the end of the page the button has room of its own. */
const TOP = 240;
const END = 120;

/** Whether a floating button should be out of the way after a scroll from one place to another:
 *  away while reading down, back on the way up, at the top and at the end of the page. */
export function stepsAside({
  from,
  to,
  left,
  now,
}: {
  from: number;
  to: number;
  /** What is still below the window. */
  left: number;
  now: boolean;
}): boolean {
  if (to < TOP || left < END) return false;
  return Math.abs(to - from) < TREMBLE ? now : to > from;
}
