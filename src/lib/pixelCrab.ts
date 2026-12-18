/**
 * The little pixel crab of Claude Code (its terminal start-up art, three rows of block characters)
 * turned into pixels for an SVG: each character is a 2 x 2 cell of quadrants. Clawd is Anthropic's
 * mascot; the page shows it as a nod to the tool the course teaches, not as an endorsement.
 */
export const CRAB_ROWS: readonly string[] = [" ▐▛███▜▌", "▝▜█████▛▘", "  ▘▘ ▝▝"];

/** Which quadrants of a cell a block character fills: [top-left, top-right, bottom-left, bottom-right]. */
const QUADS: Readonly<Record<string, readonly [boolean, boolean, boolean, boolean]>> = {
  " ": [false, false, false, false],
  "█": [true, true, true, true],
  "▐": [false, true, false, true],
  "▌": [true, false, true, false],
  "▛": [true, true, true, false],
  "▜": [true, true, false, true],
  "▝": [false, true, false, false],
  "▘": [true, false, false, false],
};

export interface Pixel {
  x: number;
  y: number;
}

/** The filled pixels of `rows` (unknown characters stay empty), and the grid's size. */
export function crabPixels(rows: readonly string[] = CRAB_ROWS): {
  pixels: Pixel[];
  width: number;
  height: number;
} {
  const pixels: Pixel[] = [];
  let width = 0;
  rows.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      const q = QUADS[ch] ?? QUADS[" "];
      q.forEach((on, i) => {
        if (on) pixels.push({ x: c * 2 + (i % 2), y: r * 2 + Math.floor(i / 2) });
      });
    });
    width = Math.max(width, [...row].length * 2);
  });
  return { pixels, width, height: rows.length * 2 };
}

/**
 * The crab's eyes: the two holes the start-up art leaves in its top row, the quadrants the ▛ and ▜
 * characters keep open (the same characters lower down are notches under the body, not eyes).
 */
export function crabEyes(rows: readonly string[] = CRAB_ROWS): Pixel[] {
  const eyes: Pixel[] = [];
  [...(rows[0] ?? "")].forEach((ch, c) => {
    if (ch === "▛") eyes.push({ x: c * 2 + 1, y: 1 });
    if (ch === "▜") eyes.push({ x: c * 2, y: 1 });
  });
  return eyes;
}
