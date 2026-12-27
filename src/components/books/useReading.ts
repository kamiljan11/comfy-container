import type { BookKey } from "../../lib/reader/pages";
import { useRouter } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import {
  bookShare,
  minutes,
  readsOn,
  type PageInfo,
  type ReaderPage,
} from "../../lib/reader/pages";
import {
  applyPrefs,
  DEFAULT_PREFS,
  loadPlace,
  loadPrefs,
  savePlace,
  savePrefs,
  type Prefs,
} from "../../lib/reader/storage";
import { markRead } from "../../lib/reader/readPages";
import { HAND, useBrowserLayoutEffect } from "./arrival";

/** Blocks carry the ids b1, b2, ...; one whose top is above this line is being read. */
const READING_LINE = 96;
const SAVE_EVERY_MS = 600;
/** A finger wobbles; the bar reacts only to a real move. */
const BAR_MOVE_PX = 28;

export function currentBlock(body: HTMLElement): number {
  let n = 0;
  for (const el of body.children) {
    if (el.getBoundingClientRect().top > READING_LINE) break;
    n++;
  }
  return n;
}

/** How large the running text really is, 1 = the normal size: the chosen step, less what a narrow screen
 *  takes back so that a long word still fits (reader.css, container rd-body). */
export function shownSize(body: HTMLElement, step: number): number {
  const block = body.querySelector<HTMLElement>(".rd-b");
  const whole = parseFloat(getComputedStyle(body).fontSize);
  const real = block ? parseFloat(getComputedStyle(block).fontSize) : whole;
  return whole > 0 && real > 0 ? (step * real) / whole : step;
}

const passed = (body: HTMLElement | null): number => -(body?.getBoundingClientRect().top ?? 0);

/** Look of the text, kept on the device. A change keeps the paragraph being read in its place. */
export function useLook(root: RefObject<HTMLElement | null>, body?: RefObject<HTMLElement | null>) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  // before the paint: a chapter opened by a click has no inline script to do it
  useBrowserLayoutEffect(() => {
    const saved = loadPrefs();
    if (root.current) applyPrefs(saved, root.current);
    setPrefs(saved);
  }, [root]);
  const change = useCallback(
    (next: Prefs) => {
      if (!root.current) return;
      const n = body?.current ? currentBlock(body.current) : 0;
      const el = n > 0 ? body?.current?.children[n - 1] : undefined;
      const before = el?.getBoundingClientRect();
      // share of the paragraph already above the reading line, so a long one keeps its place too
      const share = before ? (READING_LINE - before.top) / Math.max(1, before.height) : 0;
      applyPrefs(next, root.current);
      if (el) {
        const after = el.getBoundingClientRect();
        window.scrollBy({
          top: after.top + share * after.height - READING_LINE,
          behavior: "instant",
        });
      }
      setPrefs(next);
      savePrefs(next);
    },
    [root, body],
  );
  return [prefs, change] as const;
}

/** Follows the scroll: progress, minutes left, the place to come back to, and the hiding bar. */
export function useReading(
  body: RefObject<HTMLElement | null>,
  book: BookKey,
  page: ReaderPage,
  pages: PageInfo[],
) {
  const [state, setState] = useState({ percent: 0, left: minutes(page.words), leftBook: 0 });
  const [bars, setBars] = useState(true);
  const line = useRef<HTMLDivElement>(null);
  /** Where the text last changed its direction. Its own height above the window is measured, not the scroll:
   *  a chapter set above it changes the scroll and moves nothing (useFlow.ts). */
  const turn = useRef(0);
  const router = useRouter();
  /** The text also moves without a person: on arriving at a paragraph, when the faces load. That must
   *  not take the bar away, least of all right after a tap that asked for it. */
  const byHand = useRef(false);
  const toggleBars = () => {
    turn.current = passed(body.current);
    byHand.current = false;
    setBars((b) => !b);
  };

  useEffect(() => {
    const el = body.current;
    if (!el) return;
    let frame = 0;
    let timer = 0;
    let last = NaN;
    let begun = false;
    const hand = (e: Event) => {
      // a hand on the bar itself (the line of progress) must not send the bar away
      byHand.current = !(e.target instanceof Element && e.target.closest(".rd-bar"));
    };

    const measure = () => {
      const r = el.getBoundingClientRect();
      const within = Math.min(1, Math.max(0, (window.innerHeight - r.top) / Math.max(1, r.height)));
      return { within, share: bookShare(pages, page.id, within) };
    };
    const save = () => {
      clearTimeout(timer);
      timer = 0;
      const block = currentBlock(el);
      // looking into a chapter from the contents does not lose the place in another one
      if (block === 0 || !el.isConnected) return;
      savePlace(book, { id: page.id, title: page.title, block, share: measure().share });
    };
    const update = () => {
      frame = 0;
      if (!el.isConnected) return;
      const { within, share } = measure();
      line.current?.style.setProperty("transform", `scaleX(${within})`);
      const percent = Math.round(share * 100);
      // a chapter opened by a link stands for a moment at the height of the one before it
      if (within < 1) begun = true;
      else if (begun) markRead(book, [page.id]);
      const left = within >= 1 ? 0 : minutes(page.words * (1 - within));
      const words = pages.reduce((sum, p) => sum + p.words, 0);
      const leftBook = minutes(words * (1 - share));
      setState((s) =>
        s.percent === percent && s.left === left && s.leftBook === leftBook
          ? s
          : { percent, left, leftBook },
      );

      const y = passed(el);
      if (Number.isNaN(last)) turn.current = last = y;
      if (Math.sign(y - last) !== Math.sign(last - turn.current)) turn.current = last;
      last = y;
      const how = el.closest<HTMLElement>(".rd")?.dataset;
      // among pages only a tap in the middle hides the bars
      if (how?.paged !== undefined) return;
      // The way the text went by itself does not count as his: else the touch that stops the auto-scroll
      // hid the bar when a last scroll came after it, and with it the button that starts it again.
      if (!byHand.current || how?.auto !== undefined) turn.current = y;
      if (window.scrollY < 40) setBars(true);
      else if (byHand.current && Math.abs(y - turn.current) > BAR_MOVE_PX)
        setBars(y < turn.current);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
      timer ||= window.setTimeout(save, SAVE_EVERY_MS);
    };
    const onHide = () => {
      if (timer) save();
    };
    if (readsOn(pages, loadPlace(book), page.id)) {
      const share = bookShare(pages, page.id, 0);
      savePlace(book, { id: page.id, title: page.title, block: 0, share });
    }
    byHand.current = false;
    // in the frame to come: to ask for heights now, in the middle of a change of chapter, would hold the finger
    frame = requestAnimationFrame(update);
    HAND.forEach((e) => window.addEventListener(e, hand, { passive: true }));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pagehide", onHide);
    // a link tapped right after the last line: the place must not stay a moment behind
    const off = router.subscribe("onBeforeNavigate", onHide);
    // a phone on a slow net: he may have scrolled before this code was there to hear it
    if (window.scrollY > 0) timer ||= window.setTimeout(save, SAVE_EVERY_MS);
    return () => {
      off();
      HAND.forEach((e) => window.removeEventListener(e, hand));
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pagehide", onHide);
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [body, book, page, pages, router]);

  /** The paragraph being read. */
  const current = useCallback((): HTMLElement | undefined => {
    const el = body.current;
    return el ? (el.children[Math.max(0, currentBlock(el) - 1)] as HTMLElement) : undefined;
  }, [body]);

  return { ...state, bars, toggleBars, line, current };
}
