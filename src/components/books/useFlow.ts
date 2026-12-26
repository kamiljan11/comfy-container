import { useRouter } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { chapterAt, pagedSpan, restingSpan } from "../../lib/reader/flow";
import type { ReaderPage } from "../../lib/reader/pages";
import type { BookInfo } from "../../lib/reader/reader.functions";
import { useBrowserLayoutEffect } from "./arrival";
import { keepSpot } from "./spot";
import { endSteps, isStep, newStep } from "./step";

/** The text rests when nothing has moved for this long; only then chapters above it are taken out. */
const RESTS_MS = 400;
/** The router says when it has opened a page; if it does not, the reader goes on after this. */
const SETTLES_MS = 1500;
/** The next chapter is fetched this many windows before the end of the text, and set below it one window
 *  before. */
const FETCH_AHEAD = 4;
const SHOW_AHEAD = 1;

const chaptersIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("main > .rd-chapter"),
];

/** Reading on without a click: the next chapter comes below the one being read, through to the end of the
 *  book, and the address follows. Returns the chapters that stand on the page now. */
export function useFlow(
  root: RefObject<HTMLElement | null>,
  book: BookInfo,
  page: ReaderPage,
  /** Page by page: then the chapter before stands ready too. */
  paged: boolean,
  /** Told which chapter was asked for and did not come. */
  lost: RefObject<(id: string) => void>,
) {
  const router = useRouter();
  const at = book.pages.findIndex((p) => p.id === page.id);
  /** The first page of this reading: nothing is set above it by itself. */
  const origin = useRef(at);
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
  /** Sets the chapter before above the text, without moving it; false when there is none. */
  const openBefore = useRef(async () => false);
  const before = useCallback(() => openBefore.current(), []);
  const lookNow = useCallback(() => looking.current(), []);

  /** Changes the chapters on the page and leaves the text where it is on the screen. */
  const change = useCallback(
    (next: ReaderPage[]) => {
      const here = () => root.current?.querySelector("[data-here]")?.getBoundingClientRect().top;
      const before = here();
      const leaf = root.current?.dataset.leaf;
      flushSync(() => setOpen(next));
      // the chapter that was waited for is here, and its page has been turned to in the same moment
      if (root.current?.dataset.leaf !== leaf) return;
      const after = here();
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

    const fetchPage = async (id: string) => {
      if (fetching.has(id) || seen.current.has(id)) return;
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
      if (seen.current.has(id)) look();
      else lost.current(id);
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
    /** The router puts a page it has opened at its top or at its old height once. Until then nothing may be
     *  set above it: the chapter before would stand there instead. */
    let settled = false;
    const settledNow = () => {
      settled = true;
      frame ||= requestAnimationFrame(look);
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
      if (el.dataset.paged !== undefined) return settled ? lookAround(el) : undefined;
      // scrolled by itself the text never rests (AutoScroll.tsx): chapters behind it go all the same
      if (el.dataset.auto !== undefined) settle();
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
      if (is !== was) enter(shown[is]);
      const last = shown[shown.length - 1];
      const next = book.pages[book.pages.findIndex((p) => p.id === last.id) + 1];
      const left = boxes[boxes.length - 1].bottom - height;
      if (!next || left > height * FETCH_AHEAD) return;
      const loaded = seen.current.get(next.id);
      if (!loaded) void fetchPage(next.id);
      else if (left < height * SHOW_AHEAD) change([...shown, loaded]);
    };
    function settle() {
      if (root.current?.dataset.paged !== undefined) return;
      const { at: here, open: shown } = now.current;
      const from = book.pages.findIndex((p) => p.id === shown[0].id);
      const span = restingSpan({ from, to: from + shown.length - 1 }, here, origin.current);
      if (span.from === from && span.to === from + shown.length - 1) return;
      // words that are marked just now must not vanish
      if (window.getSelection()?.toString()) return;
      const wanted = book.pages.slice(span.from, span.to + 1).map((p) => seen.current.get(p.id));
      if (wanted.every((p) => p !== undefined)) change(wanted);
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(look);
      clearTimeout(rest);
      rest = window.setTimeout(settle, RESTS_MS);
    };
    const onLeave = () => {
      if (root.current) keepSpot(router.latestLocation, root.current);
    };
    looking.current = look;
    openBefore.current = async () => {
      const { at: here, open: shown } = now.current;
      const first = book.pages.findIndex((p) => p.id === shown[0].id);
      const before = book.pages[first - 1];
      if (!before) return false;
      await fetchPage(before.id);
      const loaded = seen.current.get(before.id);
      if (!loaded || gone || now.current.open !== shown) return false;
      origin.current = Math.min(origin.current, first - 1, here);
      change([loaded, ...shown]);
      return true;
    };
    const offs = [
      router.subscribe("onRendered", settledNow),
      router.subscribe("onBeforeNavigate", ({ fromLocation, toLocation }) => {
        // a link or "back" ends the flow: the same address reached again is a page of its own
        if (isStep(toLocation.state)) return;
        endSteps();
        if (fromLocation && root.current) keepSpot(fromLocation, root.current);
      }),
    ];
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("online", onScroll);
    window.addEventListener("pagehide", onLeave);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      clearTimeout(rest);
      clearTimeout(patience);
      offs.forEach((off) => off());
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("online", onScroll);
      window.removeEventListener("pagehide", onLeave);
    };
  }, [root, router, book, change, lost]);

  // among pages the chapters on both sides are wanted at once; the text that scrolls waits for a scroll
  useEffect(() => {
    if (paged) lookNow();
  }, [lookNow, at, paged]);

  return { open, entered, lookNow, before };
}
