/**
 * The current along the page thread: a drawn length that flows towards a target length, at least at a
 * steady speed (so the line visibly runs into a card and back) and faster the further behind it is (a
 * jump to the form catches up in about a second, not ten), or at once with reduced motion.
 * Frame scheduling is injected: `window` in the page, a fake in tests.
 */
export interface FlowEnv {
  requestAnimationFrame(cb: (now: number) => void): number;
  cancelAnimationFrame(id: number): void;
  now(): number;
}

export interface Flow {
  /** where the line should get to; starts flowing if it is not there */
  aim(length: number): void;
  /** the length drawn now */
  drawn(): number;
  /** set the drawn length without flowing (a new shape) and paint it */
  reset(length: number): void;
  stop(): void;
}

export function createFlow(
  env: FlowEnv,
  paint: (length: number) => void,
  { speed, instant, catchUp = 4 }: { speed: number; instant: boolean; catchUp?: number },
): Flow {
  let target = 0;
  let drawn = 0;
  let frame = 0;
  let last = 0;
  const step = (now: number) => {
    // a long pause (background tab) must not turn into one big jump
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const gap = target - drawn;
    const max = Math.max(speed, Math.abs(gap) * catchUp) * dt;
    drawn = instant || Math.abs(gap) <= max ? target : drawn + Math.sign(gap) * max;
    paint(drawn);
    frame = drawn === target ? 0 : env.requestAnimationFrame(step);
  };
  return {
    aim(length) {
      target = length;
      if (frame || drawn === target) return;
      last = env.now();
      frame = env.requestAnimationFrame(step);
    },
    drawn: () => drawn,
    reset(length) {
      drawn = length;
      paint(drawn);
    },
    stop() {
      env.cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
