import { useRouter } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { chapterAt, pagedSpan } from "../../lib/reader/flow";
import { holdBook } from "../../lib/reader/held";
import type { PageInfo, ReaderPage } from "../../lib/reader/pages";
import type { BookInfo } from "../../lib/reader/reader.functions";
import { useBrowserLayoutEffect } from "./arrival";
import { backToLine, lineOf, type Line } from "./line";
import { keepSpot } from "./spot";
import { endSteps, isStep, newStep } from "./step";
import { measureTall, unmeasured } from "./tall";
import { savesData } from "./useKeptBook";

/** The text rests when nothing has moved for this long and no finger lies on it. Only then a chapter is set
 *  above it: that moves the scroll by the same number of pixels, which would end the momentum of a fling. */
const RESTS_MS = 250;
/** The least between two chapters set at rest; a slow phone gets twice the time the last one took it, so that a
 *  finger never waits for all of them. */
const NEXT_MS = 50;
/** A chapter that did not come is not asked for again with every move of the text. */
const AGAIN_MS = 4000;
/** The router says when it has opened a page; if it does not, the reader goes on after this. */
const SETTLES_MS = 1500;
/** Text that is to stand ready below, in windows. At rest the whole book comes, after this the chapters above
 *  first: a hand that goes up without a pause gives no moment to set anything there. What is on the page stays. */
const ROOM = 20;
/** With less than this left the next chapter comes at once, also under the finger. */
const HURRY = 4;
/** Chapters that are fetched at the same time. */
const AT_ONCE = 3;

const TOUCH = ["touchstart", "touchend", "touchcancel"] as const;

const OTHER = ["wheel", "keydown"] as const;

const chaptersIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("main > .rd-chapter"),
];

/** The book as one endless text (ADR 0022): the chapters around the one being read stand above and below it
 *  before anybody comes there, from the first page to the last, and the address follows. Returns the chapters
 *  that stand on the page now. */
