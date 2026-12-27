import { useEffect, useState, type RefObject } from "react";
import { markNudgeSeen, nudgeSeen, type Nudge } from "../lib/chatStore";
import { isFree } from "../lib/freeSpot";

type Hint = "waiting" | "shown" | "over";

/** The visitor looks at the page first. */
const FIRST_MS = 4500;
/** Then the spot beside the button is tried again and again, until nothing is under it. */
const AGAIN_MS = 1200;
const SHOWN_MS = 5000;
/** The page moved under the hint, so it may lie on words now. */
const MOVED_PX = 12;
/** Room around the words, which also covers the few pixels they slide in by. */
const ROOM_PX = 12;

/** Whether the hint can stand where it lies. */
function hasRoom(el: Element): boolean {
  const { left, top, width, height } = el.getBoundingClientRect();
  // not on the right: there is the chat button itself
  const area = new DOMRect(left - ROOM_PX, top - ROOM_PX, width + ROOM_PX, height + 2 * ROOM_PX);
  return isFree(area, el);
}

/**
 * The few words beside a round button (the chat, the guru): once in a tab, for a few seconds, and only where they cover
 * nothing. They used to stand on the text of every screen until somebody closed them.
 */
export function useChatHint(
  ref: RefObject<HTMLElement | null>,
  { open, aside, of = "chat" }: { open: boolean; aside: boolean; of?: Nudge },
): Hint {
  const [hint, setHint] = useState<Hint>("over");

  useEffect(() => {
    if (!nudgeSeen(of)) setHint("waiting");
  }, [of]);

  useEffect(() => {
    if (!open || hint === "over") return;
    markNudgeSeen(of);
    setHint("over");
  }, [open, hint, of]);

  useEffect(() => {
    if (hint !== "waiting" || aside) return;
    let y = window.scrollY;
    let timer = window.setTimeout(function look() {
      const el = ref.current;
      const still = Math.abs(window.scrollY - y) < 1;
      y = window.scrollY;
      if (el && still && hasRoom(el)) {
        markNudgeSeen(of);
        setHint("shown");
      } else timer = window.setTimeout(look, AGAIN_MS);
    }, FIRST_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [hint, ref, aside, of]);

  useEffect(() => {
    if (hint !== "shown") return;
    const y = window.scrollY;
    const end = () => {
      setHint("over");
    };
    const onScroll = () => {
      if (Math.abs(window.scrollY - y) > MOVED_PX) end();
    };
    const timer = window.setTimeout(end, SHOWN_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [hint]);

  return hint;
}
