/**
 * Two fingers on the word map. The map has fixed steps of zoom (MapView ZOOMS), so a pinch is read as steps
 * too: the fingers going apart by a third is one step in, coming together by a quarter is one step out.
 */
export const STEP_IN = 1.33;
export const STEP_OUT = 0.75;

/** The step a pinch means: `from` = distance of the fingers at the last step, `now` = distance now. */
export function pinchStep(from: number, now: number): -1 | 0 | 1 {
  if (from <= 0 || now <= 0) return 0;
  const ratio = now / from;
  if (ratio >= STEP_IN) return 1;
  return ratio <= STEP_OUT ? -1 : 0;
}

/**
 * How far to scroll one axis after the drawing changed its size, so that what stood at a place of the window
 * stays there: the fingers for a pinch, the middle for a press on + or −.
 */
export function keepPlace(o: {
  /** scroll position before, and the free margin before the drawing (it is centred when it fits) */
  scroll: number;
  margin: number;
  sizeBefore: number;
  sizeNow: number;
  /** the place in the window that stays, before and now (the window itself may have grown) */
  placeBefore: number;
  placeNow: number;
}): number {
  if (o.sizeBefore <= 0) return 0;
  const part = (o.scroll + o.placeBefore - o.margin) / o.sizeBefore;
  return Math.max(0, part * o.sizeNow - o.placeNow);
}
