/** Pictures and controls: nothing may lie over them, whatever their shape. */
const SOLID = "a, button, input, select, textarea, img, video, iframe, summary";
/** Finer than a line of text is high and than a button is wide. */
const STEP = 12;

type Box = Pick<DOMRect, "left" | "right" | "top" | "bottom">;

export const meets = (a: Box, b: Box): boolean =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

/** Whether the element itself, not a child of it, has words inside the area. */
function hasWordsIn(el: Element, area: Box): boolean {
  const range = document.createRange();
  return [...el.childNodes].some((node) => {
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) return false;
    range.selectNodeContents(node);
    return [...range.getClientRects()].some((r) => meets(r, area));
  });
}

/** Whether this part of the window holds no words, pictures or controls, apart from those in `except`. */
export function isFree(area: Box, except: Element): boolean {
  const seen = new Set<Element>();
  for (let y = area.top + 1; y < area.bottom; y += STEP)
    for (let x = area.left + 1; x < area.right; x += STEP)
      for (const el of document.elementsFromPoint(x, y)) seen.add(el);
  return [...seen].every(
    (el) => except.contains(el) || (!el.matches(SOLID) && !hasWordsIn(el, area)),
  );
}
