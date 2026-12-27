import type { RefObject } from "react";
import { backToLine, lineOf, type Line } from "../line";

export const chaptersIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("main > .rd-chapter"),
];

/** Runs `act`, which changes what is on the page, and leaves the chapter being read where it is. */
export function unmoved(root: HTMLElement | null, act: () => void): void {
  // the same element before and after, whichever chapter is being read by then
  const here = root?.querySelector("[data-here]");
  const before = here?.getBoundingClientRect().top;
  const leaf = root?.dataset.leaf;
  act();
  // the chapter that was waited for is here, and its page has been turned to in the same moment
  if (root?.dataset.leaf !== leaf || before === undefined || !here?.isConnected) return;
  const after = here.getBoundingClientRect().top;
  if (after !== before) window.scrollBy({ top: after - before, behavior: "instant" });
}

export interface Steady {
  /** Remembers the line being read; among pages there is none (usePages.ts keeps its own place). */
  note: () => void;
  /** Goes back to that line: something above it has another height now. */
  hold: () => void;
  /** Runs one of many changes at rest, and leaves the text where it came to rest before the first of them. */
  still: (act: () => void) => void;
  /** Whether a scroll came from outside, and not from `still`. */
  moved: () => boolean;
  stop: () => void;
}

/** Keeps the text in its place while everything around it changes. */
export function keepSteady(root: RefObject<HTMLElement | null>): Steady {
  let line: Line | null = null;
  /** Where the text stood when it came to rest. The scroll goes by whole pixels: without this each of twenty
   *  chapters could leave the text half a pixel off, and all of them together three. With its chapter: another
   *  one may be entered in between, without a scroll. */
  let stood: { el: Element; top: number } | null = null;
  /** The scroll that `still` has left. */
  let placed = -1;
  const isPaged = () => root.current?.dataset.paged !== undefined;
  const note = () => {
    line = root.current && !isPaged() ? lineOf(root.current) : null;
  };
  const hold = () => {
    if (line && !isPaged()) backToLine(line);
  };
  // Faces that come late, a phone that is turned: what stands above has another height. Most browsers keep the
  // text in its place themselves, Safari only from version 27 on.
  const size = new ResizeObserver(hold);
  const main = root.current?.querySelector("main");
  if (main) size.observe(main);
  return {
    note,
    hold,
    still: (act) => {
      const here = root.current?.querySelector("[data-here]");
      if (!here) return;
      if (stood?.el !== here) stood = { el: here, top: here.getBoundingClientRect().top };
      act();
      const off = here.getBoundingClientRect().top - stood.top;
      if (Math.abs(off) > 0.5) window.scrollBy({ top: off, behavior: "instant" });
      placed = window.scrollY;
    },
    moved: () => {
      if (window.scrollY === placed) return false;
      stood = null;
      return true;
    },
    stop: () => size.disconnect(),
  };
}
