import { useCallback, useState } from "react";
import { loadTurn, saveTurn, type Turn } from "../../../lib/reader/turn";
import { useBrowserLayoutEffect } from "../arrival";

/** Pages or scrolling. The server and a browser without JavaScript have the text that scrolls; before the
 *  first paint of the script it becomes what the reader has chosen, and pages when he has not. */
export function useTurn(): [Turn, (next: Turn) => void] {
  const [turn, setTurn] = useState<Turn>("scroll");
  useBrowserLayoutEffect(() => setTurn(loadTurn()), []);
  const change = useCallback((next: Turn) => {
    setTurn(next);
    saveTurn(next);
  }, []);
  return [turn, change];
}
