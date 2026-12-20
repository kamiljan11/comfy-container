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
 * How long the robot takes to type `line` (the queue of its lines waits for that). No line (or no
 * typing, reduced motion) = 0.
 */
export function revealDelay(line: string | undefined, msPerChar: number): number {
  if (!line || msPerChar <= 0) return 0;
  return line.length * msPerChar + 150;
}

/**
 * Which sections show when the thread reaches `current`: everything above it and `current` itself,
 * at once. The robot types its line alongside; a section never waits for it, so the line is never
 * ahead of what it reaches (Kamil 2026-12-19: on a fast scroll the elements came in after the line).
 */
export function sectionsToReveal(order: readonly string[], current: string): string[] {
  const i = order.indexOf(current);
  return i < 0 ? [] : order.slice(0, i + 1);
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
 * On a phone, once out, the robot goes back into the terminal only when the terminal's bottom is
 * this far (px) above the screen's bottom: the gap keeps a reader stopping with the terminal at the
 * edge from a fold-unfold loop.
 */
export const PHONE_BOT_IN_PX = 40;

/**
 * Whether the robot is out of the terminal: once the terminal is leaving the top of the screen (above
 * BOT_OUT_AT of it, still in sight, so its turn into the robot is seen), or,
 * running back up, while the line's tip is still below the terminal (the robot rides it and eats; it
 * jumps back into the terminal when the tip gets there). On a phone (`phone`) the robot is also out
 * while the terminal is not whole on screen: it sits below the copy there, and the line it is typing
 * (its last) is under the screen's edge (Kamil 2026-12-19: nobody sees it type), so the robot types it.
 */
export function botOut(s: {
  termBottom: number;
  /** a phone: the terminal sits below the copy, so the robot types until it is whole on screen */
  phone?: boolean;
  /** the screen's height: a terminal whole on screen has the robot back */
  viewHeight: number;
  rewinding: boolean;
  tipY: number | null;
  /** whether the robot is out now: it then stays out until the terminal is past BOT_IN_AT */
  wasOut?: boolean;
}): boolean {
  if (s.phone && s.termBottom > s.viewHeight - (s.wasOut ? PHONE_BOT_IN_PX : 0)) return true;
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

/** How fast the robot closes on where it should be (ms of an exponential ease): slow enough that
 * it does not chase every turn of the line across the page, which zigzags as it runs back. */
export const FOLLOW_EASE_MS = 260;
/** Its top speed (px per ms): a long way across the screen takes a moment, never one frame. */
export const FOLLOW_MAX_SPEED = 1;
/** Longest frame it catches up for at once (a stalled tab must not make it jump). */
export const FOLLOW_MAX_DT = 32;

/**
 * One frame of the robot moving toward where it should be: eased, never faster than
 * FOLLOW_MAX_SPEED (Kamil 2026-12-20: it jumped across the screen in one frame and it hurt to watch).
 */
export function followStep(
  cur: { x: number; y: number },
  target: { x: number; y: number },
  dtMs: number,
): { x: number; y: number } {
  const dt = Math.min(Math.max(dtMs, 0), FOLLOW_MAX_DT);
  const k = 1 - Math.exp(-dt / FOLLOW_EASE_MS);
  let dx = (target.x - cur.x) * k;
  let dy = (target.y - cur.y) * k;
  const len = Math.hypot(dx, dy);
  const max = FOLLOW_MAX_SPEED * dt;
  if (len > max) {
    dx *= max / len;
    dy *= max / len;
  }
  return { x: cur.x + dx, y: cur.y + dy };
}

/** Where its bubble turns to its left (share of the screen's width), and back to its right. */
export const SAY_LEFT_AT = 0.6;
export const SAY_RIGHT_AT = 0.4;

/**
 * Whether the robot's bubble is on its left while it eats along the line: on the right of the
 * screen it would run off it. Some slack between the two marks, so the line's turns across the
 * page do not swap it back and forth.
 */
export function bubbleOnLeft(wasLeft: boolean, centerX: number, viewWidth: number): boolean {
  if (wasLeft) return centerX > viewWidth * SAY_RIGHT_AT;
  return centerX > viewWidth * SAY_LEFT_AT;
}
