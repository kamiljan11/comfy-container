import { useEffect } from "react";

/** The screen stays on while something reads for the reader. Where the browser cannot do it, or the
 *  battery is low, it goes dark as usual and nothing is said. */
export function useAwake(on = true) {
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let over = false;
    const ask = () => {
      if (document.hidden) return;
      navigator.wakeLock.request("screen").then(
        (got) => {
          if (over) void got.release();
          else lock = got;
        },
        () => undefined,
      );
    };
    ask();
    // the browser takes the lock away with the tab; back on it, it has to be asked again
    document.addEventListener("visibilitychange", ask);
    return () => {
      over = true;
      document.removeEventListener("visibilitychange", ask);
      void lock?.release();
    };
  }, [on]);
}
