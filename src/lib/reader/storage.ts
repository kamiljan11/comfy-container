import type { BookKey } from "./pages";

/** What the reader keeps on the device: how the text looks and where each book was left.
 *  Nothing leaves the phone. Broken or foreign values read as "nothing saved". */

export const SIZE_STEPS = [0.85, 0.92, 1, 1.12, 1.25, 1.45, 1.7, 2] as const;
export const THEMES = ["auto", "day", "sepia", "night"] as const;
export const SPACINGS = ["tight", "normal", "loose"] as const;
export const FACES = ["serif", "plain"] as const;
/** The contents beside the text on a wide screen. */
export const SIDES = ["on", "off"] as const;

export interface Prefs {
  /** Index into SIZE_STEPS. */
  size: number;
  theme: (typeof THEMES)[number];
  spacing: (typeof SPACINGS)[number];
  face: (typeof FACES)[number];
  side: (typeof SIDES)[number];
}

export const DEFAULT_PREFS: Prefs = {
  size: 2,
  theme: "auto",
  spacing: "normal",
  face: "serif",
  side: "on",
};

export interface Place {
  /** Address of the chapter. */
  id: string;
  /** Its name at the time, so the books page needs no second request. */
  title: string;
  /** 1-based number of the block at the top of the screen; 0 = the chapter's opening. */
  block: number;
  /** Share of the book read, 0..1. */
  share: number;
}

const PREFS_KEY = "kj-reader-look";
const placeKey = (book: BookKey) => `kj-reader-place-${book}`;

const oneOf = <T extends string>(all: readonly T[], v: unknown, fallback: T): T =>
  all.includes(v as T) ? (v as T) : fallback;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

function parse(raw: string | null): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    return isRecord(v) ? v : null;
  } catch {
    return null; // an old or half-written value: start fresh
  }
}

export function parsePrefs(raw: string | null): Prefs {
  const v = parse(raw) ?? {};
  const size = Number.isInteger(v.size) ? (v.size as number) : DEFAULT_PREFS.size;
  return {
    size: Math.min(SIZE_STEPS.length - 1, Math.max(0, size)),
    theme: oneOf(THEMES, v.theme, DEFAULT_PREFS.theme),
    spacing: oneOf(SPACINGS, v.spacing, DEFAULT_PREFS.spacing),
    face: oneOf(FACES, v.face, DEFAULT_PREFS.face),
    side: oneOf(SIDES, v.side, DEFAULT_PREFS.side),
  };
}

export function parsePlace(raw: string | null): Place | null {
  const v = parse(raw);
  if (!v || typeof v.id !== "string" || !/^[a-z0-9-]{1,120}$/.test(v.id)) return null;
  const share = typeof v.share === "number" && v.share >= 0 && v.share <= 1 ? v.share : 0;
  const block = Number.isInteger(v.block) && (v.block as number) > 0 ? (v.block as number) : 0;
  return { id: v.id, title: typeof v.title === "string" ? v.title : "", block, share };
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // blocked storage: the reader works, it only forgets
  }
}

/** False when the device did not take it. */
function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn("[reader] could not save on this device", err);
    return false;
  }
}

export const loadPrefs = () => parsePrefs(read(PREFS_KEY));
export const savePrefs = (p: Prefs) => write(PREFS_KEY, p);
export const loadPlace = (book: BookKey) => parsePlace(read(placeKey(book)));
export const savePlace = (book: BookKey, p: Place) => write(placeKey(book), p);

/** The place that came with a file while this very book was open: reading on would write over it, so it is
 *  kept beside until the reader goes there or has read past it. */
const loadedKey = (book: BookKey) => `kj-reader-loaded-${book}`;
export const saveLoadedPlace = (book: BookKey, p: Place) => write(loadedKey(book), p);
export function loadedPlace(book: BookKey): Place | null {
  const loaded = parsePlace(read(loadedKey(book)));
  const here = loadPlace(book);
  return loaded && (!here || loaded.share > here.share) ? loaded : null;
}
export function forgetLoadedPlace(book: BookKey): void {
  try {
    localStorage.removeItem(loadedKey(book));
  } catch {
    // blocked storage never kept it
  }
}

/** The colours as a class too: the page around the reader follows them (`html:has()` in reader.css, where an
 *  attribute would cost a new style of everything with every chapter). The root starts as "auto". */
const lookClass = (theme: Prefs["theme"]) => `rd-look-${theme}`;
export const FIRST_LOOK = lookClass("auto");

/** Puts the look on the reader's root element, where reader.css reads it. */
export function applyPrefs(p: Prefs, root: HTMLElement): void {
  root.dataset.theme = p.theme;
  root.classList.remove(...THEMES.map(lookClass));
  root.classList.add(lookClass(p.theme));
  root.dataset.spacing = p.spacing;
  root.dataset.face = p.face;
  root.dataset.side = p.side;
  root.style.setProperty("--rd-scale", String(SIZE_STEPS[p.size]));
}

/** The same before the first paint, so a night reader never gets a white flash. Runs inline as the
 *  first child of that element, before any module; it copies only values parsePrefs would accept. */
export const LOOK_SCRIPT = `try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(PREFS_KEY)})||"{}"),r=document.currentScript.parentElement,s=${JSON.stringify(SIZE_STEPS)}[p.size];if(${JSON.stringify(THEMES)}.includes(p.theme)){r.dataset.theme=p.theme;r.classList.replace(${JSON.stringify(FIRST_LOOK)},"rd-look-"+p.theme)}if(${JSON.stringify(SPACINGS)}.includes(p.spacing))r.dataset.spacing=p.spacing;if(${JSON.stringify(FACES)}.includes(p.face))r.dataset.face=p.face;if(${JSON.stringify(SIDES)}.includes(p.side))r.dataset.side=p.side;if(s)r.style.setProperty("--rd-scale",s)}catch(e){}`;

/** Answers a tap on "Aa" that comes before the page's own script (up to 20 s on a slow phone): a line says
 *  that it is still loading, and the panel opens as soon as it can (Reader.tsx). Runs right after
 *  LOOK_SCRIPT. */
export const EARLY_SCRIPT = `(function(){var r=document.currentScript.parentElement;r.addEventListener("click",function(e){if(!("ready" in r.dataset)&&e.target.closest(".rd-tool-look"))r.dataset.wait="look"})})();`;

/** Address of the paragraph to go back to; a place at the very start needs none. */
export const placeHash = (p: Place | null): string | undefined =>
  p && p.block > 0 ? `b${p.block}` : undefined;
