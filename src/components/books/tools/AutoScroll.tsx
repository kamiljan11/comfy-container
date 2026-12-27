import { useEffect, useRef, useState, type RefObject } from "react";
import type { Lang } from "../../../i18n";
import { DEFAULT_PACE, PACES, pixelsPerSecond, type Piece } from "../../../lib/reader/pace";
import { HAND } from "../arrival";
import { Sign } from "./Tool";
import { useAwake } from "./useAwake";
import { useGiveBack } from "./useGiveBack";

const COPY: Record<
  Lang,
  {
    name: string;
    pace: (wpm: number) => string;
    slower: string;
    faster: string;
    stop: string;
    /** Said once the text has begun to move. */
    began: string;
  }
> = {
  pl: {
    name: "Przewijanie samo",
    pace: (n) => `${n} słów na minutę`,
    slower: "Wolniej",
    faster: "Szybciej",
    stop: "Zatrzymaj",
    began: "Tekst przewija się sam. Zatrzymuje go dotknięcie albo klawisz.",
  },
  en: {
    name: "Auto-scroll",
    pace: (n) => `${n} words a minute`,
    slower: "Slower",
    faster: "Faster",
    stop: "Stop",
    began: "The text scrolls by itself. A touch or a key stops it.",
  },
};

const KEY = "kj-reader-pace";
function loadPace(): number {
  try {
    const n = Number(localStorage.getItem(KEY) ?? DEFAULT_PACE);
    return Number.isInteger(n) && n >= 0 && n < PACES.length ? n : DEFAULT_PACE;
  } catch {
    return DEFAULT_PACE;
  }
}

const countWords = (el: Element) => (el.textContent?.match(/[\p{L}\p{N}][^\s]*/gu) ?? []).length;

/** The paragraphs in the window, and how dense the running text of the chapters around is. */
function measure(root: HTMLElement, words: WeakMap<Element, number>) {
  const height = window.innerHeight;
  const pieces: Piece[] = [];
  let [allWords, allHeight] = [0, 0];
  // the chapters in the window: the whole book may stand on the page (useFlow.ts)
  const near = [...root.querySelectorAll("main > .rd-chapter")].filter((c) => {
    const r = c.getBoundingClientRect();
    return r.bottom > 0 && r.top < height;
  });
  for (const el of near.flatMap((c) => [...c.querySelectorAll(".rd-body > .rd-b")])) {
    const r = el.getBoundingClientRect();
    let n = words.get(el);
    if (n === undefined) words.set(el, (n = countWords(el)));
    allWords += n;
    allHeight += r.height;
    if (r.bottom > 0 && r.top < height)
      pieces.push({
        words: n,
        height: r.height,
        seen: Math.min(height, r.bottom) - Math.max(0, r.top),
      });
  }
  return { pieces, usual: allHeight > 0 ? allWords / allHeight : 0, height };
}

/** How often the pace is measured anew: the text changes slowly, and a layout is not free. */
const MEASURE_MS = 400;

/** Scrolls the text at a pace of reading while it is on the page. Mounted = running; it asks to be taken
 *  away (`onStop`) at a touch, a key, a wheel, an open window, a page in the background or the end. */
export default function AutoScroll({
  root,
  lang,
  onStop,
}: {
  root: RefObject<HTMLElement | null>;
  lang: Lang;
  onStop: () => void;
}) {
  const c = COPY[lang];
  const [pace, setPace] = useState(loadPace);
  const speed = useRef(PACES[pace] as number);
  useAwake();
  const stopButton = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  useGiveBack(root, strip, ".rd-tool-auto");
  // the button that started it has made room for this strip
  useEffect(() => stopButton.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    speed.current = PACES[pace];
    try {
      localStorage.setItem(KEY, String(pace));
    } catch {
      // the pace holds for this time
    }
  }, [pace]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const words = new WeakMap<Element, number>();
    let frame = 0;
    let last = 0;
    let measured = -Infinity;
    let now = 0;
    /** Part of a pixel not scrolled yet. */
    let rest = 0;
    let stuck = 0;
    const move = (time: number) => {
      const passed = last ? Math.min(100, time - last) / 1000 : 0;
      last = time;
      if (time - measured > MEASURE_MS) {
        measured = time;
        if (el.querySelector("dialog[open]")) return onStop();
        const { pieces, usual, height } = measure(el, words);
        const wanted = pixelsPerSecond(speed.current, pieces, usual, height);
        now = now ? now + (wanted - now) * 0.35 : wanted; // no jerk between a list and a picture
      }
      rest += now * passed;
      const step = Math.trunc(rest * devicePixelRatio) / devicePixelRatio;
      if (step > 0) {
        rest -= step;
        const before = window.scrollY;
        window.scrollBy({ top: step, behavior: "instant" });
        // the end of the book, or of what there is without the net
        stuck = window.scrollY === before ? stuck + passed : 0;
        if (stuck > 2) return onStop();
      }
      frame = requestAnimationFrame(move);
    };
    const onHand = (e: Event) => {
      // its own buttons change the pace or stop it themselves
      const own = e.target instanceof Element && e.target.closest(".rd-strip, .rd-tool-auto");
      // the focus stands on its buttons: only the keys that press them or move on are theirs
      if (own && !(e instanceof KeyboardEvent && !/^(Enter| |Tab|Shift)$/.test(e.key))) return;
      onStop();
      if (e.type !== "touchstart") return;
      // the same tap must not hide the bars, which have just come back
      const swallow = (tap: Event) => {
        if (!(tap.target instanceof Element && tap.target.closest("a, button")))
          tap.preventDefault();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      // a touch that became a scroll sends no click; the next one is another touch (a time limit would let
      // the late click of a busy phone through)
      window.addEventListener(
        "touchstart",
        () => window.removeEventListener("click", swallow, true),
        { capture: true, once: true, passive: true },
      );
    };
    const onHide = () => {
      if (document.hidden) onStop();
    };
    // the bars do not take this for a hand (useReading.ts)
    el.dataset.auto = "";
    frame = requestAnimationFrame(move);
    HAND.forEach((e) => window.addEventListener(e, onHand, { passive: true }));
    window.addEventListener("mousedown", onHand);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      delete el.dataset.auto;
      cancelAnimationFrame(frame);
      HAND.forEach((e) => window.removeEventListener(e, onHand));
      window.removeEventListener("mousedown", onHand);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [root, onStop]);

  const change = (by: 1 | -1) => setPace((p) => Math.min(PACES.length - 1, Math.max(0, p + by)));
  return (
    <div className="rd-strip" role="group" aria-label={c.name} ref={strip}>
      <button
        type="button"
        aria-label={c.slower}
        aria-disabled={pace === 0}
        onClick={() => change(-1)}
      >
        −
      </button>
      <output>{c.pace(PACES[pace])}</output>
      <button
        type="button"
        aria-label={c.faster}
        aria-disabled={pace === PACES.length - 1}
        onClick={() => change(1)}
      >
        +
      </button>
      <button type="button" className="rd-strip-stop" ref={stopButton} onClick={onStop}>
        <Sign name="stop" /> {c.stop}
      </button>
      <p className="rd-hidden" role="status">
        {c.began}
      </p>
    </div>
  );
}
