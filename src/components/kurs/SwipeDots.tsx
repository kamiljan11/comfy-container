import { useEffect, useRef, useState } from "react";
import { swipeIndex } from "../../lib/swipeRow";

/**
 * Under a row of cards that swipes sideways on a phone (the element just before it, [data-swipe]):
 * one dot per card, the one in view filled, and the word to swipe. Kamil 2026-12-19: on a phone it
 * was not clear which rows move sideways and which do not. Hidden on a wider screen (kurs.css),
 * where the row is a grid; decorative for screen readers, the row itself is the list.
 */
export function SwipeDots({ count, label }: { count: number; label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    const row = host.current?.previousElementSibling;
    if (!(row instanceof HTMLElement) || !row.hasAttribute("data-swipe")) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      setAt(swipeIndex(row, count));
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    row.addEventListener("scroll", soon, { passive: true });
    return () => {
      row.removeEventListener("scroll", soon);
      cancelAnimationFrame(frame);
    };
  }, [count]);
  return (
    <div
      ref={host}
      className="kurs-swipe-dots"
      aria-hidden="true"
      data-at-end={at === count - 1 ? "" : undefined}
    >
      {Array.from({ length: count }, (_, i) => (
        <i key={i} data-on={i === at ? "" : undefined} />
      ))}
      <span className="kurs-swipe-label">{label}</span>
    </div>
  );
}
