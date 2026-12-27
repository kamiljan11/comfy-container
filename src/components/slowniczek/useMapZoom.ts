import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { keepPlace, pinchStep } from "../../lib/slowniczek/pinch";

type Place = { x: number; y: number };

/**
 * The view of the word map while it is zoomed: two fingers zoom it (one finger scrolls the page, or the map
 * once it is larger than its frame), and what was under the fingers, or in the middle for the buttons, stays
 * there. Before, every zoom showed the empty top left corner of the map.
 */
export function useMapZoom(
  {
    scroll,
    stage,
  }: { scroll: RefObject<HTMLElement | null>; stage: RefObject<HTMLElement | null> },
  zoom: number,
  step: (by: 1 | -1) => void,
) {
  /** the view as last seen: read before the new size is laid out, when it is too late to ask */
  const seen = useRef({ left: 0, top: 0, size: 0, marginX: 0, w: 0, h: 0 });
  const pinchAt = useRef<Place | null>(null);
  const latest = useRef(step);
  useEffect(() => {
    latest.current = step;
  });

  useLayoutEffect(() => {
    const box = scroll.current;
    const drawing = stage.current;
    if (!box || !drawing) return;
    const was = seen.current;
    const size = drawing.offsetWidth;
    if (was.size > 0 && was.size !== size) {
      const at = pinchAt.current;
      const common = { sizeBefore: was.size, sizeNow: size };
      box.scrollLeft = keepPlace({
        ...common,
        scroll: was.left,
        margin: was.marginX,
        placeBefore: at?.x ?? was.w / 2,
        placeNow: at?.x ?? box.clientWidth / 2,
      });
      box.scrollTop = keepPlace({
        ...common,
        scroll: was.top,
        margin: 0,
        placeBefore: at?.y ?? was.h / 2,
        placeNow: at?.y ?? box.clientHeight / 2,
      });
    }
    pinchAt.current = null;
    const look = () => {
      seen.current = {
        left: box.scrollLeft,
        top: box.scrollTop,
        size: drawing.offsetWidth,
        marginX: Math.max(0, (box.clientWidth - drawing.offsetWidth) / 2),
        w: box.clientWidth,
        h: box.clientHeight,
      };
    };
    look();
    box.addEventListener("scroll", look, { passive: true });
    const resized = new ResizeObserver(look);
    resized.observe(box);
    return () => {
      box.removeEventListener("scroll", look);
      resized.disconnect();
    };
  }, [zoom, scroll, stage]);

  useEffect(() => {
    const box = scroll.current;
    if (!box) return;
    let from = 0;
    const apart = (t: TouchList) =>
      Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    // Heard only while two fingers are down: a browser that has to ask a page before each move of a finger waits
    // for everything else the page does, and the map held the finger that only wanted to scroll past it.
    const blocking = { passive: false } as const;
    const onStart = (ev: TouchEvent) => {
      from = ev.touches.length === 2 ? apart(ev.touches) : 0;
      if (from > 0) box.addEventListener("touchmove", onMove, blocking);
      else box.removeEventListener("touchmove", onMove);
    };
    const onMove = (ev: TouchEvent) => {
      if (ev.touches.length !== 2 || from === 0) return;
      // the browser would scroll the page with the same two fingers
      if (ev.cancelable) ev.preventDefault();
      const now = apart(ev.touches);
      const by = pinchStep(from, now);
      if (by === 0) return;
      from = now;
      const r = box.getBoundingClientRect();
      pinchAt.current = {
        x: (ev.touches[0].clientX + ev.touches[1].clientX) / 2 - r.left,
        y: (ev.touches[0].clientY + ev.touches[1].clientY) / 2 - r.top,
      };
      latest.current(by);
    };
    // at the largest or smallest zoom nothing is drawn anew, so the place of the fingers would wait
    // for the next press on + or -
    const onEnd = () => {
      pinchAt.current = null;
      box.removeEventListener("touchmove", onMove);
    };
    box.addEventListener("touchstart", onStart, { passive: true });
    box.addEventListener("touchend", onEnd, { passive: true });
    box.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      box.removeEventListener("touchstart", onStart);
      box.removeEventListener("touchend", onEnd);
      box.removeEventListener("touchcancel", onEnd);
      box.removeEventListener("touchmove", onMove);
    };
  }, [scroll]);
}
