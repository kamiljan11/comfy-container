import { pull, SAMPLE_FRAMES, settle, step, tooSlow, type Motion } from "./motion";

/**
 * How much the device can take. "full" = everything moves; "light" = the web of all links is left
 * out while the map moves; "still" = the map does not move by itself, only a dragged point does.
 */
export type Pace = "full" | "light" | "still";
/**
 * The typical time between frames above which a pace is too much, and the pace that follows.
 * Under 30 frames a second the web of links goes; the motion itself only under about 14, because a
 * map that moves a little roughly is still better than one that does not.
 */
const LIMITS = {
  full: { ms: 34, next: "light" },
  light: { ms: 70, next: "still" },
} as const;

/**
 * A gap this long is not a slow device: the browser had stopped drawing (another window covers the
 * page, the tab is in the background; such a window gets about one frame a second). Measured on
 * 2026-12-23 in a healthy browser that the first version took for a slow one.
 */
export const PAUSED_MS = 500;

/**
 * The frame loop of the word map: asks for a frame while anything moves, steps the motion, has it
 * drawn, and watches whether the device keeps up. The browser's clock and frame callback are
 * passed in, so the loop runs the same in a test.
 */
export type Loop = {
  /** Starts asking for frames, unless they are already coming or nothing may move. */
  run: () => void;
  /** A picked entry draws its links towards itself; not on a device that does not keep up. */
  pullTowards: (i: number, speed: number) => void;
  pace: () => Pace;
  stop: () => void;
};

export type LoopParts = {
  motion: Motion;
  /** Draws the places as they are now. `resting` = everything is back in place, the last drawing. */
  draw: (resting: boolean, pace: Pace) => void;
  /** Nothing ever moves (the reader asked for reduced motion, or the picture is not as expected). */
  still: boolean;
  /** Called when the device turns out not to keep up at the pace it had. */
  onSlower?: (pace: Pace) => void;
  now: () => number;
  requestFrame: (frame: (now: number) => void) => number;
  cancelFrame: (id: number) => void;
};

export function createLoop(parts: LoopParts): Loop {
  const { motion, draw } = parts;
  let pace: Pace = "full";
  let frameId = 0;
  let last = 0;
  /** The first frame after a pause says nothing about the pace of the device. */
  let fresh = true;
  let gaps: number[] = [];

  /** Whether this frame showed that the map's own motion has to end. */
  const gaveUp = (gap: number): boolean => {
    if (fresh || pace === "still" || gap >= PAUSED_MS) return false;
    gaps.push(gap);
    if (gaps.length < SAMPLE_FRAMES) return false;
    // measured all the time, a dozen frames at a go: a drag costs more than the first swing
    const { ms, next } = LIMITS[pace];
    const slow = tooSlow(gaps, ms);
    gaps = [];
    if (!slow) return false;
    pace = next;
    parts.onSlower?.(pace);
    // While the reader holds a point nothing is cut short: the points keep following the drag and
    // return when it ends.
    if (pace !== "still" || motion.held !== -1) return false;
    settle(motion);
    draw(true, pace);
    return true;
  };
  const frame = (now: number) => {
    const gap = now - last;
    last = now;
    const moving = step(motion, gap / 1000);
    draw(!moving, pace);
    const ended = gaveUp(gap);
    fresh = false;
    frameId = moving && !ended ? parts.requestFrame(frame) : 0;
  };
  const run = () => {
    if (parts.still || frameId !== 0) return;
    last = parts.now();
    fresh = true;
    frameId = parts.requestFrame(frame);
  };
  return {
    run,
    pullTowards: (i, speed) => {
      if (parts.still || pace === "still") return;
      pull(motion, i, speed);
      run();
    },
    pace: () => pace,
    stop: () => {
      if (frameId !== 0) parts.cancelFrame(frameId);
      frameId = 0;
    },
  };
}
