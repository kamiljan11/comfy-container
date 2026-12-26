import { useEffect, useState, type RefObject } from "react";
import { meets } from "../lib/freeSpot";

/** Not what a folded list hides. Browsers of before 2024 cannot tell; there the button rather goes. */
const isSeen = (el: Element): boolean => !("checkVisibility" in el) || el.checkVisibility();

/** Whether something that has to stay free lies where a fixed button has its place. Asked of the place and
 *  not of the button, which may be away from it; and of what stands on the page now, because a card may be
 *  drawn anew. */
export function useOver(button: RefObject<HTMLElement | null>, selector: string): boolean {
  const [over, setOver] = useState(false);
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const el = button.current;
      if (!el) return;
      const css = getComputedStyle(el);
      const right = document.documentElement.clientWidth - (parseFloat(css.right) || 0);
      const bottom = window.innerHeight - (parseFloat(css.bottom) || 0);
      const place = { left: right - el.offsetWidth, right, top: bottom - el.offsetHeight, bottom };
      setOver(
        [...document.querySelectorAll(selector)].some(
          (free) => meets(free.getBoundingClientRect(), place) && isSeen(free),
        ),
      );
    };
    const soon = () => {
      frame ||= requestAnimationFrame(look);
    };
    soon();
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
    };
  }, [button, selector]);
  return over;
}
