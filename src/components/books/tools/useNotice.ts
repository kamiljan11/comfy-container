import { useCallback, useEffect, useRef, useState } from "react";

export interface Notice {
  text: string;
  /** One thing to do about it, "Undo". */
  action?: { label: string; run: () => void };
  /** Only for a screen reader: what everybody else can see anyway. */
  quiet?: boolean;
}

const STAYS_MS = 6000;

/** One line above the bar that says what a tool did, and goes away by itself. */
export function useNotice() {
  const [notice, setNotice] = useState<Notice | null>(null);
  const timer = useRef(0);
  const say = useCallback((next: Notice | null) => {
    clearTimeout(timer.current);
    setNotice(next);
    if (next) timer.current = window.setTimeout(() => setNotice(null), STAYS_MS);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return { notice, say };
}
