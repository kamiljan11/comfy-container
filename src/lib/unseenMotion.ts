/**
 * CSS animations without an end stop while nobody sees them. The browser keeps counting them off the screen, and one
 * such animation keeps the whole page drawing. Nothing has to be marked by hand: a new one is noticed when it starts.
 * The mark is read by `[data-unseen]` in site.css.
 */
const endless = (el: Element, pseudo?: string): boolean =>
  getComputedStyle(el, pseudo || null).animationIterationCount.includes("infinite");

/** A drawing is watched and marked as a whole: the parts of an SVG have no box of their own in every browser. */
const wholeOf = (el: Element): Element =>
  (el instanceof SVGElement ? el.ownerSVGElement : null) ?? el;

export function pauseUnseen(doc: Document = document): () => void {
  const watch = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries)
      target.toggleAttribute("data-unseen", !isIntersecting);
  });
  const onStart = (e: AnimationEvent) => {
    const el = e.target;
    if (el instanceof Element && endless(el, e.pseudoElement)) watch.observe(wholeOf(el));
  };
  // those that started before the script
  for (const { effect } of doc.getAnimations()) {
    if (!(effect instanceof KeyframeEffect) || !effect.target) continue;
    if (effect.getTiming().iterations === Infinity) watch.observe(wholeOf(effect.target));
  }
  doc.addEventListener("animationstart", onStart);
  return () => {
    doc.removeEventListener("animationstart", onStart);
    watch.disconnect();
  };
}
