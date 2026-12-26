import { useRouter } from "@tanstack/react-router";
import { useEffect, useSyncExternalStore, type RefObject } from "react";
import { isStep } from "../step";

/** The entry of the browser's history the reader was reading in before he went to look something up. For
 *  this page only: after a reload the browser's own "back" is still there. */
let from: number | null = null;
const listeners = new Set<() => void>();
function set(next: number | null) {
  if (next === from) return;
  from = next;
  listeners.forEach((fn) => fn());
}
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

/** Somebody at the very top of a chapter was not reading yet. */
const READING_PX = 200;
function isReading(root: HTMLElement): boolean {
  const top = root.querySelector("[data-here]")?.getBoundingClientRect().top ?? 0;
  return top < -READING_PX;
}

/** "Back to where you were reading", after a link into another chapter, a found word or a heading. The next
 *  and the previous chapter are the way of reading itself and leave nothing to go back to. */
export function useReturn(root: RefObject<HTMLElement | null>) {
  const router = useRouter();
  const at = useSyncExternalStore(
    subscribe,
    () => from,
    () => null,
  );
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // it opens somewhere else: here nothing changes
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (!link || !root.current?.contains(link)) return;
      if (/^(next|prev)$/.test(link.rel)) return set(null);
      const url = new URL(link.href);
      // a heading of this chapter is where one goes on reading; a found word may stand anywhere
      const elsewhere = url.pathname !== window.location.pathname || !!link.closest(".rd-hits");
      const looksUp = /^\/ksiazki\/[a-z]+\/[a-z0-9-]+$/.test(url.pathname) && elsewhere;
      // the first place counts: from one looked-up word to the next one is still away from it
      if (looksUp && from === null && isReading(root.current))
        set(router.latestLocation.state.__TSR_index);
    };
    const off = router.subscribe("onRendered", ({ toLocation }) => {
      const here = toLocation.state.__TSR_index;
      if (from !== null && here <= from) set(null); // back again, by whatever way
    });
    // whoever reads on into the next chapter has made this the place where he reads
    const offStep = router.subscribe("onBeforeNavigate", ({ toLocation }) => {
      if (isStep(toLocation.state)) set(null);
    });
    // before the router takes the click
    window.addEventListener("click", onClick, true);
    return () => {
      off();
      offStep();
      window.removeEventListener("click", onClick, true);
    };
  }, [root, router]);
  return {
    away: at !== null,
    goBack: () => {
      if (at !== null) router.history.go(at - router.latestLocation.state.__TSR_index);
    },
    stay: () => set(null),
  };
}
