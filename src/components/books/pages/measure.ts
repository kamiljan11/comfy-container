import { paginate, type Leaf, type Unit } from "../../../lib/reader/leaf";

/** What must not stand last on a page: headings, the words that lead into a list, a number above a title. */
const KEEP =
  "h1, h2, h3, .rd-label, .rd-leadin, .rd-when, .rd-num, .rd-part-n, .rd-part-t, .rd-toc-part, summary";
/** Lists in columns are read column by column, so they are not cut across, unless they are very long. */
const WHOLE = ".rd-columns ul";

/** Lines of text and pictures of a chapter, from its top. */
function unitsOf(chapter: HTMLElement, top: number): Unit[] {
  const units: Unit[] = [];
  const range = document.createRange();
  const walk = document.createTreeWalker(chapter, NodeFilter.SHOW_TEXT);
  let last: Unit | undefined;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.nodeValue?.trim()) continue;
    range.selectNodeContents(n);
    const keep = !!n.parentElement?.closest(KEEP);
    for (const r of range.getClientRects()) {
      if (r.height === 0) continue;
      const [a, b] = [r.top - top, r.bottom - top];
      // pieces of one line (a link, a word in italics) are one line
      if (last && Math.abs(last.top - a) < 3 && Math.abs(last.bottom - b) < 6) {
        last.top = Math.min(last.top, a);
        last.bottom = Math.max(last.bottom, b);
      } else units.push((last = { top: a, bottom: b, ...(keep ? { keep } : {}) }));
    }
  }
  for (const el of chapter.querySelectorAll(`img, ${WHOLE}`)) {
    const r = el.getBoundingClientRect();
    if (r.height === 0) continue;
    const figure = el.matches("img") && !!el.closest("figure")?.querySelector("figcaption");
    units.push({ top: r.top - top, bottom: r.bottom - top, ...(figure ? { keep: true } : {}) });
  }
  return units;
}

/** The pages of a chapter as it stands now. */
export function leavesOf(chapter: HTMLElement, height: number): Leaf[] {
  const article = chapter.querySelector("article") ?? chapter;
  const r = article.getBoundingClientRect();
  return paginate(unitsOf(article as HTMLElement, r.top), r.height, height);
}
