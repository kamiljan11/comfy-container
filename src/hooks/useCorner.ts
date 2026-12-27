import { useEffect, useState, type RefObject } from "react";
import { wordsIn } from "../lib/freeSpot";
import { pageRest } from "../lib/atRest";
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

type Spot = Record<"first" | "still" | "words" | "kept", boolean>;
const same = (a: Spot, b: Spot): boolean =>
  a.first === b.first && a.still === b.still && a.words === b.words && a.kept === b.kept;

/**
 * Whether a round button in the corner stands aside. It is there from the first moment on (Kamil, 26.12.2026:
 * it belongs in the corner), and the pages of the books keep that corner of the first screen free of words. Aside
 *   - while somebody reads down a phone, as the chat of the home page does; it comes back at a rest;
 *   - on the first screen and at a rest while reading down, when it would cover a word;
 *   - from the words in `keepFree` wherever the page stops, also on the way up.
 */
export function useCorner(
  button: RefObject<HTMLElement | null>,
  { keepFree, open }: { keepFree: string; open: boolean },
): boolean {
  const down = useStepAside();
  const [spot, setSpot] = useState({ first: true, still: true, words: false, kept: false });
  useEffect(() => {
    // an open window has words of its own over the corner; once it is closed the page is looked at anew
    if (open) return;
    let frame = 0;
    let timer = 0;
    const look = (still: boolean) => {
      const el = button.current;
      if (!el) return;
      // to find the words under the button takes a while: not under a finger that moves the page
      if (!still && pageRest().moving()) {
        const first = window.scrollY < FIRST;
        setSpot((old) => (!old.still && old.first === first ? old : { ...old, first, still }));
        return;
      }
      const words = wordsIn(placeOf(el), el);
      const seen = {
        first: window.scrollY < FIRST,
        still,
        words: words.length > 0,
        kept: words.some((word) => word.closest(keepFree)),
      };
      setSpot((old) => (same(old, seen) ? old : seen));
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
    timer = window.setTimeout(() => look(true), STILL_MS); // a window that is closing may still be there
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
  }, [button, keepFree, open]);
  if (spot.kept) return true;
  if (down) return !spot.still || spot.words;
  return spot.first && spot.words;
}
