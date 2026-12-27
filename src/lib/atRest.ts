/**
 * When something on the page may move by itself (docs/adr, "the finger first"): only while it is on the screen, the
 * tab is open, and, on a touch screen, nobody moves the page. On a phone every loop shares one thread with the
 * scrolling, so a loop that runs under the finger makes the page stop and jump after it. A mouse wheel does not wait
 * for that thread, so on a computer moving the page stops nothing.
 */

/** So long after the last touch or scroll the page stands still. */
export const REST_MS = 200;
/** A finger that lies on the glass this long without moving the page is not scrolling. */
export const HELD_MS = 1500;
/** The same words as in the phone block at the end of site.css. */
export const TOUCH_SCREEN = "(pointer: coarse)";

const HALF_FRAME_MS = 8;
/** How often a phone draws what types itself or drifts: enough for the eye, a quarter of the work. */
export const TOUCH_FRAME_MS = 1000 / 15;

export const isTouchScreen = (): boolean => window.matchMedia(TOUCH_SCREEN).matches;

const PASSIVE = { passive: true, capture: true } as const;

type RestWindow = Pick<Window, "setTimeout" | "clearTimeout"> & {
  addEventListener(kind: string, on: (e: Event) => void, options: typeof PASSIVE): void;
  matchMedia(query: string): { matches: boolean };
};

export interface Rest {
  /** somebody moves the page with a finger, or it still runs on after one */
  moving(): boolean;
  /** told when that changes; returns the end of it */
  watch(on: () => void): () => void;
}

export function createRest(win: RestWindow): Rest {
  const watchers = new Set<() => void>();
  let moving = false;
  let timer = 0;
  const set = (now: boolean) => {
    if (moving === now) return;
    moving = now;
    [...watchers].forEach((on) => {
      on();
    });
  };
  const wait = (ms: number) => {
    win.clearTimeout(timer);
    timer = win.setTimeout(() => {
      set(false);
    }, ms);
  };
  let finger = false;
  const onTouch = (e: Event) => {
    finger = (e as TouchEvent).touches.length > 0;
    set(true);
    wait(finger ? HELD_MS : REST_MS);
  };
  const onScroll = () => {
    // a page moved by a mouse or by a script, on a screen without touch, stops nothing
    if (!moving && !win.matchMedia(TOUCH_SCREEN).matches) return;
    set(true);
    wait(finger ? HELD_MS : REST_MS);
  };
  for (const kind of ["touchstart", "touchmove", "touchend", "touchcancel"])
    win.addEventListener(kind, onTouch, PASSIVE);
  win.addEventListener("scroll", onScroll, PASSIVE);
  return {
    moving: () => moving,
    watch(on) {
      watchers.add(on);
      return () => {
        watchers.delete(on);
      };
    },
  };
}

let shared: Rest | undefined;
/** One for the whole page, made when the first part asks. */
export const pageRest = (): Rest => (shared ??= createRest(window));

/** Starts what moves, and returns what stops it. */
export type Run = () => () => void;

/**
 * Runs `run` while `el` is on the screen, the tab is open and the page stands still, and stops it otherwise.
 * It may start and stop many times. Returns the end of it.
 */
export function whileSeen(
  el: Element,
  run: Run,
  options: IntersectionObserverInit = {},
  rest: Rest = pageRest(),
): () => void {
  let seen = false;
  let stop: (() => void) | undefined;
  const look = () => {
    const may = seen && !document.hidden && !rest.moving();
    if (may) stop ??= run();
    else {
      stop?.();
      stop = undefined;
    }
  };
  const watch = new IntersectionObserver((entries) => {
    seen = entries[entries.length - 1]?.isIntersecting ?? seen;
    look();
  }, options);
  watch.observe(el);
  document.addEventListener("visibilitychange", look);
  const unwatch = rest.watch(look);
  return () => {
    watch.disconnect();
    document.removeEventListener("visibilitychange", look);
    unwatch();
    stop?.();
    stop = undefined;
  };
}

/**
 * `draw` on every frame, or not more often than once in `every` milliseconds: between two drawings the page then really
 * rests, instead of being asked at every frame. Ends by itself when `draw` returns false. Returns the end of it.
 */
export function frames(draw: (now: number) => unknown, every = 0): () => void {
  let frame = 0;
  let timer = 0;
  const ask = () => {
    frame = requestAnimationFrame((now) => {
      if (draw(now) === false) return;
      // half a frame early: the next frame of the screen is then the right one
      if (every) timer = window.setTimeout(ask, every - HALF_FRAME_MS);
      else ask();
    });
  };
  ask();
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
  };
}

/** `frames` while `el` is seen and the page stands still. */
export function framesWhileSeen(
  el: Element,
  draw: (now: number) => void,
  { every, ...options }: IntersectionObserverInit & { every?: number } = {},
): () => void {
  return whileSeen(el, () => frames(draw, every), options);
}
