/**
 * Whether /kurs plays its intro. It plays on every load of the page (Kamil, 2026-12-18: a reload
 * should fly the intro in again), never with reduced motion and never on a link to a section (#hash).
 * The same rule runs twice: as an inline script in <head> (`INTRO_GATE_SCRIPT`), so a skipped intro
 * never flashes before hydration, and in the page (`shouldSkipIntro`) for client-side moves to /kurs.
 *
 * A reload always starts at the top (Kamil, 2026-12-18), even when the browser remembers the middle:
 * without a #hash the head script turns the browser's scroll restoration off.
 */

/** Set on <html> by the head script; kurs.css then shows the finished page from the first paint. */
export const INTRO_SKIP_ATTR = "data-kurs-intro";

export type IntroEnv = {
  reducedMotion: boolean;
  hash: string;
};

/**
 * Whether the page is set to the top on mount: on the first mount in this document (a load or a
 * reload) without a #hash. A later mount is a navigation inside the site (back from the privacy
 * policy, say): there the router puts the reader back where they were.
 */
export function startsAtTop(env: { hash: string; firstMount: boolean }): boolean {
  return env.firstMount && env.hash === "";
}

/** True when the intro must not play. */
export function shouldSkipIntro(env: IntroEnv): boolean {
  return env.reducedMotion || env.hash !== "";
}

/**
 * The head script: the same rule as shouldSkipIntro, inline and dependency-free; and, without a
 * #hash, no scroll restoration (the page starts at the top). Wrapped in try: an old browser without
 * matchMedia or scrollRestoration must still render the page (it just plays the intro).
 */
export const INTRO_GATE_SCRIPT = `try{if(!location.hash&&"scrollRestoration" in history)history.scrollRestoration="manual";var s=matchMedia("(prefers-reduced-motion: reduce)").matches||location.hash;if(s)document.documentElement.setAttribute("${INTRO_SKIP_ATTR}","skip")}catch(e){}`;
