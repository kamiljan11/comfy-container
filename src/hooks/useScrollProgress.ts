import { useEffect, type RefObject } from "react";
import { pathProgress } from "../lib/scrollProgress";

/**
 * Writes the reader's progress through `ref` as the CSS variable --p (0..1) and marks each child
 * matching `stepSelector` with data-reached once the progress line has passed its top. Reduced
 * motion: everything at once (--p 1). Without JS the CSS default (--p 1) shows the whole path.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, stepSelector: string) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const steps = [...el.querySelectorAll<HTMLElement>(stepSelector)];
    const set = (p: number) => {
      el.style.setProperty("--p", p.toFixed(4));
      const line = p * el.offsetHeight;
      for (const s of steps) s.toggleAttribute("data-reached", s.offsetTop <= line + 1);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set(1);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      set(pathProgress(r.top, r.height, window.innerHeight));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // opening a lesson changes the block's height without a scroll
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, stepSelector]);
}
