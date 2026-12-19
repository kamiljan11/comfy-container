import { useEffect, useRef, useState } from "react";
import { swipeIndex } from "../../lib/swipeRow";

/**
 * Under a row of cards that swipes sideways on a phone (the element just before it, [data-swipe]):
 * one dot per card, the one in view filled, and the word to swipe. Kamil 2026-12-19: on a phone it
 * was not clear which rows move sideways and which do not. The dots count the row's own cards, so
 * they cannot drift from it; a row that does not scroll (a wider screen, kurs.css hides the dots
 * there too) gets none. Decorative for screen readers: the row itself is the list.
 */
export function SwipeDots({ label }: { label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ count: 0, at: 0 });
  useEffect(() => {
    const row = host.current?.previousElementSibling;
    if (!(row instanceof HTMLElement) || !row.hasAttribute("data-swipe")) {
      console.warn("SwipeDots: no [data-swipe] row right before it", host.current);
      return;
    }
    let frame = 0;
    const read = () => {
      frame = 0;
      const scrolls = row.scrollWidth > row.clientWidth + 1;
      const count = scrolls ? row.children.length : 0;
      setState({ count, at: swipeIndex(row, count) });
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    row.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      row.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
      cancelAnimationFrame(frame);
    };
  }, []);
  const { count, at } = state;
  return (
    <div
      ref={host}
      className="kurs-swipe-dots"
      aria-hidden="true"
      data-at-end={count > 0 && at === count - 1 ? "" : undefined}
    >
      {Array.from({ length: count }, (_, i) => (
        <i key={i} data-on={i === at ? "" : undefined} />
      ))}
      {count > 0 && <span className="kurs-swipe-label">{label}</span>}
    </div>
  );
}
