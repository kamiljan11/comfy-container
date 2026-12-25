import { useEffect, useRef, type RefObject } from "react";

/** Is there a mouse? On a touch screen a focused field would open the keyboard over the answer. */
export const hasFinePointer = (): boolean => window.matchMedia("(pointer: fine)").matches;

/**
 * Buttons of the window go away when they are used ("stop", "try again", an offered question). The focus
 * would go with them, and the next Tab would start at the top. It moves to the field, or on a touch screen
 * to the talk. A focus that somebody took away by hand, to mark words, is left alone.
 */
export function useKeptFocus(
  open: boolean,
  field: RefObject<HTMLElement | null>,
  talk: RefObject<HTMLElement | null>,
) {
  const last = useRef<Element | null>(null);
  useEffect(() => {
    const see = (e: FocusEvent) => {
      last.current = e.target instanceof Element ? e.target : null;
    };
    document.addEventListener("focusin", see);
    return () => document.removeEventListener("focusin", see);
  }, []);
  useEffect(() => {
    const gone = last.current && !last.current.isConnected;
    if (!open || !gone || (document.activeElement && document.activeElement !== document.body))
      return;
    const first = hasFinePointer() ? field.current : null;
    (first ?? talk.current)?.focus({ preventScroll: true });
  });
}
