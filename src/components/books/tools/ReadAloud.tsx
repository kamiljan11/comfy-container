import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { Lang } from "../../../i18n";
import { DEFAULT_SPEED, pickVoice, sentencesOf, SPEEDS } from "../../../lib/reader/speech";
import { mapText, paint, rangeOf } from "./textRanges";
import { edgeOf } from "../pages/usePages";
import { useAwake } from "./useAwake";
import { useGiveBack } from "./useGiveBack";
import { blockElement, paragraphAt } from "./paragraph";

const COPY = {
  pl: {
    name: "Czytanie na głos",
    pause: "Pauza",
    goOn: "Czytaj dalej",
    stop: "Zakończ",
    speed: (n: number) => `Tempo ${n.toLocaleString("pl-PL")}×`,
    faster: "Zmień tempo",
  },
  en: {
    name: "Reading aloud",
    pause: "Pause",
    goOn: "Go on",
    stop: "Stop",
    speed: (n: number) => `Speed ${n}×`,
    faster: "Change the speed",
  },
} satisfies Record<Lang, unknown>;

const KEY = "kj-reader-voice-speed";
const MARK = "rd-spoken";
/** The next chapter may still be on its way (useFlow.ts). */
const WAIT_MS = 4000;

function loadSpeed(): number {
  try {
    const n = Number(localStorage.getItem(KEY) ?? DEFAULT_SPEED);
    return Number.isInteger(n) && n >= 0 && n < SPEEDS.length ? n : DEFAULT_SPEED;
  } catch {
    return DEFAULT_SPEED;
  }
}

/** What is read of a chapter: its title, then its paragraphs. */
const partsOf = (chapter: Element): Element[] => [
  ...chapter.querySelectorAll("h1, .rd-body > .rd-b"),
];

interface Spot {
  chapter: string;
  part: number;
  sentence: number;
}

/** Below the line at the top of the window; and where the first lines of the text are. */
const TOP_LINE = 44;
const FIRST_LINE = 96;

/** Brings the sentence into sight when it is not, and leaves the text alone when it is. */
function follow(range: Range, root: HTMLElement) {
  // the beginning of the sentence: it may end on the next page
  const r = range.getClientRects()[0];
  const pages = root.dataset.paged !== undefined;
  const low = pages ? edgeOf(root) : window.innerHeight * 0.75;
  if (!r || (r.top > TOP_LINE && r.bottom < low + 1)) return;
  // among pages the page around the sentence is shown then (usePages.ts)
  window.scrollBy({
    top: r.top - (pages ? 64 : window.innerHeight * 0.25),
    behavior: "instant",
  });
}

