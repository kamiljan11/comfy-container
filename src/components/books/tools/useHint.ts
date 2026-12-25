import { useCallback, useEffect, useState } from "react";

const KEY = "kj-reader-hint";
/** Whoever has read on this far (in windows) has seen the hint or does not need it. */
const SEEN_AFTER = 1.5;

const wasShown = (): boolean => {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return true; // it could never be sent away for good
  }
};

/** Says once, on the first visit, what the bar is for. A tap on it, any use of the bar or reading on sends
 *  it away for good. */
export function useHint() {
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
    if (!hint) return;
    const from = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - from) > window.innerHeight * SEEN_AFTER) away();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [hint, away]);
  return { hint, away };
}
