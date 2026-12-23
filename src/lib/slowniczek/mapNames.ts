/**
 * Where the names on the word map stand. A name goes above its point; when another name is already
 * there it tries below, beside and one line further away, and when there is no room at all it is
 * left out, so two names never cover each other. Pure numbers in map units.
 */

export type NameWish = {
  /** index of the point */
  i: number;
  x: number;
  y: number;
  /** radius of the point as drawn */
  r: number;
  text: string;
  /** font size in map units */
  size: number;
  /** named whatever happens (the entry in focus) */
  must?: boolean;
};

export type PlacedName = {
  i: number;
  text: string;
  size: number;
  must: boolean;
  /** from the point to the middle of the name's baseline */
  dx: number;
  dy: number;
};

type Box = { x0: number; y0: number; x1: number; y1: number };

/** Average width of a letter of the semi-bold text font, as a share of its size; on the safe side. */
export const LETTER = 0.6;
/** Space between a point and its name, and around a name, as a share of the font size. */
const GAP = 0.3;
const PAD = 0.12;
const ASCENT = 0.8;
const DESCENT = 0.25;

/** The room a name takes when the middle of its baseline is at (x, y). */
export function nameBox(text: string, size: number, x: number, y: number): Box {
  const half = (text.length * LETTER * size) / 2 + PAD * size;
  return {
    x0: x - half,
    x1: x + half,
    y0: y - (ASCENT + PAD) * size,
    y1: y + (DESCENT + PAD) * size,
  };
}

const meet = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** Which of the places below stand beside the point: those are never moved sideways over it. */
const BESIDE = new Set([2, 3]);
/** Rounding room at the side edges. */
const EDGE = 1e-6;

/** The places tried for a name, best first: [dx, dy]. */
function places(w: NameWish): [number, number][] {
  const half = (w.text.length * LETTER * w.size) / 2;
  const gap = w.r + GAP * w.size;
  const above = -gap - DESCENT * w.size * 0.5;
  const below = gap + ASCENT * w.size;
  const middle = 0.35 * w.size;
  const line = 1.3 * w.size;
  return [
    [0, above],
    [0, below],
    [gap + half, middle],
    [-gap - half, middle],
    [half * 0.8, above],
    [-half * 0.8, above],
    [half * 0.8, below],
    [-half * 0.8, below],
    [0, above - line],
    [0, below + line],
  ];
}

/**
 * Gives a place to as many names as fit on a square of side `mapSize`, first come first served, so
 * the caller puts the important ones first. `limit` = stop after this many.
 */
export function placeNames(
  wishes: readonly NameWish[],
  mapSize: number,
  limit = Infinity,
): PlacedName[] {
  const taken: Box[] = [];
  const placed: PlacedName[] = [];
  for (const w of wishes) {
    if (placed.length >= limit) break;
    // a name above or below its point that would stick out at the side is moved inwards instead
    const inwards = (dx: number) => {
      const box = nameBox(w.text, w.size, w.x + dx, 0);
      return dx + Math.max(0, -box.x0) - Math.max(0, box.x1 - mapSize);
    };
    const tries = places(w).map(([dx, dy], k) => [BESIDE.has(k) ? dx : inwards(dx), dy] as const);
    const free = tries.find(([dx, dy]) => {
      const box = nameBox(w.text, w.size, w.x + dx, w.y + dy);
      if (box.x0 < -EDGE || box.y0 < 0 || box.x1 > mapSize + EDGE || box.y1 > mapSize) return false;
      return !taken.some((t) => meet(t, box));
    });
    if (!free && !w.must) continue;
    // no room at all, but it has to be named: above, or below at the top edge
    const [dx, dy] = free ?? tries[w.y < w.size * 2 ? 1 : 0];
    taken.push(nameBox(w.text, w.size, w.x + dx, w.y + dy));
    placed.push({ i: w.i, text: w.text, size: w.size, must: w.must === true, dx, dy });
  }
  return placed;
}
