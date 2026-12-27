/**
 * How far the reader has got through a block, 0..1: the share of the block above a reading line
 * at `anchor` of the viewport height (0.6 = a bit below the middle, where the eye is when reading).
 */
export function pathProgress(top: number, height: number, viewportH: number, anchor = 0.6): number {
  if (height <= 0) return 1;
  const p = (viewportH * anchor - top) / height;
  return Math.min(1, Math.max(0, p));
}

/** What trackProgress needs from the browser; `window` fits, tests pass a fake. */
export interface ProgressEnv {
  readonly innerHeight: number;
  matchMedia(query: string): { matches: boolean };
  requestAnimationFrame(cb: () => void): number;
  cancelAnimationFrame(id: number): void;
  addEventListener(type: "scroll" | "resize", cb: () => void, opts?: { passive: boolean }): void;
  removeEventListener(type: "scroll" | "resize", cb: () => void): void;
  ResizeObserver: new (cb: () => void) => { observe(el: Element): void; disconnect(): void };
}

/** The block being followed: `window`'s HTMLElement fits. */
export interface ProgressBlock extends Element {
  readonly offsetHeight: number;
  readonly style: { setProperty(name: string, value: string): void };
  toggleAttribute(name: string, force: boolean): boolean;
}

/** One step inside the block (a level, a section). */
export interface ProgressStep {
  readonly offsetTop: number;
  toggleAttribute(name: string, force: boolean): boolean;
}

/**
 * Writes the reader's progress through `block` as the CSS variable --p (0..1), marks the block with
 * data-followed (CSS hides what is not reached only then) and each step with data-reached once the
 * progress line has passed its top. First everything is measured, then written: this runs on every
 * frame of a scroll, and a measure after a write makes the browser lay the page out once more. Follows scroll, resize and the
 * block's own size changes (an opened lesson); with reduced motion everything is shown at once.
 * Returns the cleanup.
 */
export function trackProgress(
  block: ProgressBlock,
  steps: readonly ProgressStep[],
  env: ProgressEnv,
  anchor = 0.6,
  /** also told every progress, for drawing that CSS alone cannot do */
  onProgress?: (progress: number) => void,
): () => void {
  let written = "";
  const set = (progress: number) => {
    const line = progress * block.offsetHeight;
    const reached = steps.map((step) => step.offsetTop <= line + 1);
    onProgress?.(progress);
    const p = progress.toFixed(4);
    if (p !== written) block.style.setProperty("--p", p);
    written = p;
    block.toggleAttribute("data-followed", true);
    steps.forEach((step, i) => step.toggleAttribute("data-reached", reached[i]));
  };
  if (env.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    set(1);
    return () => {};
  }
  let frame = 0;
  const update = () => {
    frame = 0;
    const rect = block.getBoundingClientRect();
    set(pathProgress(rect.top, rect.height, env.innerHeight, anchor));
  };
  const schedule = () => {
    if (!frame) frame = env.requestAnimationFrame(update);
  };
  update();
  env.addEventListener("scroll", schedule, { passive: true });
  env.addEventListener("resize", schedule);
  // a part of the block that slides in (transform) is measured mid-move; re-measure once it lands
  // (transitions inside the block bubble here too; one rAF-coalesced measure each, never a loop)
  block.addEventListener("transitionend", schedule);
  const observer = new env.ResizeObserver(schedule);
  observer.observe(block);
  return () => {
    observer.disconnect();
    env.cancelAnimationFrame(frame);
    env.removeEventListener("scroll", schedule);
    env.removeEventListener("resize", schedule);
    block.removeEventListener("transitionend", schedule);
  };
}
