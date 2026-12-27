/** The text rests when nothing has moved for this long and no finger lies on it. */
export const RESTS_MS = 250;

const TOUCH = ["touchstart", "touchend", "touchcancel"] as const;
const OTHER = ["wheel", "keydown"] as const;

export interface Hand {
  /** A finger is on the glass. */
  touches: () => boolean;
  /** The text moves, whoever moves it. */
  moves: () => boolean;
  /** The text moves, and a finger has set it going. */
  holds: () => boolean;
  /** The text has moved, and no script of the flow has moved it. */
  moved: () => void;
  stop: () => void;
}

/** Whose hand moves the text, and whether it rests; `lifted` = the finger has left the glass.
 *
 *  Not pageRest() (src/lib/atRest.ts), which is for what plays on a page: it takes a finger that has lain still for
 *  a while for rest, says nothing of a mouse wheel, and counts a scroll set by a script as a move. Here a chapter
 *  is set above the text, which is a scroll of our own: under a finger or a fling it would end the movement, and
 *  after its own scroll the next one must not wait. */
export function watchHand(lifted: () => void): Hand {
  let touched = false;
  let byFinger = false;
  let movedAt = -Infinity;
  const onTouch = (e: TouchEvent) => {
    touched = e.touches.length > 0;
    byFinger = true;
    if (!touched) lifted();
  };
  const onOther = () => {
    byFinger = false;
  };
  TOUCH.forEach((e) => window.addEventListener(e, onTouch, { passive: true }));
  OTHER.forEach((e) => window.addEventListener(e, onOther, { passive: true }));
  const moves = () => touched || performance.now() - movedAt < RESTS_MS;
  return {
    touches: () => touched,
    moves,
    holds: () => byFinger && moves(),
    moved: () => {
      movedAt = performance.now();
    },
    stop: () => {
      TOUCH.forEach((e) => window.removeEventListener(e, onTouch));
      OTHER.forEach((e) => window.removeEventListener(e, onOther));
    },
  };
}
