import { useEffect, useRef, type RefObject } from "react";

/** The line of progress of the chapter, at the upper edge of the bar. It can be tapped or pulled: a range
 *  input of the browser, so the keys work too. */
export function ProgressLine({
  body,
  line,
  chapter,
  name,
}: {
  body: RefObject<HTMLElement | null>;
  /** Drawn by useReading.ts with every scroll. */
  line: RefObject<HTMLDivElement | null>;
  chapter: string;
  name: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  /** The hand is on it: the line does not answer its own scroll. */
  const pulled = useRef(false);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const [el, range] = [body.current, input.current];
      if (!el || !range || pulled.current) return;
      const r = el.getBoundingClientRect();
      const at = (window.innerHeight - r.top) / Math.max(1, r.height);
      range.value = String(Math.round(Math.min(1, Math.max(0, at)) * 1000));
    };
    const later = () => {
      frame ||= requestAnimationFrame(read);
    };
    later();
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", later);
      window.removeEventListener("resize", later);
    };
  }, [body, chapter]);

  const go = (value: number) => {
    const el = body.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const chapterTop = el.closest(".rd-chapter")?.getBoundingClientRect().top ?? r.top;
    // the far left is the opener of the chapter, not the middle of it
    const top = value === 0 ? chapterTop : r.top + (r.height * value) / 1000 - window.innerHeight;
    window.scrollBy({ top: Math.max(top, chapterTop), behavior: "instant" });
  };
  return (
    <div className="rd-line">
      <div ref={line} />
      <input
        ref={input}
        type="range"
        min={0}
        max={1000}
        step={10}
        defaultValue={0}
        aria-label={name}
        onPointerDown={() => {
          pulled.current = true;
        }}
        onPointerUp={() => {
          pulled.current = false;
        }}
        onPointerCancel={() => {
          pulled.current = false;
        }}
        onChange={(e) => go(Number(e.target.value))}
      />
    </div>
  );
}