/** Reads the book aloud with a voice of the device. Mounted = begun; `onStop` takes it away. */
export default function ReadAloud({
  root,
  lang,
  onStop,
}: {
  root: RefObject<HTMLElement | null>;
  lang: Lang;
  onStop: () => void;
}) {
  const c = COPY[lang];
  const [speed, setSpeed] = useState(loadSpeed);
  const [paused, setPaused] = useState(false);
  const spot = useRef<Spot | null>(null);
  /** Counts the orders: an utterance that was cut off must not start the next one. */
  const order = useRef(0);
  const rate = useRef(SPEEDS[speed] as number);
  useAwake(!paused);
  const strip = useRef<HTMLDivElement>(null);
  useGiveBack(root, strip, ".rd-tool-more");

  const quiet = useCallback(() => {
    order.current++;
    window.speechSynthesis.cancel();
  }, []);
  const read = useCallback(() => {
    const mine = ++order.current;
    const synth = window.speechSynthesis;
    synth.cancel();
    const chapterOf = (id: string) =>
      root.current?.querySelector(`[data-chapter="${CSS.escape(id)}"]`);

    const nextChapter = (chapter: Element, since = 0): void => {
      const next = chapter.nextElementSibling;
      if (next?.matches(".rd-chapter")) {
        spot.current = { chapter: (next as HTMLElement).dataset.chapter!, part: 0, sentence: 0 };
        return say();
      }
      // the last lines bring the next chapter onto the page
      if (since === 0) chapter.querySelector(".rd-after")?.scrollIntoView();
      if (since > WAIT_MS) return onStop();
      setTimeout(() => mine === order.current && nextChapter(chapter, since + 200), 200);
    };

    const say = (): void => {
      if (mine !== order.current || !spot.current) return;
      const at = spot.current;
      const chapter = chapterOf(at.chapter);
      if (!chapter) return onStop();
      const part = partsOf(chapter)[at.part];
      if (!part) return nextChapter(chapter);
      const map = mapText(part);
      const sentence = sentencesOf(map.text)[at.sentence];
      if (!sentence) {
        spot.current = { ...at, part: at.part + 1, sentence: 0 };
        return say();
      }
      const range = rangeOf(map, sentence.from, sentence.to);
      if (range) {
        paint(MARK, [range]);
        if (root.current) follow(range, root.current);
      }
      const words = new SpeechSynthesisUtterance(map.text.slice(sentence.from, sentence.to));
      const voice = pickVoice(synth.getVoices());
      if (!voice) return onStop();
      words.voice = voice;
      words.lang = voice.lang;
      words.rate = rate.current;
      words.onend = () => {
        if (mine !== order.current) return;
        spot.current = { ...at, sentence: at.sentence + 1 };
        say();
      };
      words.onerror = (e) => {
        if (mine !== order.current || e.error === "canceled" || e.error === "interrupted") return;
        console.warn("[reader] the voice stopped", e.error);
        onStop();
      };
      synth.speak(words);
    };
    say();
  }, [root, onStop]);

  useEffect(() => {
    const el = root.current;
    const at = el && paragraphAt(el, FIRST_LINE);
    if (!at) return onStop();
    // part 0 is the title: at the very start of a chapter it is read too
    const title = el
      .querySelector(`[data-chapter="${CSS.escape(at.chapter)}"] h1`)
      ?.getBoundingClientRect();
    const fromTitle = at.block === 1 && !!title && title.bottom > 0;
    const part = fromTitle ? 0 : at.block;
    // a paragraph that began above the screen: from its first sentence in sight
    const words = fromTitle ? null : blockElement(el, at);
    const map = words && mapText(words);
    const inSight = map
      ? sentencesOf(map.text).findIndex((s) => {
          const top = rangeOf(map, s.from, s.to)?.getClientRects()[0]?.top ?? 0;
          return top >= TOP_LINE;
        })
      : 0;
    // it ends on this screen without a new sentence: on with the next one
    spot.current = {
      chapter: at.chapter,
      part: inSight < 0 ? part + 1 : part,
      sentence: Math.max(0, inSight),
    };
    read();
    window.addEventListener("pagehide", quiet);
    return () => {
      quiet();
      paint(MARK, []);
      window.removeEventListener("pagehide", quiet);
    };
  }, [root, read, quiet, onStop]);

  /** Stopping and saying the same sentence again: "pause" of the browsers loses the voice on a phone. */
  const pause = () => {
    if (paused) read();
    else quiet();
    setPaused(!paused);
  };
  const change = () => {
    const next = (speed + 1) % SPEEDS.length;
    setSpeed(next);
    rate.current = SPEEDS[next];
    try {
      localStorage.setItem(KEY, String(next));
    } catch {
      // the speed holds for this time
    }
    if (!paused) read();
  };
  return (
    <div className="rd-strip" role="group" aria-label={c.name} ref={strip}>
      <button type="button" onClick={pause}>
        {paused ? c.goOn : c.pause}
      </button>
      <button type="button" onClick={change} title={c.faster}>
        {c.speed(SPEEDS[speed])}
      </button>
      <button type="button" className="rd-strip-stop" onClick={onStop}>
        {c.stop}
      </button>
    </div>
  );
}
