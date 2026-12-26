import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { figureSrc } from "../../lib/reader/figures";
import { holdBook } from "../../lib/reader/held";
import { plateSrc, type BookKey, type ReaderPage } from "../../lib/reader/pages";

const WORKER = "/ksiazki-sw.js";
const SCOPE = "/ksiazki";

/** Pictures of a page that is not open yet; the browser keeps them while something points at them. */
const ahead: HTMLImageElement[] = [];

function fetchPictures(page: ReaderPage) {
  ahead.length = 0;
  const wanted = page.blocks.flatMap((b) => (b.kind === "figure" ? [figureSrc(b.id)] : []));
  if (page.plate) wanted.push(plateSrc(page.plate.id));
  for (const src of wanted) {
    const img = new Image();
    img.src = src;
    ahead.push(img);
  }
}

export const registerWorker = () => navigator.serviceWorker.register(WORKER, { scope: SCOPE });

const TAKES_OVER_MS = 5000;
/** The worker of today at work. After a release the one before it still stands between the page and the site for a
 *  moment, and would answer with its older copies. */
export async function newestWorker(): Promise<void> {
  const reg = await registerWorker();
  await reg.update().catch((err: unknown) => console.warn("[reader] the worker is as it was", err));
  const next = reg.installing ?? reg.waiting;
  if (!next) return;
  await new Promise<void>((resolve) => {
    const look = () => {
      if (next.state === "activated" || next.state === "redundant") resolve();
    };
    next.addEventListener("statechange", look);
    setTimeout(resolve, TAKES_OVER_MS);
    look();
  });
}

/** The service worker keeps opened pages for a start without the net (public/ksiazki-sw.js). */
async function keepPages(paths: string[]) {
  if (!("serviceWorker" in navigator)) return;
  await registerWorker();
  const ready = await navigator.serviceWorker.ready;
  ready.active?.postMessage({ type: "keep", urls: paths });
}

/** When the chapter is on the screen and the browser is idle, gets ready what a reader without the net
 *  will want: the rest of the book, the pictures of this chapter and the next, the pages around it. */
export function useKeptBook(book: BookKey, page: ReaderPage, next: string | undefined) {
  const router = useRouter();
  useEffect(() => {
    let gone = false;
    const run = async () => {
      if (gone) return;
      const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      const query = window.location.search;
      const here = `/ksiazki/${book}/${page.id}`;
      const nextPath = next && `/ksiazki/${book}/${next}`;
      if (conn?.saveData) {
        // a reader who counts megabytes gets one chapter ahead, not the book
        if (nextPath) await router.preloadRoute({ to: nextPath });
        return;
      }
      const whole = await holdBook(book);
      if (gone) return;
      document
        .querySelectorAll<HTMLImageElement>('.rd-body img[loading="lazy"]')
        .forEach((img) => (img.loading = "eager"));
      const after = whole?.pages.find((p) => p.id === next);
      if (after) fetchPictures(after);
      await router.preloadRoute({ to: "/ksiazki/$book", params: { book } });
      await router.preloadRoute({ to: "/ksiazki" });
      await keepPages(
        [here, nextPath, `/ksiazki/${book}`, "/ksiazki"].flatMap((p) => (p ? p + query : [])),
      );
    };
    const start = () => {
      const go = () =>
        void run().catch((err: unknown) => console.warn("[reader] nothing kept ahead", err));
      // Safari has no requestIdleCallback
      if ("requestIdleCallback" in window) window.requestIdleCallback(go, { timeout: 3000 });
      else setTimeout(go, 1000);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      gone = true;
      window.removeEventListener("load", start);
    };
  }, [book, page, next, router]);
}
