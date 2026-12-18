/**
 * Whether /kurs plays its intro. It plays once per browser session (sessionStorage), never with
 * reduced motion and never on a link to a section (#hash). The same rule runs twice: as an inline
 * script in <head> (`INTRO_GATE_SCRIPT`), so a returning visitor never sees the intro flash before
 * hydration, and in the page (`shouldSkipIntro`) for client-side moves to /kurs.
 */
export const INTRO_SEEN_KEY = "kurs-intro-seen";

/** Set on <html> by the head script; kurs.css then shows the finished page from the first paint. */
export const INTRO_SKIP_ATTR = "data-kurs-intro";

export type IntroEnv = {
  reducedMotion: boolean;
  hash: string;
  storage: Pick<Storage, "getItem"> | null;
};

/** True when the intro must not play. A storage that throws (blocked cookies) counts as unseen. */
export function shouldSkipIntro(env: IntroEnv): boolean {
  if (env.reducedMotion || env.hash) return true;
  try {
    return env.storage?.getItem(INTRO_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

/** Remembers that the intro played in this session. Never throws. */
export function markIntroSeen(storage: Pick<Storage, "setItem"> | null): void {
  try {
    storage?.setItem(INTRO_SEEN_KEY, "1");
  } catch {
    // storage blocked: the intro plays again next time, nothing breaks
  }
}

/** The head script: the same rule as shouldSkipIntro, inline and dependency-free. */
export const INTRO_GATE_SCRIPT = `try{var s=matchMedia("(prefers-reduced-motion: reduce)").matches||location.hash||sessionStorage.getItem("${INTRO_SEEN_KEY}")==="1";if(s)document.documentElement.setAttribute("${INTRO_SKIP_ATTR}","skip")}catch(e){}`;
