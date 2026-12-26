import { useEffect, useState, type RefObject } from "react";
import { isFree, meets } from "../lib/freeSpot";
import { useStepAside } from "./useStepAside";

/** So long after the last move the page stands still. */
const STILL_MS = 250;
/** The first screen, as in stepAside.ts. */
const FIRST = 240;

/** Not what a folded list hides. Browsers of before 2024 cannot tell; there the button rather goes. */
const isSeen = (el: Element): boolean => !("checkVisibility" in el) || el.checkVisibility();

/** Where the button has its place, also while it is away from it. */
function placeOf(el: HTMLElement): DOMRect {
  const css = getComputedStyle(el);
  const right = document.documentElement.clientWidth - (parseFloat(css.right) || 0);
  const bottom = window.innerHeight - (parseFloat(css.bottom) || 0);
  const { offsetWidth: width, offsetHeight: height } = el;
  return new DOMRect(right - width, bottom - height, width, height);
}

/**
 * Whether a round button in the corner stands aside. The chat of the home page only does so while somebody
 * reads down a phone; this one stands beside books, so on top of that
 *   - it never lies on what `keepFree` names, wherever the page stops;
 *   - on the first screen, before anybody has moved, it comes only when nothing lies under it;
 *   - while reading down it comes back at every rest where its place is empty.
 */
export function useCorner(button: RefObject<HTMLElement | null>, keepFree: string): boolean {
  const down = useStepAside();
  const [room, setRoom] = useState({ first: true, taken: false, empty: false });
  useEffect(() => {
    let frame = 0;
    let timer = 0;
    const look = (still: boolean) => {
      const el = button.current;
      if (!el) return;
      const place = placeOf(el);
      setRoom({
        first: window.scrollY < FIRST,
        taken: [...document.querySelectorAll(keepFree)].some(
          (x) => meets(x.getBoundingClientRect(), place) && isSeen(x),
        ),
        empty: still && isFree(place, el),
      });
    };
    const soon = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        look(false);
      });
      clearTimeout(timer);
      timer = window.setTimeout(() => look(true), STILL_MS);
    };
    soon();
    // pictures, letters and the install card come after the first look
    const grown = new ResizeObserver(soon);
    grown.observe(document.body);
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      grown.disconnect();
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
    };
  }, [button, keepFree]);
  return room.taken || ((down || room.first) && !room.empty);
}
