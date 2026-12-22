// Pointer logic of the drawn mouse pointer (components/Cursor.tsx), kept free of React so it can be
// unit-tested with fakes.

/**
 * Fields that show the native I-beam. Same list as the `cursor: text` rule in site.css: CSS and TS
 * cannot share a selector, so e2e/cursor.spec.ts checks both sides agree. Selects and checkboxes are
 * not text fields.
 */
export const TEXT_FIELDS =
  'input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="submit"], [type="button"], [type="reset"]), textarea, [contenteditable]';

/** The parts of the page the pointer logic touches; tests pass fakes (cursor.test.ts). */
type PointerEl = Pick<HTMLElement, "style" | "classList">;
type PointerDoc = Pick<Document, "addEventListener" | "removeEventListener"> & {
  documentElement: Pick<HTMLElement, "classList">;
};
type PointerWin = Pick<Window, "requestAnimationFrame" | "cancelAnimationFrame">;

/**
 * Makes `el` follow the mouse and returns the cleanup.
 *
 * The stylesheet hides the system pointer only under html.cursor-on (site.css). The class goes on
 * with the first mouse move heard here, so when this script never runs (a tab left open across a
 * deploy, a failed chunk, JS off) the visitor keeps the system pointer instead of none at all.
 */
export function attachCursor(el: PointerEl, doc: PointerDoc, win: PointerWin): () => void {
  let x = 0;
  let y = 0;
  let frame = 0;
  const paint = () => {
    frame = 0;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const root = doc.documentElement;
  const onMove = (e: MouseEvent) => {
    x = e.clientX;
    y = e.clientY;
    if (!root.classList.contains("cursor-on")) {
      // place it before it becomes visible, or it shows for one frame in the top-left corner
      win.cancelAnimationFrame(frame);
      paint();
      root.classList.add("cursor-on");
      return;
    }
    if (!frame) frame = win.requestAnimationFrame(paint);
  };
  const onOver = (e: MouseEvent) => {
    const t = e.target as Element | null;
    el.classList.toggle("hovering", !!t?.closest?.("a, button, summary, details"));
    // over a text field the native I-beam shows where the caret will land;
    // an arrow drawn on top of it hides exactly that
    el.classList.toggle("texting", !!t?.closest?.(TEXT_FIELDS));
  };

  doc.addEventListener("mousemove", onMove, { passive: true });
  doc.addEventListener("mouseover", onOver, { passive: true });
  return () => {
    doc.removeEventListener("mousemove", onMove);
    doc.removeEventListener("mouseover", onOver);
    win.cancelAnimationFrame(frame);
    root.classList.remove("cursor-on");
  };
}
