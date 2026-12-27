import { useCallback, useState } from "react";
import { loadTurn, saveTurn, type Turn } from "../../../lib/reader/turn";
import { useBrowserLayoutEffect } from "../arrival";

/** Scrolling or pages. The server and a browser without JavaScript have the text that scrolls; for whoever has
 *  chosen the pages it becomes them before the first paint of the script. */
export function useTurn(): [Turn, (next: Turn) => void] {
  const [turn, setTurn] = useState<Turn>("scroll");
  useBrowserLayoutEffect(() => setTurn(loadTurn()), []);
  const change = useCallback((next: Turn) => {
    setTurn(next);
    saveTurn(next);
  }, []);
  return [turn, change];
}
