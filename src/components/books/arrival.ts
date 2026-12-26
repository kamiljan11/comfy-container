import { useRouter } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, type RefObject } from "react";
import { CREDITS, EDITION, EXERCISES, findPlaces } from "../../lib/reader/pages";
import { wayToSpot } from "./spot";
import { isStep } from "./step";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** Words the reader looked for, to be marked where the page opens. */
    find?: string;
  }
}

const MARK = "rd-found";
/** What a screen reader reads out as one piece. */
const PIECE = "li, p, h1, h2, h3, blockquote, figcaption";
/** Signs that a person, not the page, moves the text. */
export const HAND = ["wheel", "touchstart", "keydown"] as const;

/** React warns about a layout effect on the server, where there is nothing to lay out. */
export const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The found words as ranges of the page. The text itself stays untouched. */
function rangesOf(el: Element, query: string): Range[] {
  const nodes: { node: Text; start: number }[] = [];
  let text = "";
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    nodes.push({ node: n as Text, start: text.length });
    text += n.nodeValue ?? "";
  }
  /** The piece of text around a place; an end belongs to the piece it closes. */
  const place = (at: number, end: boolean): [Text, number] => {
    const later = nodes.findIndex((n) => (end ? n.start >= at : n.start > at));
    const { node, start } = nodes[(later < 0 ? nodes.length : Math.max(later, 1)) - 1];
    return [node, at - start];
  };
  return findPlaces(text, query).map(({ from, to }) => {
    const range = document.createRange();
    range.setStart(...place(from, false));
    range.setEnd(...place(to, true));
    return range;
  });
}

/** Marks the words with the browser's own highlighter; an older browser only opens the right place. */
function mark(ranges: Range[]) {
  if (typeof Highlight === "undefined") return;
  if (ranges.length) CSS.highlights.set(MARK, new Highlight(...ranges));
  else CSS.highlights.delete(MARK);
}

/** Addresses inside a page: a paragraph (#b12), an entry of its list (#b3-12), what stands after the book. */
const PLACE = new RegExp(
  `^(b\\d+(-\\d+)?|${[EXERCISES, CREDITS, EDITION].map((p) => p.hash).join("|")})$`,
);

/** The place an address leads to, in it the piece with the words looked for. */
function placeOf(root: HTMLElement, hash: string, find: string | undefined): HTMLElement | null {
  const block = PLACE.test(hash) ? document.getElementById(hash) : null;
  const ranges = find
    ? rangesOf(block ?? root.querySelector("[data-here] .rd-open") ?? root, find)
    : [];
  mark(ranges);
  return ranges[0]?.startContainer.parentElement?.closest<HTMLElement>(PIECE) ?? block;
}

const wayTo = (el: HTMLElement) => () => el.scrollIntoView({ block: "start", behavior: "instant" });

/** The faces of the text load after the jump and move the paragraph, so it is shown once more, unless the
 *  reader has already moved. Returns what stops that. */
function show(jump: () => void): () => void {
  let touched = false;
  const stop = () => {
    touched = true;
    HAND.forEach((e) => window.removeEventListener(e, stop));
  };
  HAND.forEach((e) => window.addEventListener(e, stop, { once: true, passive: true }));
  jump();
  document.fonts.ready
    .then(() => {
      if (!touched) jump();
      stop();
    })
    .catch((err: unknown) => console.warn("[reader] faces did not load", err));
  return stop;
}

/** After every change of page: the words looked for are marked, and the focus stands where the reading
 *  goes on (the found piece, the paragraph, or the title), so a screen reader says where it is. */
export function useArrival(
  root: RefObject<HTMLElement | null>,
  current: () => HTMLElement | undefined,
) {
  const router = useRouter();
  useBrowserLayoutEffect(() => {
    let stop = () => {};
    // opened from outside or reloaded: the browser has put the focus where it belongs
    const { location } = router.state;
    const first = root.current && placeOf(root.current, location.hash, location.state.find);
    const back = root.current && wayToSpot(location, root.current);
    const arrive = back ?? (first && wayTo(first));
    if (arrive) stop = show(arrive);

    const off = router.subscribe("onRendered", ({ fromLocation, toLocation }) => {
      const el = root.current;
      const key = toLocation.state.__TSR_key;
      if (!el || isStep(toLocation.state)) return;
      if (!fromLocation || fromLocation.state.__TSR_key === key) {
        // the router has just put a reloaded page at the height it had with other chapters above it
        if (back && !fromLocation) stop = show(back);
        return;
      }
      stop();
      const been = wayToSpot(toLocation, el);
      const place = placeOf(el, toLocation.hash, toLocation.state.find);
      const title = el.querySelector<HTMLElement>("[data-here] h1");
      if (been) stop = show(been);
      else if (place && place !== title) stop = show(wayTo(place));
      // without a place: the title, or, after "back" in the browser, the paragraph that is on the screen
      const target =
        (been ? null : place) ?? (window.scrollY > 40 ? current() : undefined) ?? title;
      if (!target) return;
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    });
    return () => {
      off();
      stop();
      mark([]);
    };
  }, [root, router, current]);
}
