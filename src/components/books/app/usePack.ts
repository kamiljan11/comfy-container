import { useRouter, type AnyRouter } from "@tanstack/react-router";
import { useEffect, useSyncExternalStore } from "react";
import type { Lang } from "../../../i18n";
import { isStandalone, justInstalled, onInstallChange } from "../../../lib/pwa/installEvent";
import { FIGURE_SIZES, figureSrc } from "../../../lib/reader/figures";
import { addressOf, holdBook } from "../../../lib/reader/held";
import {
  confirmPack,
  currentPack,
  makePack,
  PackError,
  revOf,
  type Pack,
  type Trouble,
  type Wanted,
} from "../../../lib/reader/pack";
import { plateSrc, type BookKey } from "../../../lib/reader/pages";
import pictures from "../../../lib/reader/pictures.json";
import { loadAllTools } from "../tools/all";
import { newestWorker } from "../useKeptBook";

export type PackState =
  /** Not looked yet, or a browser that can keep nothing. */
  | { is: "unknown" }
  | { is: "none" }
  | { is: "saving"; share: number }
  | { is: "kept"; pack: Pack }
  | { is: "failed"; why: Trouble };

const UNKNOWN: PackState = { is: "unknown" };
let state: PackState = UNKNOWN;
const listeners = new Set<() => void>();
function set(next: PackState) {
  state = next;
  listeners.forEach((fn) => fn());
}
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

const KEYS: BookKey[] = ["short", "full"];
const SHELF = "/ksiazki";
/** What the pages name nowhere in their text. */
const SMALL = [
  "/signature.webp",
  "/favicon.svg",
  "/ksiazki.webmanifest",
  "/ksiazki-icons/icon-192.png",
];
/** A set that was compared with the site not longer ago is not compared again. */
const FRESH_MS = 12 * 3600 * 1000;

const can = () => "serviceWorker" in navigator && "caches" in window;
const savesData = () =>
  !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/** The script a page starts with. Its name changes with every part of the site's code. */
const entry = () =>
  [...document.scripts].map((s) => s.src).find((s) => s.includes("/assets/")) ?? "";

/** Whether this tab still runs the code the site has now. A tab left open since before a release must not put its
 *  older set in the place of a newer one. */
async function isOfToday(): Promise<boolean> {
  const html = await (await fetch(SHELF, { cache: "no-cache" })).text();
  return html.includes(new URL(entry(), window.location.href).pathname);
}

const madeWith = (lang: Lang) => `${lang} ${entry()}`;

/** What belongs to a set, and its version: the text of the books, their pictures, the code of the site and the
 *  language. */
async function wantedNow(router: AnyRouter, lang: Lang): Promise<Wanted> {
  const books = await Promise.all(KEYS.map(holdBook));
  const ready: Record<string, string> = {};
  const pages = [SHELF];
  const files = [...SMALL, ...Object.keys(FIGURE_SIZES).map(figureSrc)];
  for (const [i, whole] of books.entries()) {
    if (!whole) throw new PackError("net", "the text of the books did not come");
    ready[addressOf(KEYS[i])] = JSON.stringify(whole);
    pages.push(`${SHELF}/${KEYS[i]}`, ...whole.pages.map((p) => `${SHELF}/${KEYS[i]}/${p.id}`));
    for (const p of whole.pages) if (p.plate) files.push(plateSrc(p.plate.id));
  }
  const rev = await revOf(madeWith(lang), pictures.mark, ...Object.values(ready));
  return {
    rev,
    made: madeWith(lang),
    pages: pages.map((p) => `${p}?lang=${lang}`),
    files: [...new Set(files)],
    ready,
  };
}

/** The parts of the code that come only when they are used: loaded now, then named by the browser itself. */
async function codeNow(router: AnyRouter): Promise<string[]> {
  try {
    await Promise.all([
      loadAllTools(),
      router.preloadRoute({ to: SHELF }),
      router.preloadRoute({ to: "/ksiazki/$book", params: { book: "short" } }),
      router.preloadRoute({
        to: "/ksiazki/$book/$chapter",
        params: { book: "short", chapter: "opening" },
      }),
    ]);
  } catch (err) {
    throw new PackError("net", String(err));
  }
  return performance
    .getEntriesByType("resource")
    .map((r) => new URL(r.name, window.location.href))
    .filter((u) => u.origin === window.location.origin && u.pathname.startsWith("/assets/"))
    .map((u) => u.pathname);
}

/** An app may ask the system not to clear its room; a page in Firefox would ask the person. */
async function askForRoom() {
  try {
    if ((await navigator.storage?.persist?.()) === false)
      console.warn("[reader] the system may clear the kept books when room is short");
  } catch (err) {
    console.warn("[reader] could not ask for lasting room", err);
  }
}

let busy: Promise<void> | null = null;

/** Keeps both books, or brings the kept ones up to the site of today. `ask` = somebody pressed the button. */
export function keepBooks(router: AnyRouter, lang: Lang, ask: boolean): Promise<void> {
  busy ??= run(router, lang, ask).finally(() => {
    busy = null;
  });
  return busy;
}

async function run(router: AnyRouter, lang: Lang, ask: boolean) {
  const old = await currentPack();
  if (!old || ask) set({ is: "saving", share: 0 });
  try {
    await newestWorker();
    const wanted = await wantedNow(router, lang);
    const same = old?.rev === wanted.rev && (await confirmPack(old, Date.now()));
    if (same) return set({ is: "kept", pack: same });
    if (old && !(await isOfToday())) return set({ is: "kept", pack: old });
    const code = await codeNow(router);
    wanted.files = [...new Set([...wanted.files, ...code])];
    if (isStandalone()) await askForRoom();
    const pack = await makePack(
      wanted,
      (share) => {
        if (!old || ask) set({ is: "saving", share });
      },
      Date.now(),
    );
    set({ is: "kept", pack });
  } catch (err) {
    console.warn("[reader] the books were not kept", err);
    // the older set is whole and goes on serving, unless the browser has taken it away meanwhile
    const there = await currentPack();
    if (there && !ask) return set({ is: "kept", pack: there });
    set({ is: "failed", why: err instanceof PackError ? err.why : "net" });
  }
}

/** The books kept for reading without the net: what there is, and the button's action. An installed app keeps
 *  them by itself, and whoever has them gets them renewed; everybody else decides with the button. */
export function usePack(lang: Lang): { pack: PackState; keep: () => void } {
  const router = useRouter();
  const pack = useSyncExternalStore(
    subscribe,
    () => state,
    () => UNKNOWN,
  );
  useEffect(() => {
    if (!can()) return;
    let gone = false;
    const look = async () => {
      if (busy) return;
      const old = await currentPack();
      if (gone || busy) return;
      set(old ? { is: "kept", pack: old } : state.is === "failed" ? state : { is: "none" });
      const wants = old
        ? Date.now() - old.at > FRESH_MS || old.made !== madeWith(lang)
        : isStandalone() || justInstalled();
      if (wants && navigator.onLine && !savesData()) await keepBooks(router, lang, false);
    };
    const start = () => void look();
    // after everything the page itself needs
    const timer = window.setTimeout(start, 1500);
    const off = onInstallChange(start);
    window.addEventListener("online", start);
    return () => {
      gone = true;
      clearTimeout(timer);
      off();
      window.removeEventListener("online", start);
    };
  }, [router, lang]);
  return { pack, keep: () => void keepBooks(router, lang, true) };
}
