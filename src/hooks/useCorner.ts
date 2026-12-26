import { useEffect, useState, type RefObject } from "react";
import { holdsWords } from "../lib/freeSpot";
import { useStepAside } from "./useStepAside";

/** So long after the last move the page stands still. */
const STILL_MS = 250;
/** The first screen, as in stepAside.ts. */
const FIRST = 240;

/** Where the button has its place, also while it is away from it. */
function placeOf(el: HTMLElement): DOMRect {
  const css = getComputedStyle(el);
  const right = document.documentElement.clientWidth - (parseFloat(css.right) || 0);
  const bottom = window.innerHeight - (parseFloat(css.bottom) || 0);
  const { offsetWidth: width, offsetHeight: height } = el;
  return new DOMRect(right - width, bottom - height, width, height);
}

/**
 * Whether a round button in the corner stands aside. It is there from the first moment on (Kamil, 26.12.2026:
 * it belongs in the corner), and the pages of the books keep that corner of the first screen free of words. Aside
 *   - while somebody reads down a phone, as the chat of the home page does; it comes back at a rest;
 *   - on the first screen and at a rest while reading down, when it would cover a word;
 *   - from the words in `keepFree` wherever the page stops, also on the way up.
 */
export function useCorner(button: RefObject<HTMLElement | null>, keepFree: string): boolean {
  const down = useStepAside();
  const [spot, setSpot] = useState({ first: true, still: true, words: false, kept: false });
  useEffect(() => {
    let frame = 0;
    let timer = 0;
    const look = (still: boolean) => {
      const el = button.current;
      if (!el) return;
      const place = placeOf(el);
      setSpot({
        first: window.scrollY < FIRST,
        still,
        words: holdsWords(place, el),
        kept: holdsWords(place, el, keepFree),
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
    look(true);
    // pictures, letters and the install card come after the first look
    const grown = new ResizeObserver(() => look(true));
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
  if (spot.kept) return true;
  if (down) return !spot.still || spot.words;
  return spot.first && spot.words;
}
