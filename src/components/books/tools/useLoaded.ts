import { useEffect, useRef, useState } from "react";

/** A part of the reader that comes only when somebody uses it, so that the first text stays light. Null
 *  until it is here; `failed` is called when it does not come, and the next use asks again. */
export function useLoaded<T extends object>(
  wanted: boolean,
  load: () => Promise<T>,
  failed: () => void,
): T | null {
  const [part, setPart] = useState<T | null>(null);
  const last = useRef({ load, failed });
  useEffect(() => {
    last.current = { load, failed };
  });
  useEffect(() => {
    if (!wanted || part) return;
    let gone = false;
    last.current.load().then(
      (got) => {
        if (!gone) setPart(got);
      },
      (err: unknown) => {
        console.warn("[reader] a part did not load", err);
        if (!gone) last.current.failed();
      },
    );
    return () => {
      gone = true;
    };
  }, [wanted, part]);
  return part;
}
