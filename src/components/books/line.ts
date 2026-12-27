/** The line of the window the reading is measured at, as in useReading.ts. */
const LINE = 96;

/** What stands at that line: an opener or a paragraph, and the share of it that is above. */
export interface Line {
  el: Element;
  share: number;
}

export function lineOf(root: HTMLElement): Line | null {
  let found: Line | null = null;
  const pass = (all: Iterable<Element>) => {
    let last: Element | null = null;
    for (const el of all) {
      if (last && el.getBoundingClientRect().top > LINE) break;
      last = el;
    }
    return last;
  };
  const chapter = pass(root.querySelectorAll("main > .rd-chapter"));
  const el = chapter && pass(chapter.querySelectorAll(".rd-open, .rd-body > .rd-b"));
  if (el) {
    const r = el.getBoundingClientRect();
    found = { el, share: (LINE - r.top) / Math.max(1, r.height) };
  }
  return found;
}

/** Scrolls so that it stands there again; nothing happens when it does already. */
export function backToLine({ el, share }: Line): void {
  if (!el.isConnected) return;
  const r = el.getBoundingClientRect();
  const off = r.top + share * r.height - LINE;
  if (Math.abs(off) >= 1) window.scrollBy({ top: off, behavior: "instant" });
}

/** Where the chapter being read stands on the screen. The height of the window's scroll does not say how far
 *  somebody has moved: a chapter set above changes it and leaves the text where it was (useFlow.ts). */
export const textTop = (): number =>
  document.querySelector(".rd [data-here]")?.getBoundingClientRect().top ?? -window.scrollY;