export function useFlow({
  root,
  book,
  page,
  paged,
  layout,
  lost,
}: {
  root: RefObject<HTMLElement | null>;
  book: BookInfo;
  page: ReaderPage;
  /** Page by page: then only the chapters on both sides are wanted. */
  paged: boolean;
  /** Changes with everything that gives the text another height. */
  layout: string;
  /** Told which chapter was asked for and did not come. */
  lost: RefObject<(id: string) => void>;
}) {
  const router = useRouter();
  const at = book.pages.findIndex((p) => p.id === page.id);
  const [open, setOpen] = useState([page]);
  /** Every chapter this reader has seen here, for the way back up. Only text; the pictures stay out. */
  const seen = useRef(new Map([[page.id, page]]));
  /** Entered by reading, and to be said aloud. */
  const [entered, setEntered] = useState<ReaderPage | null>(null);
  const now = useRef({ at, open });
  useBrowserLayoutEffect(() => {
    now.current = { at, open };
  }, [at, open]);

  const looking = useRef(() => {});
  /** The look of the text its chapters are measured in, and what to do when it changes (tall.ts). */
  const edition = useRef(0);
  const restyled = useRef(() => {});
  /** A finger is on the glass; and what moves the text now was a finger, also while it runs on by itself. */
  const touched = useRef(false);
  const byFinger = useRef(false);
  /** Sets the chapter before above the text, without moving it; false when there is none. */
  const openBefore = useRef(async () => false);
  const before = useCallback(() => openBefore.current(), []);
  const lookNow = useCallback(() => looking.current(), []);
  /** The router puts a page it has opened at its top or at its old height once. Until then nothing may stand
   *  around it: the reader would find himself in another chapter. */
  const settled = useRef(false);
  const settling = useRef(() => {});
  // as early as this: the router may say it before the effects run
  useBrowserLayoutEffect(
    () =>
      router.subscribe("onRendered", () => {
        settled.current = true;
        settling.current();
      }),
    [router],
  );

  /** Changes the chapters on the page and leaves the text where it is on the screen. */
  const change = useCallback(
    (next: ReaderPage[]) => {
      // the same element before and after, whichever chapter is being read by then
      const here = root.current?.querySelector("[data-here]");
      const before = here?.getBoundingClientRect().top;
      const leaf = root.current?.dataset.leaf;
      flushSync(() => setOpen(next));
      // the chapter that was waited for is here, and its page has been turned to in the same moment
      if (root.current?.dataset.leaf !== leaf) return;
      const after = here?.isConnected ? here.getBoundingClientRect().top : undefined;
      if (before !== undefined && after !== undefined && after !== before)
        window.scrollBy({ top: after - before, behavior: "instant" });
    },
    [root],
  );

  useEffect(() => {
    let frame = 0;
    let rest = 0;
    let gone = false;
    /** The chapters being fetched. */
    const fetching = new Set<string>();
    /** The ones that did not come, and when. */
    const missed = new Map<string, number>();
    /** The scroll a chapter set above has brought: no hand has moved the text. */
    let placed = -1;
    /** Where the text stood when it came to rest. The scroll goes by whole pixels: without this each of twenty
     *  chapters could leave the text half a pixel off, and all of them together three. With its chapter: another
     *  one may be entered in between, without a scroll. */
    let stood: { el: Element; top: number } | null = null;
    // Not pageRest() (src/lib/atRest.ts), which is for what plays on a page: it takes a finger that has lain still
    // for a while for rest, says nothing of a mouse wheel, and counts a scroll set by a script as a move. Here a
    // chapter is set above the text, which is a scroll of our own: under a finger, a fling or a wheel it would end
    // the movement, and after its own scroll the next one must not wait.
    let movedAt = 0;
    const moving = () => touched.current || performance.now() - movedAt < RESTS_MS;
    /** The address, and all that hangs on it, goes over to the next chapter when a finger rests: it takes a slow
     *  phone a tenth of a second or more, and that would hold the finger. */
    let waits = false;
    const mayEnter = (el: HTMLElement) => {
      waits = byFinger.current && el.dataset.auto === undefined && moving();
      return !waits;
    };
    /** The line being read, to come back to it when the text above gets another height. */
    let line: Line | null = null;

    const fetchPage = async (id: string) => {
      if (fetching.has(id) || seen.current.has(id)) return;
      if (Date.now() - (missed.get(id) ?? -Infinity) < AGAIN_MS) return;
      fetching.add(id);
      try {
        const matches = await router.preloadRoute({
          to: "/ksiazki/$book/$chapter",
          params: { book: book.key, chapter: id },
        });
        const match = matches?.find((m) => m.routeId === "/ksiazki_/$book/$chapter");
        const data = match?.status === "success" ? match.loaderData : undefined;
        if (data) seen.current.set(id, data.page);
      } catch (err) {
        // without the net the text simply ends here; "Next" and the button below it say so when tapped
        console.warn("[reader] the next chapter did not come", err);
      }
      fetching.delete(id);
      if (gone) return;
      if (!seen.current.has(id)) {
        missed.set(id, Date.now());
        return lost.current(id);
      }
      look();
      later();
    };
    /** For the rest of the book: it comes as one piece in any case (useKeptBook.ts). */
    const fetchAll = async (wanted: PageInfo[]) => {
      if (!savesData()) await holdBook(book.key);
      for (const p of wanted) void fetchPage(p.id);
    };
    const enter = (next: ReaderPage) => {
      // the address is there already, the page follows in a moment
      if (router.latestLocation.pathname.endsWith(`/${next.id}`)) return;
      setEntered(next);
      void router.navigate({
        to: "/ksiazki/$book/$chapter",
        params: { book: book.key, chapter: next.id },
        search: true,
        state: { step: newStep(next.id) },
        replace: true,
        resetScroll: false,
        hashScrollIntoView: false,
        viewTransition: false,
      });
    };
    const settledNow = () => {
      settled.current = true;
      frame ||= requestAnimationFrame(look);
      later();
    };
    const patience = window.setTimeout(settledNow, SETTLES_MS);
    /** Page by page (usePages.ts): the chapters on both sides stand ready, in their order. */
    const lookAround = (el: HTMLElement) => {
      const shown = now.current.open;
      const is = shown.find((p) => p.id === el.dataset.leaf);
      if (!is) return;
      if (is.id !== book.pages[now.current.at].id) enter(is);
      const span = pagedSpan(
        book.pages.findIndex((p) => p.id === is.id),
        book.pages.length - 1,
      );
      const wanted = book.pages.slice(span.from, span.to + 1).map((p) => p.id);
      // the one ahead first; one that does not come must not hold up the other
      for (const id of [...wanted].reverse()) void fetchPage(id);
      const ready = wanted.flatMap((id) => seen.current.get(id) ?? []);
      // the chapter being entered carries the text still; nothing is set anew before it does
      if (is.id !== book.pages[now.current.at].id) return;
      if (ready.map((p) => p.id).join() !== shown.map((p) => p.id).join()) change(ready);
    };
    const look = () => {
      frame = 0;
      const el = root.current;
      if (!el || gone) return;
      if (el.dataset.paged !== undefined) {
        line = null;
        return settled.current ? lookAround(el) : undefined;
      }
      line = lineOf(el);
      const { at: here, open: shown } = now.current;
      const boxes = chaptersIn(el).map((c) => c.getBoundingClientRect());
      if (boxes.length !== shown.length) return;
      const height = window.innerHeight;
      const was = shown.findIndex((p) => p.id === book.pages[here].id);
      const is = chapterAt(
        boxes.map((b) => b.top),
        height,
        was,
      );
      if (is === was) waits = false;
      else if (mayEnter(el)) enter(shown[is]);
      const next = beside(shown[shown.length - 1], 1);
      const left = boxes[boxes.length - 1].bottom / height - 1;
      if (!next || !settled.current || left > (moving() ? HURRY : ROOM)) return;
      const loaded = seen.current.get(next.id);
      if (!loaded) return void (left < HURRY ? fetchPage(next.id) : fetchAll([next]));
      // below the text nothing moves, so this may happen while it scrolls
      change([...shown, loaded]);
      frame ||= requestAnimationFrame(look);
    };
    const beside = (page: ReaderPage, by: 1 | -1) =>
      book.pages[book.pages.findIndex((p) => p.id === page.id) + by];
    /** The text rests: the address goes over, one chapter is measured, or set below while there is too little,
     *  or above, or, when the first one is there, below again. */
    const fill = () => {
      const el = root.current;
      if (!el || gone || !settled.current || touched.current || el.dataset.paged !== undefined)
        return;
      if (waits) {
        look();
        return later(NEXT_MS);
      }
      const { open: shown } = now.current;
      const first = book.pages.findIndex((p) => p.id === shown[0].id);
      const last = first + shown.length;
      const boxes = chaptersIn(el).map((c) => c.getBoundingClientRect());
      const room = window.innerHeight * ROOM;
      const below = boxes[boxes.length - 1].bottom < room && last < book.pages.length;
      const upward = first > 0 && !below;
      const enough = savesData() && !below && (first < 1 || -boxes[0].top > room);
      const wanted = enough
        ? []
        : upward
          ? book.pages.slice(Math.max(0, first - AT_ONCE), first).reverse()
          : book.pages.slice(last, last + AT_ONCE);
      const loaded = wanted.length && seen.current.get(wanted[0].id);
      if (wanted.length && !loaded) void fetchAll(wanted);
      const began = performance.now();
      const here = el.querySelector("[data-here]");
      if (!here) return;
      if (stood?.el !== here) stood = { el: here, top: here.getBoundingClientRect().top };
      const stale = unmeasured(chaptersIn(el), edition.current);
      if (!stale) {
        if (!loaded) return;
        change(upward ? [loaded, ...shown] : [...shown, loaded]);
      }
      const chapter = stale ?? unmeasured(chaptersIn(el), edition.current);
      if (chapter) {
        line = lineOf(el);
        measureTall(chapter, edition.current);
        hold();
      }
      const off = here.getBoundingClientRect().top - stood.top;
      if (Math.abs(off) > 0.5) window.scrollBy({ top: off, behavior: "instant" });
      placed = window.scrollY;
      later(Math.max(NEXT_MS, 2 * (performance.now() - began)));
    };
    function later(ms = RESTS_MS) {
      clearTimeout(rest);
      rest = window.setTimeout(fill, ms);
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(look);
      if (window.scrollY === placed) return;
      movedAt = performance.now();
      stood = null;
      later();
    };
    const onTouch = (e: TouchEvent) => {
      touched.current = e.touches.length > 0;
      byFinger.current = true;
      if (!touched.current) later();
    };
    const onOther = () => {
      byFinger.current = false;
    };
    // Faces that come late, a phone that is turned: what stands above has another height. Most browsers keep
    // the text in its place themselves, Safari only from version 27 on.
    const hold = () => {
      if (line && root.current?.dataset.paged === undefined) backToLine(line);
    };
    const size = new ResizeObserver(hold);
    const main = root.current?.querySelector("main");
    if (main) size.observe(main);
    let width = window.innerWidth;
    const onResize = () => {
      hold();
      if (window.innerWidth !== width) edition.current++;
      width = window.innerWidth;
      onScroll();
    };
    restyled.current = () => {
      edition.current++;
      later();
    };
    const onFaces = () => restyled.current();
    const askAgain = () => {
      missed.clear();
      if (root.current?.dataset.paged !== undefined) return look();
      frame ||= requestAnimationFrame(look);
    };
    const onLeave = () => {
      if (root.current) keepSpot(router.latestLocation, root.current);
    };
    looking.current = askAgain;
    openBefore.current = async () => {
      const { open: shown } = now.current;
      const before = beside(shown[0], -1);
      if (!before) return false;
      await fetchPage(before.id);
      const loaded = seen.current.get(before.id);
      if (!loaded || gone || now.current.open !== shown) return false;
      change([loaded, ...shown]);
      return true;
    };
    settling.current = settledNow;
    // of the first page of a visit it has said so before this component was awake
    const { status, location, resolvedLocation } = router.state;
    const said =
      status === "idle" && resolvedLocation?.state.__TSR_key === location.state.__TSR_key;
    if (settled.current || said) settledNow();
    const offs = [
      router.subscribe("onBeforeNavigate", ({ fromLocation, toLocation }) => {
        // a link or "back" ends the flow: the same address reached again is a page of its own
        if (isStep(toLocation.state)) return;
        endSteps();
        if (fromLocation && root.current) keepSpot(fromLocation, root.current);
      }),
    ];
    window.addEventListener("scroll", onScroll, { passive: true });
    document.fonts.addEventListener("loadingdone", onFaces);
    window.addEventListener("resize", onResize);
    window.addEventListener("online", askAgain);
    window.addEventListener("pagehide", onLeave);
    TOUCH.forEach((e) => window.addEventListener(e, onTouch, { passive: true }));
    OTHER.forEach((e) => window.addEventListener(e, onOther, { passive: true }));
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      clearTimeout(rest);
      clearTimeout(patience);
      offs.forEach((off) => off());
      size.disconnect();
      TOUCH.forEach((e) => window.removeEventListener(e, onTouch));
      OTHER.forEach((e) => window.removeEventListener(e, onOther));
      window.removeEventListener("scroll", onScroll);
      document.fonts.removeEventListener("loadingdone", onFaces);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("online", askAgain);
      window.removeEventListener("pagehide", onLeave);
    };
  }, [root, router, book, change, lost]);

  useEffect(() => restyled.current(), [layout]);
  // read in the other way, or another chapter: what is wanted around it is wanted now
  useEffect(() => lookNow(), [lookNow, at, paged]);

  return { open, entered, lookNow, before };
}
