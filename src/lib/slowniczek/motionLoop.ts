import { pull, SAMPLE_FRAMES, settle, step, tooSlow, type Motion } from "./motion";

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
  /** The device did not keep up: the map no longer moves by itself. */
  isWeak: () => boolean;
  stop: () => void;
};

export type LoopParts = {
  motion: Motion;
  /**
   * Writes the places to the picture. `resting` = everything is back in place; `light` = skip the
   * web of all links (the device does not keep up).
   */
  draw: (resting: boolean, light: boolean) => void;
  /** Nothing ever moves (the reader asked for reduced motion, or the picture is not as expected). */
  still: boolean;
  /** Called once, when the device turns out not to keep up. */
  onWeak?: () => void;
  now: () => number;
  requestFrame: (frame: (now: number) => void) => number;
  cancelFrame: (id: number) => void;
};

export function createLoop(parts: LoopParts): Loop {
  const { motion, draw } = parts;
  let weak = false;
  let frameId = 0;
  let last = 0;
  /** The first frame after a pause says nothing about the pace of the device. */
  let fresh = true;
  const gaps: number[] = [];

  /** Whether this frame showed the device is too slow and the map's own motion was ended. */
  const gaveUp = (gap: number): boolean => {
    if (fresh || weak || gaps.length >= SAMPLE_FRAMES) return false;
    gaps.push(gap);
    if (!tooSlow(gaps)) return false;
    weak = true;
    parts.onWeak?.();
    // While the reader holds a point nothing is cut short: the points keep following the drag and
    // return when it ends (drawn without the web of links from now on).
    if (motion.held !== -1) return false;
    // Otherwise whatever the map started by itself ends here.
    settle(motion);
    draw(true, true);
    return true;
  };
  const frame = (now: number) => {
    const gap = now - last;
    last = now;
    const moving = step(motion, gap / 1000);
    draw(!moving, weak);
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
      if (parts.still || weak) return;
      pull(motion, i, speed);
      run();
    },
    isWeak: () => weak,
    stop: () => {
      if (frameId !== 0) parts.cancelFrame(frameId);
      frameId = 0;
    },
  };
}
