import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { AIR, leafAt, type Leaf } from "../../../lib/reader/leaf";
import { useBrowserLayoutEffect } from "../arrival";
import { leavesOf } from "./measure";

/** Height of the line at the top (reader.css). The text of a page stands between it and the bar, and stays
 *  there when both are hidden: hiding them must not set the whole chapter anew. */
const TOP = 48;
/** A window lower than this has no room for a page (page zoom of 400 %): there the text scrolls. */
const LEAST = 240;
const SWIPE_PX = 45;
/** One turn of a wheel sends many events. */
const WHEEL_MS = 300;
/** Share of the width at each side where a tap turns the page. */
const SIDE = 1 / 3;

const KEYS: Record<string, 1 | -1> = {
  ArrowRight: 1,
  ArrowDown: 1,
  PageDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
  PageUp: -1,
};

/** The first thing on the page, to find the page again when everything has another height. */
interface Anchor {
  chapter: string;
  /** Place among the paragraphs; -1 = in the opener. */
  block: number;
  share: number;
}

export interface Pages {
  now: number;
  count: number;
}

const chapterOf = (root: HTMLElement, id: string) =>
  root.querySelector<HTMLElement>(`.rd-chapter[data-chapter="${CSS.escape(id)}"]`);
const articleHeight = (chapter: HTMLElement): number =>
  chapter.querySelector("article")?.getBoundingClientRect().height ?? 0;
const blocksOf = (chapter: HTMLElement) =>
  chapter.querySelectorAll<HTMLElement>(".rd-body > .rd-b");
/** The whole bar, also when its tools are hidden. */
function barOf(root: HTMLElement): number {
  const bar = root.querySelector(".rd-bar");
  const free = bar ? parseFloat(getComputedStyle(bar).paddingBottom) : 0;
  return (parseFloat(getComputedStyle(root).getPropertyValue("--rd-bar")) || 0) + (free || 0);
}
const roomOf = (root: HTMLElement) => window.innerHeight - TOP - barOf(root);

/** Where a page ends on the screen, for whoever asks what is in sight; without pages the whole window. */
export const edgeOf = (root: HTMLElement): number =>
  Number(root.dataset.edge) || window.innerHeight;

/** Reading page by page (ADR 0026). The text is the one that scrolls: a page is a place of it, moved to at
 *  once, and what does not fit whole is covered (Covers.tsx). So the kept place, bookmarks, links and
 *  search know nothing of pages: wherever they move the text, the page around that place is shown. */
