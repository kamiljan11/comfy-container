import { useRouter } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { chapterAt, nextAtRest, pagedSpan } from "../../lib/reader/flow";
import type { ReaderPage } from "../../lib/reader/pages";
import type { BookInfo } from "../../lib/reader/reader.functions";
import { useBrowserLayoutEffect } from "./arrival";
import { RESTS_MS, watchHand } from "./flow/hand";
import { chaptersIn, keepSteady, unmoved } from "./flow/steady";
import { supply } from "./flow/supply";
import { keepSpot } from "./spot";
import { endSteps, isStep, newStep } from "./step";
import { measureTall, unmeasured } from "./tall";
import { savesData } from "./useKeptBook";

/** The least between two chapters set at rest; a slow phone gets twice the time the last one took it, so that a
 *  finger never waits for all of them. */
const NEXT_MS = 50;
/** The router says when it has opened a page; if it does not, the reader goes on after this. */
const SETTLES_MS = 1500;
/** Text that is to stand ready below, in windows. At rest the whole book comes, after this the chapters above
 *  first: a hand that goes up without a pause gives no moment to set anything there. What is on the page stays. */
const ROOM = 20;
/** With less than this left the next chapter comes at once, also under the finger. */
const HURRY = 4;

/** The book as one endless text (ADR 0022): the chapters around the one being read stand above and below it
 *  before anybody comes there, from the first page to the last, and the address follows. Returns the chapters
 *  that stand on the page now.
 *
 *  A chapter is set above only while the text rests (flow/hand.ts): that moves the scroll by the same number of
 *  pixels (flow/steady.ts), which would end the momentum of a fling. */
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
  /** The text has another look: its chapters have other heights (tall.ts). */
  const restyled = useRef(() => {});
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
    (next: ReaderPage[]) => unmoved(root.current, () => flushSync(() => setOpen(next))),
    [root],
  );

  useEffect(() => {
    let frame = 0;
    let rest = 0;
    let gone = false;
    /** The look of the text its chapters are measured in. */
    let edition = 0;
    /** The address, and all that hangs on it, goes over to the next chapter when a finger rests: it takes a slow
     *  phone a tenth of a second or more, and that would hold the finger. */
    let waits = false;
    const hand = watchHand(() => later());
    const steady = keepSteady(root);
    const chapters = supply({
      router,
      book: book.key,
      seen: seen.current,
      came: () => {
        look();
        later();
      },
      lost: (id) => lost.current(id),
    });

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
      for (const id of [...wanted].reverse()) void chapters.one(id);
      const ready = wanted.flatMap((id) => seen.current.get(id) ?? []);
      // the chapter being entered carries the text still; nothing is set anew before it does
      if (is.id !== book.pages[now.current.at].id) return;
      if (ready.map((p) => p.id).join() !== shown.map((p) => p.id).join()) change(ready);
    };
    const look = () => {
      frame = 0;
      const el = root.current;
      if (!el || gone) return;
      steady.note();
      if (el.dataset.paged !== undefined) return settled.current ? lookAround(el) : undefined;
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
      waits = is !== was && hand.holds() && el.dataset.auto === undefined;
      if (is !== was && !waits) enter(shown[is]);
      const next = beside(shown[shown.length - 1], 1);
      const left = boxes[boxes.length - 1].bottom / height - 1;
      if (!next || !settled.current || left > (hand.moves() ? HURRY : ROOM)) return;
      const loaded = seen.current.get(next.id);
      if (!loaded) return void (left < HURRY ? chapters.one(next.id) : chapters.some([next]));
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
      if (!el || gone || !settled.current || hand.touches()) return;
      if (el.dataset.paged !== undefined) return;
      if (waits) {
        look();
        return later(NEXT_MS);
      }
      const { open: shown } = now.current;
      const from = book.pages.findIndex((p) => p.id === shown[0].id);
      const boxes = chaptersIn(el).map((c) => c.getBoundingClientRect());
      const room = window.innerHeight * ROOM;
      const { up, places } = nextAtRest(
        { from, to: from + shown.length - 1 },
        book.pages.length - 1,
        {
          short: boxes[boxes.length - 1].bottom < room,
          far: -boxes[0].top > room,
          saves: savesData(),
        },
      );
      const wanted = places.map((i) => book.pages[i]);
      const loaded = wanted.length > 0 && seen.current.get(wanted[0].id);
      if (wanted.length && !loaded) void chapters.some(wanted);
      const began = performance.now();
      const stale = unmeasured(chaptersIn(el), edition);
      if (!stale && !loaded) return;
      steady.still(() => {
        if (!stale && loaded) change(up ? [loaded, ...shown] : [...shown, loaded]);
        const chapter = stale ?? unmeasured(chaptersIn(el), edition);
        if (!chapter) return;
        steady.note();
        measureTall(chapter, edition);
        steady.hold();
      });
      later(Math.max(NEXT_MS, 2 * (performance.now() - began)));
    };
    function later(ms = RESTS_MS) {
      clearTimeout(rest);
      rest = window.setTimeout(fill, ms);
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(look);
      if (!steady.moved()) return;
      hand.moved();
      later();
    };
    let width = window.innerWidth;
    const onResize = () => {
      steady.hold();
      if (window.innerWidth !== width) edition++;
      width = window.innerWidth;
      onScroll();
    };
    restyled.current = () => {
      edition++;
      later();
    };
    const onFaces = () => restyled.current();
    const askAgain = () => {
      chapters.again();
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
      await chapters.one(before.id);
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
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      clearTimeout(rest);
      clearTimeout(patience);
      offs.forEach((off) => off());
      [hand, steady, chapters].forEach((part) => part.stop());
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
