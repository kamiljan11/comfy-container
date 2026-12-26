import { useCallback, useEffect, useRef, type RefObject } from "react";
import type { ToolsCopy } from "../../../lib/reader/toolsCopy";
import type { Pages } from "../pages/usePages";

/** The line of progress of the chapter, at the upper edge of the bar. It can be tapped or pulled: a range
 *  input of the browser, so the keys work too. */
export function ProgressLine({
  body,
  line,
  chapter,
  w,
  pages,
  onPage,
}: {
  body: RefObject<HTMLElement | null>;
  /** Drawn by useReading.ts with every scroll. */
  line: RefObject<HTMLDivElement | null>;
  chapter: string;
  w: ToolsCopy;
  /** Reading page by page the line goes in pages. */
  pages: Pages | null;
  onPage: (index: number) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  /** The hand is on it: the line does not answer its own scroll. */
  const pulled = useRef(false);
  /** The number of the line means nothing to somebody who only hears it. */
  const said = useCallback(
    (range: HTMLInputElement) =>
      range.setAttribute("aria-valuetext", w.partOf(Math.round(Number(range.value) / 10))),
    [w],
  );
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      if (pages) return;
      const [el, range] = [body.current, input.current];
      if (!el || !range || pulled.current) return;
      const r = el.getBoundingClientRect();
      const at = (window.innerHeight - r.top) / Math.max(1, r.height);
      range.value = String(Math.round(Math.min(1, Math.max(0, at)) * 1000));
      said(range);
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
  }, [body, chapter, pages, said]);
  useEffect(() => {
    if (!pages) return;
    if (input.current) input.current.value = String(pages.now);
    line.current?.style.setProperty(
      "transform",
      `scaleX(${pages.now / Math.max(1, pages.count - 1)})`,
    );
  }, [line, pages]);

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
        max={pages ? pages.count - 1 : 1000}
        step={pages ? 1 : 10}
        defaultValue={0}
        aria-label={w.progress}
        aria-valuetext={pages ? w.pageOf(pages.now + 1, pages.count) : undefined}
        onPointerDown={() => {
          pulled.current = true;
        }}
        onPointerUp={() => {
          pulled.current = false;
        }}
        onPointerCancel={() => {
          pulled.current = false;
        }}
        onChange={(e) => {
          if (!pages) said(e.target);
          (pages ? onPage : go)(Number(e.target.value));
        }}
      />
    </div>
  );
}
