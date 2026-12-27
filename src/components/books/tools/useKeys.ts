import { useEffect, type RefObject } from "react";

/** Height of the line at the top (reader.css). */
const TOP = 48;

/** Keys of the reader: the arrows go to the chapter before and after, Home and End to the beginning and the end
 *  of this one (the browser would go to the first page of the book), "?" shows them all. Space and the page
 *  keys stay the browser's own. */
export function useKeys(
  root: RefObject<HTMLElement | null>,
  /** Among pages the arrows turn them (usePages.ts). */
  paged: boolean,
  onHelp: () => void,
) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = root.current;
      if (!el || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const on = e.target instanceof Element ? e.target : null;
      if (on?.closest("input, textarea, select, dialog") || el.querySelector("dialog[open]"))
        return;
      if (e.key === "?") {
        e.preventDefault();
        onHelp();
        return;
      }
      // shift with an arrow makes a selection longer
      if (paged || e.shiftKey) return;
      if (e.key === "Home" || e.key === "End") {
        // in the contents at the side they go to the ends of that list
        if (on?.closest(".rd-side-list, .rd-strip")) return;
        const r = el.querySelector("[data-here]")?.getBoundingClientRect();
        if (!r) return;
        e.preventDefault();
        const end = el.querySelector(".rd-bar")?.getBoundingClientRect().top ?? window.innerHeight;
        const top = e.key === "Home" ? r.top - TOP : r.bottom - end;
        window.scrollBy({ top, behavior: "instant" });
        return;
      }
      if (!/^Arrow(Left|Right)$/.test(e.key)) return;
      const rel = e.key === "ArrowRight" ? "next" : "prev";
      // the link itself: it waits for its page like any other (useSteadyLinks.ts)
      el.querySelector<HTMLAnchorElement>(`.rd-bar a[rel="${rel}"]`)?.click();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [root, paged, onHelp]);
}
