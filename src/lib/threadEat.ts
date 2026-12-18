/**
 * Scrolling back up: the thread runs back (orange, kurs.css) and "eats" what it leaves, a bite out of
 * each element it pulls out of; going down again restores them. Pure: the direction from two lengths,
 * and an element's state from where the thread is.
 */

/** How far back (px of thread) the reader must scroll before the robot starts eating: a nudge is not a turn. */
export const REWIND_PX = 80;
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