export function usePages({
  root,
  wanted,
  layout,
  chapters,
  order,
  onMissing,
}: {
  root: RefObject<HTMLElement | null>;
  wanted: boolean;
  /** Changes with everything that gives the text another height. */
  layout: string;
  /** The chapters on the page. */
  chapters: string;
  /** The chapters of the book, one after another. */
  order: string[];
  /** The chapter to turn to is not on the page yet; the page is turned as soon as it is. */
  onMissing: (id: string) => void;
}) {
  const [fits, setFits] = useState(true);
  const on = wanted && fits;
  const [pages, setPages] = useState<Pages | null>(null);
  const cut = useRef(new Map<string, Leaf[]>());
  const heights = useRef(new Map<string, number>());
  const at = useRef({ chapter: "", index: 0 });
  const anchor = useRef<Anchor | null>(null);
  const missing = useRef(onMissing);
  const numbers = useRef(0);
  const waiting = useRef<1 | -1 | 0>(0);
  const around = useRef(order);
  useEffect(() => {
    missing.current = onMissing;
    around.current = order;
  });

  const leaves = useCallback((el: HTMLElement, chapter: HTMLElement): Leaf[] => {
    const id = chapter.dataset.chapter ?? "";
    let found = cut.current.get(id);
    if (!found) cut.current.set(id, (found = leavesOf(chapter, roomOf(el) - AIR)));
    return found;
  }, []);

  /** Remembers what stands at the top of the page. */
  const drop = useCallback((chapter: HTMLElement) => {
    const blocks = blocksOf(chapter);
    const line = TOP + AIR + 2;
    let block = -1;
    while (block + 1 < blocks.length && blocks[block + 1].getBoundingClientRect().top <= line)
      block++;
    const r = (block < 0 ? chapter : blocks[block]).getBoundingClientRect();
    anchor.current = {
      chapter: chapter.dataset.chapter ?? "",
      block,
      share: Math.max(0, (line - r.top) / Math.max(1, r.height)),
    };
  }, []);

  /** Puts page `index` of a chapter on the screen. */
  const show = useCallback(
    (el: HTMLElement, chapter: HTMLElement, index: number, keep = false) => {
      const all = leaves(el, chapter);
      // the height of every chapter, also of one not cut yet: a picture that comes later moves the page too
      for (const c of el.querySelectorAll<HTMLElement>(".rd-chapter")) {
        const id = c.dataset.chapter ?? "";
        if (!heights.current.has(id)) heights.current.set(id, articleHeight(c));
      }
      const i = Math.min(Math.max(0, index), all.length - 1);
      const { from, to } = all[i];
      const head = TOP + (i > 0 ? AIR : 0);
      const delta = chapter.getBoundingClientRect().top + from - head;
      if (Math.abs(delta) > 0.5) window.scrollBy({ top: delta, behavior: "instant" });
      at.current = { chapter: chapter.dataset.chapter ?? "", index: i };
      // which chapter is being read is said here, not guessed from heights that may change (useFlow.ts)
      el.dataset.leaf = at.current.chapter;
      if (!keep) drop(chapter);
      // what the covers need (reader.css): the first and the last line of the page, and whether they lie on night
      const opener = chapter.querySelector<HTMLElement>(".rd-open")?.offsetHeight ?? 0;
      // of the last page a hair less: the next chapter begins there, on night
      const edge = head + to - from - (i === all.length - 1 ? 1 : 0);
      // on the covers themselves: a value on the root would style the whole text anew with every page
      const [over, under] = el.querySelectorAll<HTMLElement>(".rd-over");
      if (over && under) {
        over.style.height = `${i > 0 ? head - 2 : head}px`;
        over.toggleAttribute("data-night", from < opener - 1);
        under.style.top = `${edge}px`;
        under.toggleAttribute("data-night", to <= opener + 1);
      }
      el.dataset.edge = String(Math.round(edge));
      // the page first, its number one frame later: on a slow phone the frame of the reader takes longer
      // to draw anew than the page itself
      const next = { now: i, count: all.length };
      cancelAnimationFrame(numbers.current);
      numbers.current = requestAnimationFrame(() => {
        setTimeout(() => {
          setPages((p) => (p?.now === next.now && p.count === next.count ? p : next));
        });
      });
    },
    [leaves, drop],
  );

  const turn = useCallback(
    (by: 1 | -1) => {
      const el = root.current;
      const chapter = el && chapterOf(el, at.current.chapter);
      if (!el || !chapter) return;
      waiting.current = 0;
      const next = at.current.index + by;
      if (next >= 0 && next < leaves(el, chapter).length) return show(el, chapter, next);
      const beside = by === 1 ? chapter.nextElementSibling : chapter.previousElementSibling;
      if (beside instanceof HTMLElement && beside.matches(".rd-chapter"))
        return show(el, beside, by === 1 ? 0 : Infinity);
      const id = around.current[around.current.indexOf(at.current.chapter) + by];
      if (!id) return;
      waiting.current = by;
      missing.current(id);
    },
    [root, leaves, show],
  );
  const goTo = useCallback(
    (index: number) => {
      const el = root.current;
      const chapter = el && chapterOf(el, at.current.chapter);
      if (el && chapter) show(el, chapter, index);
    },
    [root, show],
  );

  /** The page that stands around a height of the window. */
  const snap = useCallback(
    (el: HTMLElement) => {
      const y = TOP + AIR + 4;
      const all = [...el.querySelectorAll<HTMLElement>(".rd-chapter")];
      const chapter = [...all].reverse().find((c) => c.getBoundingClientRect().top <= y) ?? all[0];
      if (!chapter) return;
      drop(chapter); // what the text was moved to, wherever on its page it stands
      show(el, chapter, leafAt(leaves(el, chapter), y - chapter.getBoundingClientRect().top), true);
    },
    [leaves, show, drop],
  );

  /** Everything has another height: the same paragraph again. */
  const settle = useCallback(
    (el: HTMLElement) => {
      cut.current.clear();
      heights.current.clear();
      const a = anchor.current;
      const chapter = a && chapterOf(el, a.chapter);
      if (!chapter) return snap(el);
      const block = a.block < 0 ? chapter : (blocksOf(chapter)[a.block] ?? chapter);
      const r = block.getBoundingClientRect();
      const y = r.top + a.share * r.height - chapter.getBoundingClientRect().top;
      show(el, chapter, leafAt(leaves(el, chapter), y), true);
    },
    [leaves, show, snap],
  );

  useEffect(() => {
    const read = () => setFits(!!root.current && roomOf(root.current) >= LEAST);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, [root]);

  useBrowserLayoutEffect(() => {
    const el = root.current;
    if (!el || !on) return;
    /** Between the two ways of reading the paragraph at the top stays where it is. */
    const hold = (change: () => void) => {
      const a = anchor.current;
      const chapter = a && chapterOf(el, a.chapter);
      const mark = chapter && a.block >= 0 ? blocksOf(chapter)[a.block] : chapter;
      const before = mark?.getBoundingClientRect().top;
      change();
      if (mark && before !== undefined)
        window.scrollBy({ top: mark.getBoundingClientRect().top - before, behavior: "instant" });
    };
    const known = cut.current;
    const line = TOP + AIR + 4;
    const all = [...el.querySelectorAll<HTMLElement>(".rd-chapter")].reverse();
    const here = all.find((c) => c.getBoundingClientRect().top <= line) ?? all.at(-1);
    if (here) drop(here);
    el.dataset.paged = "";
    el.classList.add("rd-paged"); // for the page around (reader.css)
    settle(el);
    return () => {
      hold(() => {
        delete el.dataset.paged;
        el.classList.remove("rd-paged");
        delete el.dataset.edge;
        delete el.dataset.leaf;
      });
      known.clear();
      anchor.current = null;
      setPages(null);
    };
  }, [root, on, drop, settle]);

  useBrowserLayoutEffect(() => {
    if (on && root.current && anchor.current) settle(root.current);
  }, [root, on, layout, settle]);

  useBrowserLayoutEffect(() => {
    if (on && waiting.current) turn(waiting.current);
  }, [on, chapters, turn]);

  useEffect(() => {
    const el = root.current;
    const main = el?.querySelector("main");
    if (!el || !main || !on) return;
    let frame = 0;
    let idle = 0;
    let pressed = false;
    /** Whether the chapters still have the heights they were cut at. */
    const measured = (el: HTMLElement) =>
      [...el.querySelectorAll<HTMLElement>(".rd-chapter")].every((c) => {
        const was = heights.current.get(c.dataset.chapter ?? "");
        return was === undefined || Math.abs(was - articleHeight(c)) < 1;
      });
    /** Something else has moved the text: a link, a found word, "back", the focus. */
    const onScroll = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        if (pressed) return; // a selection that is being drawn over the edge
        // not moved by anybody: the faces have come, and what stands above has another height
        if (!measured(el)) return settle(el);
        const chapter = chapterOf(el, at.current.chapter);
        const leaf = chapter && leaves(el, chapter)[at.current.index];
        const head = TOP + (at.current.index > 0 ? AIR : 0);
        const off = leaf ? chapter.getBoundingClientRect().top + leaf.from - head : Infinity;
        if (Math.abs(off) > 3) snap(el);
      });
      // the chapters around are cut while nobody waits for it
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        for (const c of el.querySelectorAll<HTMLElement>(".rd-chapter")) leaves(el, c);
      }, 500);
    };
    const free = (target: EventTarget | null) =>
      target instanceof Element &&
      !target.closest("a, button, input, textarea, select, summary, dialog, .rd-strip") &&
      !el.querySelector("dialog[open]");
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || !free(e.target) || window.getSelection()?.toString()) return;
      // a mouse on the text marks words; beside the text it turns the page like a finger
      const mouse = "pointerType" in e && e.pointerType === "mouse";
      if (mouse && (e.target as Element).closest(".rd-b, .rd-open")) return;
      const box = main.getBoundingClientRect();
      const x = (e.clientX - box.left) / Math.max(1, box.width);
      if (x > SIDE && x < 1 - SIDE) return; // the middle: the bars (Reader.tsx)
      e.stopPropagation();
      turn(x <= SIDE ? -1 : 1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const on = e.target instanceof Element ? e.target : null;
      if (on?.closest("input, textarea, select, dialog") || el.querySelector("dialog[open]"))
        return;
      if (e.key === " ") {
        if (on?.closest("a, button, summary")) return; // presses it
        e.preventDefault();
        return turn(e.shiftKey ? -1 : 1);
      }
      if (e.shiftKey) return; // makes a selection longer
      const by = KEYS[e.key];
      if (!by && e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
      if (by) turn(by);
      else goTo(e.key === "Home" ? 0 : Infinity);
    };
    let wheeled = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || el.querySelector("dialog[open]")) return;
      if (e.target instanceof Element && e.target.closest(".rd-side-list, .rd-strip")) return;
      if (zoomed()) return;
      e.preventDefault();
      if (Math.abs(e.deltaY) < 4 || e.timeStamp - wheeled < WHEEL_MS) return;
      wheeled = e.timeStamp;
      turn(e.deltaY > 0 ? 1 : -1);
    };
    let start: { x: number; y: number } | null = null;
    /** Enlarged with two fingers: one finger, or the wheel, moves the page about and turns nothing. */
    const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.05;
    const onZoom = () => el.toggleAttribute("data-zoomed", zoomed());
    const onStart = (e: TouchEvent) => {
      const [t] = e.touches;
      start = e.touches.length === 1 && !zoomed() ? { x: t.clientX, y: t.clientY } : null;
    };
    const onEnd = (e: TouchEvent) => {
      if (!start || window.getSelection()?.toString()) return;
      const [t] = e.changedTouches;
      const [dx, dy] = [t.clientX - start.x, t.clientY - start.y];
      start = null;
      const far = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
      if (Math.abs(far) > SWIPE_PX) turn(far < 0 ? 1 : -1);
    };
    const down = () => {
      pressed = true;
    };
    const up = () => {
      pressed = false;
      onScroll();
    };
    // faces and pictures come after the first page, an answer is unfolded, the phone is turned
    let height = main.offsetHeight;
    let width = main.offsetWidth;
    let window_ = window.innerHeight;
    const size = new ResizeObserver(() => {
      const same =
        measured(el) && width === main.offsetWidth && window_ === window.innerHeight && height > 0;
      [height, width, window_] = [main.offsetHeight, main.offsetWidth, window.innerHeight];
      if (!same) settle(el);
    });
    size.observe(main);
    const onResize = () => {
      if (window_ === window.innerHeight) return;
      window_ = window.innerHeight;
      settle(el);
    };
    /** The focus of a keyboard has gone to something under the covers. */
    const onFocus = (e: FocusEvent) => {
      if (!(e.target instanceof Element) || !e.target.matches(":focus-visible")) return;
      const chapter = e.target.closest<HTMLElement>(".rd-chapter");
      if (!chapter) return;
      const r = e.target.getBoundingClientRect();
      if (r.top >= TOP && r.bottom <= edgeOf(el) + 1) return;
      show(el, chapter, leafAt(leaves(el, chapter), r.top - chapter.getBoundingClientRect().top));
    };
    onScroll();
    main.addEventListener("focusin", onFocus);
    main.addEventListener("click", onClick);
    main.addEventListener("touchstart", onStart, { passive: true });
    main.addEventListener("touchend", onEnd);
    main.addEventListener("mousedown", down);
    window.addEventListener("mouseup", up);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onZoom);
    onZoom();
    return () => {
      window.visualViewport?.removeEventListener("resize", onZoom);
      el.removeAttribute("data-zoomed");
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      size.disconnect();
      main.removeEventListener("focusin", onFocus);
      main.removeEventListener("click", onClick);
      main.removeEventListener("touchstart", onStart);
      main.removeEventListener("touchend", onEnd);
      main.removeEventListener("mousedown", down);
      window.removeEventListener("mouseup", up);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [root, on, turn, goTo, show, snap, settle, leaves]);

  return { on, pages: on ? pages : null, turn, goTo };
}
