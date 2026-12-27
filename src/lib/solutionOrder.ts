/** The services on a phone stand in two columns, and the text of the chosen one opens under its row. The
 *  page keeps one order in the HTML (all names, then the text); these numbers place them on the screen. */
export function solutionOrder(groups: number[]): { tabs: number[]; panel: number[] } {
  const tabs: number[] = [];
  const panel: number[] = [];
  let at = 1; // the name of a part stands one number before its first service
  for (const count of groups) {
    for (let i = 0; i < count; i++) {
      tabs.push(at + 2 * i);
      const rowEnd = Math.min(i | 1, count - 1);
      panel.push(at + 2 * rowEnd + 1);
    }
    at += 2 * count + 2;
  }
  return { tabs, panel };
}

/** How far to scroll down so that the text is seen to its end, but never so far that the tapped name goes
 *  under the header. All numbers in pixels of the window. */
export function scrollToShow(box: {
  top: number;
  bottom: number;
  from: number;
  to: number;
}): number {
  const air = 12;
  const missing = box.bottom + air - box.to;
  const free = box.top - air - box.from;
  return Math.max(0, Math.min(missing, free));
}
