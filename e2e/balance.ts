import type { Page } from "@playwright/test";

/**
 * How evenly a page stands in the window. The page is cut into bands half a screen high, and for each
 * the free space left of the leftmost thing and right of the rightmost thing is compared. A column of
 * text pushed to the left with nothing beside it shows as a band with far more room on the right.
 *
 * What counts is what a reader sees: text, pictures, fields, and boxes with their own ground or a
 * border all round. Not counted: the header, the footer and the chat button (the same on every page),
 * a ground as wide as the window, a lone line under a head, glows, and what is folded or clipped away.
 */

export type Band = { y: number; left: number; right: number; first: string };

/** More free space on one side than on the other by this share of the window is a list stuck to an edge. */
export const MAX_SHARE = 0.08;

export const uneven = (bands: Band[], width: number) =>
  bands.filter((b) => Math.abs(b.right - b.left) > width * MAX_SHARE);

export async function measureBands(page: Page): Promise<Band[]> {
  return page.evaluate(() => {
    const W = document.documentElement.clientWidth;
    const step = window.innerHeight / 2;
    const FRAME = ".nav, .mobile-menu, .sf, .axis, [class*='chat']";
    const PICTURE = "img, video, canvas, svg, input, textarea, select, iframe";
    type Box = { left: number; right: number; top: number; bottom: number; el: Element };

    const ownText = (el: Element) =>
      [...el.childNodes].filter((n) => n.nodeType === 3 && (n.textContent ?? "").trim().length > 1);

    const textBox = (nodes: ChildNode[]) => {
      const range = document.createRange();
      const lines = nodes.flatMap((n) => {
        range.selectNodeContents(n);
        return [...range.getClientRects()];
      });
      if (lines.length === 0) return null;
      return {
        left: Math.min(...lines.map((r) => r.left)),
        right: Math.max(...lines.map((r) => r.right)),
        top: Math.min(...lines.map((r) => r.top)),
        bottom: Math.max(...lines.map((r) => r.bottom)),
      };
    };

    const isBox = (el: Element, s: CSSStyleDeclaration, hasText: boolean) => {
      const sides = [
        s.borderTopWidth,
        s.borderRightWidth,
        s.borderBottomWidth,
        s.borderLeftWidth,
      ].map((w) => parseFloat(w) > 0);
      // a row of a list with its line shows how wide it is; a line under a title does not fill a page
      const lined = hasText && !el.matches("h1, h2, h3") && sides.includes(true);
      return (
        lined || !sides.includes(false) || !/^rgba\(.*, 0\)$|^transparent$/.test(s.backgroundColor)
      );
    };

    /** The part of a box that no parent cuts off. */
    const clip = (b: Omit<Box, "el">, el: Element) => {
      const r = { ...b };
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (s.overflowX === "visible" && s.overflowY === "visible") continue;
        const c = p.getBoundingClientRect();
        if (s.overflowX !== "visible") {
          r.left = Math.max(r.left, c.left);
          r.right = Math.min(r.right, c.right);
        }
        if (s.overflowY !== "visible") {
          r.top = Math.max(r.top, c.top);
          r.bottom = Math.min(r.bottom, c.bottom);
        }
      }
      r.left = Math.max(r.left, 0);
      r.right = Math.min(r.right, W);
      return r;
    };

    const boxes: Box[] = [];
    for (const el of document.body.querySelectorAll("*")) {
      if (el.closest(FRAME) || el.parentElement?.closest("svg")) continue;
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const s = getComputedStyle(el);
      if (s.position === "fixed") continue;
      const text = ownText(el);
      const picture = el.matches(PICTURE);
      const box = isBox(el, s, text.length > 0);
      if (text.length === 0 && !picture && (s.pointerEvents === "none" || !box)) continue;
      const raw = text.length > 0 && !box ? textBox(text) : el.getBoundingClientRect();
      if (!raw) continue;
      const b = clip({ left: raw.left, right: raw.right, top: raw.top, bottom: raw.bottom }, el);
      const [w, h] = [b.right - b.left, b.bottom - b.top];
      if (w < 5 || h < 5 || w > W * 0.97) continue;
      boxes.push({ ...b, top: b.top + scrollY, bottom: b.bottom + scrollY, el });
    }

    const end = Math.max(0, ...boxes.map((b) => b.bottom));
    const bands: Band[] = [];
    for (let y = 0; y < end - step / 4; y += step) {
      // a line of text that only touches the band belongs to the one beside it
      const inside = boxes.filter((b) => b.top < y + step - 8 && b.bottom > y + 8);
      if (inside.length === 0) continue;
      const wide = inside.reduce((a, b) => (b.right > a.right ? b : a));
      bands.push({
        y: Math.round(y),
        left: Math.round(Math.min(...inside.map((b) => b.left))),
        right: Math.round(W - wide.right),
        first: `${wide.el.tagName.toLowerCase()}.${wide.el.getAttribute("class") ?? ""}`,
      });
    }
    return bands;
  });
}
