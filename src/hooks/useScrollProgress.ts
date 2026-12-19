import { useEffect, type RefObject } from "react";
import { trackProgress } from "../lib/scrollProgress";

/**
 * Follows the reader through `ref`: --p (0..1) on the block and data-reached on each child matching
 * `stepSelector` (logic and its tests: lib/scrollProgress). Without JS the CSS default (--p 1) shows
 * everything.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  stepSelector: string,
  /** where the line's tip sits, as a share of the viewport height from the top */
  anchor = 0.6,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return trackProgress(el, [...el.querySelectorAll<HTMLElement>(stepSelector)], window, anchor);
  }, [ref, stepSelector, anchor]);
}
