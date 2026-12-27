import { useCallback, useEffect, useRef, useState } from "react";
import { textTop } from "../line";

const KEY = "kj-reader-hint";
/** Whoever has read on this far (in windows) has seen the hint or does not need it. */
const SEEN_AFTER = 1.5;

const SEEN_AFTER_PAGES = 3;

const wasShown = (): boolean => {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return true; // it could never be sent away for good
  }
};

/** Says once, on the first visit, what the bar is for. A tap on it, any use of the bar or reading on sends
 *  it away for good. */
export function useHint(
  /** Among pages: which one is open. The text is moved there without a hand, so its height says nothing. */
  leaf: string | null,
) {
  const [hint, setHint] = useState(false);
  const away = useCallback(() => {
    setHint(false);
    try {
      localStorage.setItem(KEY, "1");
    } catch (err) {
      console.warn("[reader] could not save on this device", err);
    }
  }, []);
  useEffect(() => setHint(!wasShown()), []);
  useEffect(() => {
    if (!hint || leaf !== null) return;
    const from = textTop();
    const onScroll = () => {
      if (Math.abs(textTop() - from) > window.innerHeight * SEEN_AFTER) away();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [hint, away, leaf]);
  const turned = useRef({ leaf, times: 0 });
  useEffect(() => {
    if (leaf === null || leaf === turned.current.leaf) return;
    const times = turned.current.leaf === null ? 0 : turned.current.times + 1;
    turned.current = { leaf, times };
    if (hint && times >= SEEN_AFTER_PAGES) away();
  }, [hint, away, leaf]);
  return { hint, away };
}
