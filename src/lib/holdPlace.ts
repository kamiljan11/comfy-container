/** How long a page may still grow under somebody who has just arrived: fonts and pictures on a slow phone. */
export const HOLD_MS = 6000;
/** What says that the reader has taken over. */
const READER = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

/**
 * Keeps `target` at the top of the screen while the page above it still changes its height. A shared link
 * scrolls at once, but the headings above break into other lines when their font arrives, and the title
 * the link leads to slid up to 90 px under the header. Ends at the reader's first move, after HOLD_MS, or
 * when the returned function is called.
 */
export function holdPlace(target: Element, page: Element = document.body): () => void {
  if (typeof ResizeObserver === "undefined") return () => undefined;
  const grows = new ResizeObserver(() => {
    target.scrollIntoView({ behavior: "instant", block: "start" });
  });
  const stop = () => {
    grows.disconnect();
    clearTimeout(timer);
    for (const kind of READER) window.removeEventListener(kind, stop);
  };
  const timer = setTimeout(stop, HOLD_MS);
  for (const kind of READER) window.addEventListener(kind, stop, { passive: true });
  grows.observe(page);
  return stop;
}
