import { useEffect, useRef } from "react";

/** CSS moves the line by itself (site.css, .sl-prog-bar): nothing has to be written at each step of the scroll. */
const movedByCss = () =>
  CSS.supports("animation-timeline", "scroll()") &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** How far down the page the reader is: a thin line at the top edge. `bare`: without the track under it. */
export function ReadingLine({ bare = false }: { bare?: boolean }) {
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (movedByCss()) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${ratio})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={bare ? "sl-prog is-bare" : "sl-prog"} aria-hidden="true">
      <span ref={bar} className="sl-prog-bar" />
    </div>
  );
}
