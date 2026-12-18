/**
 * The robot that takes over from the hero terminal once it is off screen: it types what the page
 * thread is drawing. Pure helpers: which section the line's tip is in, and how much of a line is
 * typed after some time.
 */

/** Index of the section the height `y` is in (the last one starting at or above it); -1 above all. */
export function sectionAt(tops: readonly number[], y: number): number {
  let at = -1;
  for (let i = 0; i < tops.length; i++) {
    if (tops[i] <= y) at = i;
    else break;
  }
  return at;
}

/** How many characters of a line are typed `elapsedMs` after it started, at `msPerChar`. */
export function typedLength(text: string, elapsedMs: number, msPerChar: number): number {
  if (msPerChar <= 0) return text.length;
  return Math.min(text.length, Math.max(0, Math.floor(elapsedMs / msPerChar)));
}
