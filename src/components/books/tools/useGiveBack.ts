import { useLayoutEffect, type RefObject } from "react";

/** A strip that goes away with the focus in it gives the focus to the button that started it; the browser
 *  would drop it to the top of the page. */
export function useGiveBack(
  root: RefObject<HTMLElement | null>,
  strip: RefObject<HTMLElement | null>,
  button: string,
) {
  useLayoutEffect(() => {
    const [el, mine] = [root.current, strip.current];
    return () => {
      if (!mine?.contains(document.activeElement)) return;
      // the button is hidden as long as the strip stands in its place
      setTimeout(() => {
        if (document.activeElement !== document.body) return;
        el?.querySelector<HTMLElement>(button)?.focus({ preventScroll: true });
      }, 50);
    };
  }, [root, strip, button]);
}
