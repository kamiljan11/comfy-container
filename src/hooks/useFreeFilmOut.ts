import { useEffect, useState } from "react";
import { isFreeFilmOut, msToPremiere } from "../lib/freeFilm";

/**
 * Whether the free film is public. `atLoad` comes from the route's loader, so the server's answer and
 * the first render in the browser agree; a page left open over the premiere changes by itself.
 */
export function useFreeFilmOut(atLoad: boolean): boolean {
  const [passed, setPassed] = useState(false);
  useEffect(() => {
    if (atLoad) return;
    const timer = window.setTimeout(
      () => setPassed(isFreeFilmOut(Date.now())),
      msToPremiere(Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [atLoad]);
  return atLoad || passed;
}
