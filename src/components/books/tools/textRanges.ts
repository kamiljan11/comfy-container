/** A chapter's text as one string, and pieces of it as ranges of the page. The author's text itself is never
 *  touched: the browser marks a range by itself (CSS Custom Highlight API). */
export interface TextMap {
  text: string;
  nodes: { node: Text; start: number }[];
}

export function mapText(el: Element): TextMap {
  const nodes: TextMap["nodes"] = [];
  let text = "";
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    nodes.push({ node: n as Text, start: text.length });
    text += n.nodeValue ?? "";
  }
  return { text, nodes };
}

/** `from` and `to` are places in the string of the map. */
export function rangeOf({ nodes }: TextMap, from: number, to: number): Range | null {
  const back = [...nodes].reverse();
  const first = back.find((n) => n.start <= from);
  const last = back.find((n) => n.start < to);
  if (!first || !last || to <= from) return null;
  const range = document.createRange();
  range.setStart(first.node, Math.min(from - first.start, first.node.length));
  range.setEnd(last.node, Math.min(to - last.start, last.node.length));
  return range;
}

export const canHighlight = () => typeof Highlight !== "undefined" && "highlights" in CSS;

export function paint(name: string, ranges: Range[]): void {
  if (!canHighlight()) return;
  if (ranges.length) CSS.highlights.set(name, new Highlight(...ranges));
  else CSS.highlights.delete(name);
}
