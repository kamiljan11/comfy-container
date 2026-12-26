import { paginate, type Leaf, type Unit } from "../../../lib/reader/leaf";

/** What must not stand last on a page: headings, the words that lead into a list, a number above a title. */
const KEEP =
  "h1, h2, h3, .rd-label, .rd-leadin, .rd-when, .rd-num, .rd-part-n, .rd-part-t, .rd-toc-part, summary";
/** Lists in columns are read column by column, so they are not cut across, unless they are very long. */
const WHOLE = ".rd-words.rd-columns ul";
/** What is folded away has a place in the layout too, on top of what follows; nobody sees it. */
const isFolded = (el: Element | null): boolean =>
  !!el?.closest("details:not([open])") && !el.closest("summary");

/** Lines of a paragraph that ends with a colon which go with what it announces: two, so that no line of it
 *  stands alone at the top of the next page. */
const ANNOUNCES = 2;
const announces = (p: Element | null | undefined): boolean =>
  !!p && /:\s*$/.test(p.textContent ?? "");

/** A box of a line higher than this many sizes of its letters has empty room above them. */
const LETTERS = 1.25;
/** The height of a line without that room. In the serif of the books the box of a line is higher than its
 *  place, so the tails of the line before (g, y, p) reach into it, and a page that began at the box began
 *  with them. */
const lettersOf = (el: Element | null): number =>
  el ? parseFloat(getComputedStyle(el).fontSize) * LETTERS : Infinity;

/** Lines of text and pictures of a chapter, from its top. */
function unitsOf(chapter: HTMLElement, top: number): Unit[] {
  const units: Unit[] = [];
  const range = document.createRange();
  const walk = document.createTreeWalker(chapter, NodeFilter.SHOW_TEXT);
  let last: Unit | undefined;
  /** The paragraph being measured and its first line among the units. */
  let paragraph: Element | null | undefined;
  let first = 0;
  const close = () => {
    if (announces(paragraph))
      for (const u of units.slice(Math.max(first, units.length - ANNOUNCES))) u.keep = true;
  };
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.nodeValue?.trim() || isFolded(n.parentElement)) continue;
    const owner = n.parentElement?.closest("p, li");
    if (owner !== paragraph) {
      close();
      [paragraph, first] = [owner, units.length];
    }
    range.selectNodeContents(n);
    const keep = !!n.parentElement?.closest(KEEP);
    const letters = lettersOf(n.parentElement);
    for (const r of range.getClientRects()) {
      if (r.height === 0) continue;
      const [a, b] = [Math.max(r.top, r.bottom - letters) - top, r.bottom - top];
      // pieces of one line (a link, a word in italics) are one line
      if (last && Math.abs(last.top - a) < 3 && Math.abs(last.bottom - b) < 6) {
        last.top = Math.min(last.top, a);
        last.bottom = Math.max(last.bottom, b);
      } else units.push((last = { top: a, bottom: b, ...(keep ? { keep } : {}) }));
    }
  }
  close();
  for (const el of chapter.querySelectorAll(`img, ${WHOLE}`)) {
    const r = el.getBoundingClientRect();
    if (r.height === 0 || isFolded(el)) continue;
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
