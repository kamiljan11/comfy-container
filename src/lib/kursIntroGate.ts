/**
 * Whether /kurs plays its intro. It plays on every load of the page (Kamil, 2026-12-18: a reload
 * should fly the intro in again), never with reduced motion and never on a link to a section (#hash).
 * The same rule runs twice: as an inline script in <head> (`INTRO_GATE_SCRIPT`), so a skipped intro
 * never flashes before hydration, and in the page (`shouldSkipIntro`) for client-side moves to /kurs.
 *
 * A slow phone is the third case (26.12.2026): there the script came after 6 to 11 s, and until then the
 * visitor looked at an empty terminal instead of the promise and the signup button. When the page has not
 * taken over by `LATE_MS`, the head script shows the finished page, and React then keeps it.
 *
 * A reload always starts at the top (Kamil, 2026-12-18), even when the browser remembers the middle:
 * without a #hash the head script turns the browser's scroll restoration off.
 */

import { PHONE_MAX_WIDTH } from "./kursIntro";

/** Set on <html> by the head script; kurs.css then shows the finished page from the first paint. */
export const INTRO_SKIP_ATTR = "data-kurs-intro";

/** Set on <html> by the head script: the reader already moved the page while its script was still on the way. */
export const READER_MOVED_ATTR = "data-kurs-moved";

/**
 * How long, in ms from the start of the load, a phone waits for the page's script before it gets the
 * finished page instead of the intro. A phone on a normal net takes over in about 1 s.
 */
export const LATE_MS = 3000;

export type IntroEnv = {
  reducedMotion: boolean;
  hash: string;
  /** the first page of this visit, and the head script has already given up on the intro */
  shownAlready?: boolean;
};

/**
 * Whether the page is set to the top on mount: on the first mount in this document (a load or a
 * reload) without a #hash. A later mount is a navigation inside the site (back from the privacy
 * policy, say): there the router puts the reader back where they were. Never under a reader who has
 * scrolled before the script came: on a slow phone the page was torn from the middle back to its top.
 */
export function startsAtTop(env: { hash: string; firstMount: boolean; moved?: boolean }): boolean {
  return env.firstMount && env.hash === "" && !env.moved;
}

/** True when the intro must not play. */
export function shouldSkipIntro(env: IntroEnv): boolean {
  return env.reducedMotion || env.hash !== "" || env.shownAlready === true;
}

/**
 * The head script: the same rule as shouldSkipIntro, inline and dependency-free; and, without a
 * #hash, no scroll restoration (the page starts at the top); and the clock for a slow phone,
 * only while the document itself arrives (a move inside the site runs this script again; the page may not
 * have come as far as <main> when the clock is up, that counts as late too); and the reader's first move
 * before the page has taken over, which shows the finished page at once and is remembered. Wrapped in try: an old browser without
 * matchMedia or scrollRestoration must still render the page (it just plays the intro).
 */
export const INTRO_GATE_SCRIPT = `try{if(!location.hash&&"scrollRestoration" in history)history.scrollRestoration="manual";var s=matchMedia("(prefers-reduced-motion: reduce)").matches||location.hash;var h=document.documentElement,k=function(){h.setAttribute("${INTRO_SKIP_ATTR}","skip")};if(s)k();else if(document.readyState==="loading"&&matchMedia("(max-width: ${PHONE_MAX_WIDTH}px)").matches)setTimeout(function(){var m=document.querySelector(".kurs-page");if(!m||!m.hasAttribute("data-live"))k()},Math.max(0,${LATE_MS}-performance.now()));["touchmove","wheel"].forEach(function(t){addEventListener(t,function(){var m=document.querySelector(".kurs-page");if(m&&m.hasAttribute("data-live"))return;k();h.setAttribute("${READER_MOVED_ATTR}","")},{once:true,passive:true})})}catch(e){}`;
