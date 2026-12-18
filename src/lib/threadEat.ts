/**
 * Scrolling back up: the thread runs back (orange, kurs.css) and "eats" what it leaves, a bite out of
 * each element it pulls out of; going down again restores them. Pure: the direction from two lengths,
 * and an element's state from where the thread is.
 */

/** Rewinding when the drawn length went back; standing still keeps the last direction. */
export function isRewinding(prevLength: number, length: number, wasRewinding: boolean): boolean {
  if (length < prevLength - 0.5) return true;
  if (length > prevLength + 0.5) return false;
  return wasRewinding;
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
