/**
 * Scrolling back up: the thread runs back (orange, kurs.css) and "eats" what it leaves, a bite out of
 * each element it pulls out of; going down again restores them. Pure: the direction from two lengths,
 * and an element's state from where the thread is.
 */

/** How far back (px of thread) the reader must scroll before the robot starts eating: a nudge is not a turn. */
export const REWIND_PX = 40;
/** How far down again before it counts as going forward (and the robot is pleased). */
export const FORWARD_PX = 8;

/** The direction, and the furthest point reached in it (the turn is measured from there). */
export interface Direction {
  rewinding: boolean;
  extreme: number;
}

/**
 * The direction after the thread is drawn to `length`. Going down, the extreme is the furthest point;
 * running back more than REWIND_PX from it turns to rewinding. Rewinding, the extreme is the highest
 * point; FORWARD_PX down from it turns forward again. Standing still keeps the direction.
 */
export function nextDirection(d: Direction, length: number): Direction {
  if (!d.rewinding) {
    if (length < d.extreme - REWIND_PX) return { rewinding: true, extreme: length };
    return { rewinding: false, extreme: Math.max(d.extreme, length) };
  }
  if (length > d.extreme + FORWARD_PX) return { rewinding: false, extreme: length };
  return { rewinding: true, extreme: Math.min(d.extreme, length) };
}

export interface StopState {
  lit: boolean;
  eaten: boolean;
}

/**
 * An element at `at` along the thread when `length` is drawn: lit once reached; eaten when the thread
 * runs back out of a lit one, and it stays eaten until it is lit again.
 */
export function stopState(
  prev: StopState,
  at: number,
  length: number,
  rewinding: boolean,
): StopState {
  const lit = at <= length + 0.5;
  if (lit) return { lit, eaten: false };
  return { lit, eaten: prev.eaten || (rewinding && prev.lit) };
}

/**
 * Where the bite goes in an element: the point the thread meets it, as percentages of its box (kept
 * off the very edge, so the bite takes a mouthful of content, not of the margin).
 */
export function bitePoint(
  at: { x: number; y: number },
  box: { left: number; top: number; width: number; height: number },
): { x: number; y: number } {
  const pct = (v: number, size: number) =>
    size > 0 ? Math.round(Math.min(92, Math.max(8, (v / size) * 100))) : 50;
  return { x: pct(at.x - box.left, box.width), y: pct(at.y - box.top, box.height) };
}

/**
 * Running back up, the robot eats the line this far (px) above the screen's bottom, not at the
 * reading line: there it sat beside the text being read and covered it after even a short scroll
 * back (Kamil 2026-12-19, "eating from below, not from the side"). 76 px robot centred on the tip:
 * 48 keeps it whole on screen.
 */
export const EAT_ABOVE_BOTTOM_PX = 48;

/**
 * Where the line should be drawn to. Reading on (`rewinding` false) it follows the reading line, but
 * never back: a nudge up leaves it where it was. Running back it waits until the eating line (near the
 * screen's bottom) passes above its tip, then is eaten along that line. So the line never moves against
 * the reader, and the robot eats at the bottom of the screen. `prev` null (a new shape): start fresh.
 */
export function aimLength(s: {
  /** the line's length at the reading line */
  reading: number;
  /** the line's length at the eating line, near the screen's bottom */
  eating: number;
  prev: number | null;
  rewinding: boolean;
}): number {
  if (s.prev === null) return s.rewinding ? s.eating : s.reading;
  return s.rewinding ? Math.min(s.prev, s.eating) : Math.max(s.prev, s.reading);
}
