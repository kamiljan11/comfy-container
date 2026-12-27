import { useRouter } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { heldPage } from "../../lib/reader/held";
import { textTop } from "./line";

export type Net = "ok" | "opening" | "none";

const SAY_AFTER_MS = 700;
/** A phone in a tunnel can wait minutes for an answer; the reader is told sooner. */
const GIVE_UP_MS = 9000;
const AGAIN_MS = 4000;
/** Whoever scrolls on has stopped waiting. */
const READS_ON_PX = 120;

const CHAPTER = /^\/ksiazki\/([a-z]+)\/([a-z0-9-]+)$/;

/** A link of the reader is followed only when its page is really there. Until then the text stays on the
 *  screen, a quiet line says that there is no net, and the page opens by itself when the net is back. */
export function useSteadyLinks() {
  const router = useRouter();
  const [net, setNet] = useState<Net>("ok");
  /** Ends the waiting for the last tapped link. */
  const cancel = useRef(() => {});
  /** The link that may pass now: its page is loaded. */
  const passing = useRef<Element | null>(null);

  const wait = useCallback(
    (link: HTMLAnchorElement, path: string) => {
      cancel.current();
      let over = false;
      let timer = 0;
      const from = textTop();
      const say = window.setTimeout(() => setNet("opening"), SAY_AFTER_MS);
      const end = () => {
        over = true;
        clearTimeout(say);
        clearTimeout(timer);
        window.removeEventListener("online", ask);
        window.removeEventListener("scroll", onScroll);
        setNet("ok");
      };
      const none = () => {
        if (over) return;
        clearTimeout(say);
        setNet("none");
      };
      const onScroll = () => {
        if (Math.abs(textTop() - from) > READS_ON_PX) end();
      };
      function ask() {
        clearTimeout(timer);
        timer = window.setTimeout(none, GIVE_UP_MS);
        router
          .preloadRoute({ to: path })
          .catch(() => undefined)
          .then((matches) => {
            if (over) return;
            clearTimeout(timer);
            if (matches?.length && matches.every((m) => m.status === "success")) {
              end();
              passing.current = link;
              link.click();
              passing.current = null;
              return;
            }
            none();
            timer = window.setTimeout(ask, AGAIN_MS);
          });
      }
      window.addEventListener("online", ask);
      window.addEventListener("scroll", onScroll, { passive: true });
      cancel.current = end;
      ask();
    },
    [router],
  );
  useEffect(() => () => cancel.current(), []);

  const onLink = useCallback(
    (e: MouseEvent) => {
      const link = (e.target as Element).closest("a");
      if (!link || link === passing.current || link.hasAttribute("aria-haspopup") || link.download)
        return;
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target) return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin || !/^\/ksiazki(\/|$)/.test(url.pathname)) return;
      if (url.pathname === window.location.pathname) return;
      const [, book, id] = CHAPTER.exec(url.pathname) ?? [];
      if (id && heldPage(book, id)) return;
      e.preventDefault();
      e.stopPropagation();
      wait(link, url.pathname);
    },
    [wait],
  );
  return { net, onLink };
}
