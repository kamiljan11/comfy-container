import { useEffect, useRef } from "react";

/**
 * Fields that show the native I-beam. Same list as the `cursor: text` rule in site.css: CSS and TS
 * cannot share a selector, so e2e/cursor.spec.ts checks both sides agree. Selects and checkboxes are
 * not text fields.
 */
export const TEXT_FIELDS =
  'input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="submit"], [type="button"], [type="reset"]), textarea, [contenteditable]';

/**
 * Custom SVG pointer. Once this component has heard a mouse move (html.cursor-on), the stylesheet
 * sets `cursor: none` on body, links and buttons, so this has to render on every page — while it lived
 * inside the homepage route, /cv, /claude, /case-studies and /uslugi/* showed
 * no pointer at all on desktop.
 *
 * Hover state uses event delegation rather than listeners attached per
 * element: the earlier version bound them once on mount, so anything rendered
 * afterwards — a client-side navigation, an opened accordion — never lit up.
 * It also left those listeners behind on unmount.
 *
 * Position goes through `transform`, coalesced to one write per frame. It
 * used to set `left`/`top` on every mousemove: that is a layout write per
 * event, and together with the drop-shadow filter it made the pointer stutter
 * while dragging a text selection, when the browser is also repainting the
 * highlight. A transform stays on the compositor.
 *
 * Hidden by CSS on touch screens ((hover: none), (pointer: coarse)), which have no pointer to replace.
 * Not by width: a narrow desktop window still has a mouse, and under html.cursor-on body keeps cursor: none.
 */
export function Cursor() {
  const ptrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ptrRef.current;
    if (!el) return;

    let x = 0;
    let y = 0;
    let frame = 0;
    const paint = () => {
      frame = 0;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    // The stylesheet hides the system pointer only under html.cursor-on (site.css). The class goes on
    // with the first real mouse move, so when this script never runs (a tab left open across a
    // deploy, a failed chunk, JS off) the visitor keeps the system pointer instead of none at all.
    const root = document.documentElement;
    const onMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!root.classList.contains("cursor-on")) {
        // place it before it becomes visible, or it shows for one frame in the top-left corner
        cancelAnimationFrame(frame);
        paint();
        root.classList.add("cursor-on");
      }
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onOver = (e: MouseEvent) => {
      const t = e.target as Element | null;
      el.classList.toggle("hovering", !!t?.closest?.("a, button, summary, details"));
      // over a text field the native I-beam shows where the caret will land;
      // an arrow drawn on top of it hides exactly that
      el.classList.toggle("texting", !!t?.closest?.(TEXT_FIELDS));
    };

    document.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      cancelAnimationFrame(frame);
      root.classList.remove("cursor-on");
    };
  }, []);

  return (
    <div ref={ptrRef} className="cursor-ptr" aria-hidden="true">
      <svg
        className="cursor-arrow"
        width="22"
        height="26"
        viewBox="0 0 22 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M1.5 1.5L1.5 19L6 14.5L9 22L11.5 21L8.5 13.5H15L1.5 1.5Z" fill="#22d3ee" />
      </svg>
      {/* /slowniczek only (CSS swaps them): a fountain-pen nib in ink, tip at the hotspot */}
      <svg
        className="cursor-nib"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M1.5 1.5L11 5.5L21 15.5L15.5 21L5.5 11L1.5 1.5Z" fill="#2a2018" />
        <path d="M1.5 1.5L8.2 8.2" stroke="#f3ead3" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="8.6" cy="8.6" r="1.6" fill="#f3ead3" />
        <path d="M14 13.5L19 18.5" stroke="#8e2a1e" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}
