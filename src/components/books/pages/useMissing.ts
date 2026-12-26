import { useEffect, useRef, type RefObject } from "react";
import type { ReaderCopy } from "../../../lib/reader/copy";
import type { ToolsCopy } from "../../../lib/reader/toolsCopy";
import type { Notice } from "../tools/useNotice";

/** A phone in a tunnel can wait minutes for an answer; the reader is told sooner. */
const GIVE_UP_MS = 9000;

/** "Next" on the last page of a chapter while the next one is not here yet: says so at once, and says that
 *  there is no net when it does not come, with a button to ask again. The page turns by itself as soon as
 *  the chapter is here (usePages.ts). Returns what to call then. */
export function useMissing({
  leaf,
  look,
  lost,
  say,
  t,
  w,
}: {
  /** The page on the screen; another one ends the waiting. */
  leaf: string;
  /** Asks for the chapters around. */
  look: () => void;
  lost: RefObject<(id: string) => void>;
  say: (next: Notice | null) => void;
  t: ReaderCopy;
  w: ToolsCopy;
}): (id: string) => void {
  /** The chapter that is waited for. */
  const wanted = useRef<string | null>(null);
  const timer = useRef(0);

  const wait = (id: string) => {
    wanted.current = id;
    clearTimeout(timer.current);
    if (!navigator.onLine) return fail();
    timer.current = window.setTimeout(fail, GIVE_UP_MS);
    say({ text: w.wait, stays: true });
    look();
  };
  function fail() {
    const id = wanted.current;
    if (id === null) return;
    clearTimeout(timer.current);
    say({ text: t.noNet, stays: true, action: { label: w.again, run: () => wait(id) } });
  }
  useEffect(() => {
    lost.current = (id) => {
      if (id === wanted.current) fail();
    };
  });
  useEffect(() => {
    if (wanted.current === null) return;
    wanted.current = null;
    clearTimeout(timer.current);
    say(null);
  }, [leaf, say]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return wait;
}
