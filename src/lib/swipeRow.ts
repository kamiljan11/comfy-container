/**
 * Which card of a swiped row (a phone, kurs.css [data-swipe]) is in view, for the dots under it.
 * Pure: the row's scroll position in, a card index out (0 .. count - 1).
 */
export function swipeIndex(
  row: { scrollLeft: number; scrollWidth: number; clientWidth: number },
  count: number,
): number {
  if (count <= 1) return 0;
  const room = row.scrollWidth - row.clientWidth;
  if (room <= 0) return 0;
  const share = Math.min(Math.max(row.scrollLeft / room, 0), 1);
  return Math.round(share * (count - 1));
}
