/** Auto-scroll at a pace of reading: words a minute, not pixels, so a list of short lines passes faster
 *  than a dense paragraph, and larger letters do not make anybody read faster. Pure. */

export const PACES = [100, 150, 200, 250, 300] as const;
export const DEFAULT_PACE = 1;

/** A piece of the text on the screen: its words and the part of the window it takes, in pixels. */
export interface Piece {
  words: number;
  height: number;
  /** Pixels of it that are in the window. */
  seen: number;
}

/** Fewest words in 100 pixels that a picture or an empty place counts for, as a share of the text around:
 *  a drawing passes three times as fast as the text, but one still sees it. */
const EMPTY = 1 / 3;
/** Never faster than this many windows a minute. */
const MOST_WINDOWS = 6;

/** Pixels a second. `usual` is the number of words in a pixel of the chapter's running text. */
export function pixelsPerSecond(
  pace: number,
  pieces: Piece[],
  usual: number,
  windowHeight: number,
): number {
  const seen = pieces.reduce((sum, p) => sum + Math.max(0, p.seen), 0);
  const words = pieces.reduce(
    (sum, p) => sum + (p.height > 0 ? (p.words * Math.max(0, p.seen)) / p.height : 0),
    0,
  );
  // what the pieces leave free is the opener, a picture or air between paragraphs
  const free = Math.max(0, windowHeight - seen);
  const density = Math.max(usual * EMPTY, words / Math.max(1, seen + free));
  if (!(density > 0)) return 0;
  return Math.min(pace / 60 / density, (windowHeight * MOST_WINDOWS) / 60);
}
