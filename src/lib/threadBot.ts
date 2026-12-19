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

/** Typing speed of the robot, ms per character (ThreadBot). */
export const BOT_MS_PER_CHAR = 20;

/**
 * How long a section waits before it shows: the robot first types its line, then the section comes
 * in. No line (or no typing, reduced motion) = at once.
 */
export function revealDelay(line: string | undefined, msPerChar: number): number {
  if (!line || msPerChar <= 0) return 0;
  return line.length * msPerChar + 150;
}

/**
 * Which sections show now and which one after the robot's line, when the thread reaches `current`:
 * everything above it at once (a fast scroll may skip their lines), `current` itself after the line.
 */
export function sectionsToReveal(
  order: readonly string[],
  current: string,
): { now: string[]; after: string | null } {
  const i = order.indexOf(current);
  if (i < 0) return { now: [], after: null };
  return { now: order.slice(0, i), after: current };
}

/**
 * Sections to show at once because the reader is ahead of the thread (a fast scroll): everything up
 * to and including the section at the reader's eye (`readerIndex`) when that is past the section the
 * thread is drawing (`tipIndex`, -1 = none yet). Reading at the thread's pace returns nothing: there
 * the robot types first.
 */
export function aheadOfThread(
  order: readonly string[],
  tipIndex: number,
  readerIndex: number,
): string[] {
  // one section ahead is ordinary reading (the thread catches up in a moment); two or more is a flick
  if (readerIndex < tipIndex + 2 || readerIndex < 0) return [];
  return order.slice(0, Math.min(readerIndex, order.length - 1) + 1);
}

/** The terminal's bottom above this share of the screen: the robot comes out of it. */
export const BOT_OUT_AT = 0.3;
/**
 * Once out, the robot goes back into the terminal only when its bottom is below this share of the
 * screen. The gap to BOT_OUT_AT keeps a reader who stops at the edge from seeing the terminal fold
 * and unfold in a loop (Kamil 2026-12-19: "either one or the other, never in between").
 */
export const BOT_IN_AT = 0.45;

/**
 * Whether the robot is out of the terminal: once the terminal is leaving the top of the screen (above
 * BOT_OUT_AT of it, still in sight, so its turn into the robot is seen), or,
 * running back up, while the line's tip is still below the terminal (the robot rides it and eats; it
 * jumps back into the terminal when the tip gets there). On a phone the terminal sits below the copy:
 * not being on screen yet does not count.
 */
export function botOut(s: {
  termBottom: number;
  /** the screen's height: a terminal whole on screen has the robot back */
  viewHeight: number;
  rewinding: boolean;
  tipY: number | null;
  /** whether the robot is out now: it then stays out until the terminal is past BOT_IN_AT */
  wasOut?: boolean;
}): boolean {
  // out as the terminal leaves the top of the screen (still in sight, so its turn into the robot is
  // seen); back in once it is well on screen again
  if (s.termBottom < s.viewHeight * (s.wasOut ? BOT_IN_AT : BOT_OUT_AT)) return true;
  if (s.termBottom <= s.viewHeight) return false;
  return s.rewinding && s.tipY !== null && s.tipY > s.termBottom + 24;
}

/** Scrolling faster than this (px per ms, over FLICK_WINDOW): a flick, what is on screen shows at once. */
export const FLICK_SPEED = 2.5;
/** The time the speed is measured over (ms): one wheel step is a jump, not a flick. */
export const FLICK_WINDOW = 250;

/** Whether a scroll of `dy` px over `dt` ms is a flick (an instant jump counts too). */
export function isFlick(dy: number, dt: number): boolean {
  if (dt <= 0) return Math.abs(dy) > 0;
  return Math.abs(dy) / dt > FLICK_SPEED;
}
