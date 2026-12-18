/**
 * How far the reader has got through a block, 0..1: the share of the block above a reading line
 * at `anchor` of the viewport height (0.6 = a bit below the middle, where the eye is when reading).
 */
export function pathProgress(top: number, height: number, viewportH: number, anchor = 0.6): number {
  if (height <= 0) return 1;
  const p = (viewportH * anchor - top) / height;
  return Math.min(1, Math.max(0, p));
}
