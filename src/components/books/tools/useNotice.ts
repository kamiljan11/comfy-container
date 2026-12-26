import { useCallback, useEffect, useRef, useState } from "react";

export interface Notice {
  text: string;
  /** One thing to do about it, "Undo". */
  action?: { label: string; run: () => void };
  /** Only for a screen reader: what everybody else can see anyway. */
  quiet?: boolean;
  /** Until something else is said: it speaks of something that goes on. */
  stays?: boolean;
}

const STAYS_MS = 6000;

/** One line above the bar that says what a tool did, and goes away by itself. */
export function useNotice() {
  const [notice, setNotice] = useState<Notice | null>(null);
  const timer = useRef(0);
  const now = useRef<Notice | null>(null);
  const start = useCallback(() => {
    clearTimeout(timer.current);
    if (now.current && !now.current.stays)
      timer.current = window.setTimeout(() => setNotice((now.current = null)), STAYS_MS);
  }, []);
  const say = useCallback(
    (next: Notice | null) => {
      now.current = next;
      setNotice(next);
      start();
    },
    [start],
  );
  /** Under a pointer or with the focus in it the line waits; its time begins anew afterwards. */
  const hold = useCallback(
    (on: boolean) => {
      if (on) clearTimeout(timer.current);
      else start();
    },
    [start],
  );
  useEffect(() => () => clearTimeout(timer.current), []);
  return { notice, say, hold };
}
