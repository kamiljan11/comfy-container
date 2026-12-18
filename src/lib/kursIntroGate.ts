/**
 * Whether /kurs plays its intro. It plays on every load of the page (Kamil, 2026-12-18: a reload
 * should fly the intro in again), never with reduced motion and never on a link to a section (#hash).
 * The same rule runs twice: as an inline script in <head> (`INTRO_GATE_SCRIPT`), so a skipped intro
 * never flashes before hydration, and in the page (`shouldSkipIntro`) for client-side moves to /kurs.
 */

/** Set on <html> by the head script; kurs.css then shows the finished page from the first paint. */
export const INTRO_SKIP_ATTR = "data-kurs-intro";

export type IntroEnv = {
  reducedMotion: boolean;
  hash: string;
};

/** True when the intro must not play. */
export function shouldSkipIntro(env: IntroEnv): boolean {
  return env.reducedMotion || env.hash !== "";
}

/** The head script: the same rule as shouldSkipIntro, inline and dependency-free. */
export const INTRO_GATE_SCRIPT = `try{var s=matchMedia("(prefers-reduced-motion: reduce)").matches||location.hash;if(s)document.documentElement.setAttribute("${INTRO_SKIP_ATTR}","skip")}catch(e){}`;
