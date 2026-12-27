import { useEffect, useSyncExternalStore } from "react";
import type { Lang } from "../../../i18n";
import { isStandalone, justInstalled, onInstallChange } from "../../../lib/pwa/installEvent";
import { freshBooks } from "../../../lib/reader/held";
import { KEEP_BOOKS } from "../../../lib/reader/offline";
import {
  dropSet,
  keptSet,
  PackError,
  saveBooks,
  SET_CACHE,
  type Kept,
  type Trouble,
} from "../../../lib/reader/pack";
import { registerWorker } from "../useKeptBook";

export type PackState =
  /** Not looked yet. */
  | { is: "unknown" }
  /** Switched off, or a browser that can keep nothing. */
  | { is: "off" }
  | { is: "none" }
  | { is: "saving"; share: number }
  | { is: "kept"; kept: Kept }
  | { is: "failed"; why: Trouble };

const UNKNOWN: PackState = { is: "unknown" };
const OFF: PackState = { is: "off" };
let state: PackState = UNKNOWN;
const listeners = new Set<() => void>();
function show(next: PackState) {
  state = next;
  listeners.forEach((fn) => fn());
}
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

/** Locks: Safari from 15.4 on. Without them two tabs could sweep each other's files away. */
const can = () => "serviceWorker" in navigator && "caches" in window && !!navigator.locks;
const savesData = () =>
  !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

const ANSWERS_MS = 1000;
const TAKES_OVER_MS = 10_000;
/** What the worker at work can open: the version of the set, "" when there is none. Null from a worker that knows nothing
 *  of sets (the one before, or the one that switches everything off), and when there is none. */
export async function askWorker(): Promise<string | null> {
  const worker = (await navigator.serviceWorker.getRegistration("/ksiazki"))?.active;
  if (!worker) return null;
  const { port1, port2 } = new MessageChannel();
  const answer = new Promise<string | null>((resolve) => {
    port1.onmessage = (e: MessageEvent<string>) => resolve(e.data);
    setTimeout(() => resolve(null), ANSWERS_MS);
  });
  worker.postMessage({ type: "set" }, [port2]);
  return answer.finally(() => port1.close());
}
/** After a release the worker of today takes a moment to come and take over. */
async function workerOfToday(): Promise<boolean> {
  const until = Date.now() + TAKES_OVER_MS;
  try {
    await registerWorker();
    while (Date.now() < until) {
      if ((await askWorker()) !== null) return true;
      await new Promise((r) => setTimeout(r, 250));
    }
  } catch (err) {
    console.warn("[reader] no worker", err);
  }
  return false;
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

let channel: BroadcastChannel | undefined;
/** Shows the same in every open tab. */
function tell(next: PackState) {
  show(next);
  channel?.postMessage(next);
}
let following = false;
/** Another tab is saving: when it has ended, or was closed in the middle, this one looks for itself. */
function follow(next: PackState) {
  show(next);
  if (next.is !== "saving" || following) return;
  following = true;
  void navigator.locks
    .request(SET_CACHE, () => undefined)
    .then(() => {
      following = false;
      if (state.is === "saving") show(UNKNOWN);
      return look();
    });
}

/** `asked` = somebody pressed the button; else a renewal that says nothing until it is done. */
async function run(lang: Lang, asked: boolean) {
  const old = await keptSet();
  const loud = asked || !old;
  let top = 0; // a second start after a deploy does not take the bar back
  const saving = (share: number) =>
    void (loud && tell({ is: "saving", share: (top = Math.max(top, share)) }));
  saving(0);
  try {
    if (!(await workerOfToday())) throw new PackError("browser", "no worker that knows sets");
    if (isStandalone()) await askForRoom();
    const running = [...document.scripts].find((s) => s.src.includes("/assets/"))?.src ?? "";
    const kept = await saveBooks({
      ...{ lang, asked, texts: freshBooks, told: saving },
      running: running && new URL(running).pathname,
    });
    if (kept && (await askWorker()) !== kept.rev)
      throw new PackError("lost", "the worker cannot open the set");
    tell(kept ? { is: "kept", kept } : OFF);
  } catch (err) {
    console.warn("[reader] the books were not kept", err);
    const why = err instanceof PackError ? err.why : "unknown";
    // an older set is whole and goes on serving, as long as there is a worker to open it
    if (old && why !== "browser" && (await askWorker())) return tell({ is: "kept", kept: old });
    tell(loud ? { is: "failed", why } : OFF);
  }
}

/** One tab saves, the others show how far it is, and look for themselves when it has ended or was closed. */
export async function keepBooks(lang: Lang, asked: boolean): Promise<void> {
  await navigator.locks.request(SET_CACHE, { ifAvailable: true }, async (mine) => {
    if (mine) await run(lang, asked);
    else if (asked) follow({ is: "saving", share: 0 });
  });
}

/** What there is. "You can read them without the net" is said only when a worker is there to open them. */
async function look(): Promise<Kept | null> {
  if (!KEEP_BOOKS) {
    await navigator.locks.request(SET_CACHE, dropSet);
    show(OFF);
    return null;
  }
  const kept = await keptSet();
  const opens = kept && (await askWorker()) === kept.rev;
  if (state.is === "saving") return null;
  if (opens) show({ is: "kept", kept });
  else if (state.is !== "failed") show({ is: "none" });
  return kept;
}

/** Looks, and brings the books up to the site of today for whoever has them or has the app. */
async function lookAndRenew(lang: Lang): Promise<void> {
  const kept = await look();
  const wants = kept || isStandalone() || justInstalled();
  if (KEEP_BOOKS && wants && navigator.onLine && !savesData()) await keepBooks(lang, false);
  // what a saving that was closed in the middle has left, and nobody goes on with
  else if (!kept && state.is === "none")
    await navigator.locks.request(SET_CACHE, { ifAvailable: true }, (mine) => mine && dropSet());
}

/** The books kept for reading without the net: what there is, and the button's action. An installed app keeps
 *  them by itself, and whoever has them gets them renewed; everybody else decides with the button. */
export function usePack(lang: Lang): { pack: PackState; keep: () => void } {
  const pack = useSyncExternalStore(
    subscribe,
    () => state,
    () => UNKNOWN,
  );
  useEffect(() => {
    if (!can()) return show(OFF);
    channel ??= new BroadcastChannel(SET_CACHE);
    channel.onmessage = (e: MessageEvent<PackState>) => follow(e.data);
    const start = () =>
      void lookAndRenew(lang).catch((err: unknown) => console.warn("[reader] could not look", err));
    // after everything the page itself needs
    const timer = window.setTimeout(start, 1500);
    const off = onInstallChange(start);
    window.addEventListener("online", start);
    return () => {
      clearTimeout(timer);
      off();
      window.removeEventListener("online", start);
    };
  }, [lang]);
  return { pack, keep: () => void keepBooks(lang, true) };
}
