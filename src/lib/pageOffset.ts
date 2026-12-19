/**
 * An element's top-left on the page from layout: offsetLeft/offsetTop summed over its offset
 * parents. CSS transforms do not count (getBoundingClientRect would include them), so an element
 * that moves itself with a transform is still measured where the layout put it.
 */
export type OffsetNode = { offsetLeft: number; offsetTop: number; offsetParent: Element | null };

export function pageOffset(el: OffsetNode): { left: number; top: number } {
  let left = 0;
  let top = 0;
  let node: OffsetNode | null = el;
  while (node) {
    left += node.offsetLeft;
    top += node.offsetTop;
    node = node.offsetParent as OffsetNode | null;
  }
  return { left, top };
}
