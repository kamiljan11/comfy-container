import { useEffect, type RefObject } from "react";

/** Keys of the reader: the arrows go to the chapter before and after, "?" shows them all. Space and the
 *  page keys stay the browser's own. */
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
      if (paged || e.shiftKey || !/^Arrow(Left|Right)$/.test(e.key)) return;
      const rel = e.key === "ArrowRight" ? "next" : "prev";
      // the link itself: it waits for its page like any other (useSteadyLinks.ts)
      el.querySelector<HTMLAnchorElement>(`.rd-bar a[rel="${rel}"]`)?.click();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [root, paged, onHelp]);
}
