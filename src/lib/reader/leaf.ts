/** A chapter cut into pages of the size of the screen (ADR 0024). Heights are pixels from the top of the chapter.
 *  Pure; what is on the page is measured in src/components/books/pages/measure.ts. */

/** Something that must stay whole: a line of text, a picture, a small table. */
export interface Unit {
  top: number;
  bottom: number;
  /** A heading, or a picture above its caption: never the last thing on a page. */
  keep?: boolean;
}

/** What one page shows: from the top of its first line to below its last one. */
export interface Leaf {
  from: number;
  to: number;
}

/** Air above the first line of every page but the first, which opens with the drawing of the chapter. */
export const AIR = 16;

/** Cuts so that nothing is divided unless it is higher than a whole page itself. */
export function paginate(all: Unit[], total: number, height: number): Leaf[] {
  const units = [...all].sort((a, b) => a.top - b.top);
  const leaves: Leaf[] = [];
  let from = 0;
  while (total - from > 1) {
    const room = leaves.length ? height - AIR : height;
    let to = from + room;
    if (to >= total) {
      leaves.push({ from, to: total });
      break;
    }
    const onPage = units.filter((u) => u.bottom > from + 1 && u.top < to);
    for (let moved = true; moved;) {
      moved = false;
      for (const u of onPage) {
        const cut = u.top < to - 1 && u.bottom > to + 1;
        if (cut && u.top > from + 1 && u.bottom - u.top <= height - AIR) {
          to = u.top;
          moved = true;
        }
      }
      // what stands last must not be a heading
      const last = onPage
        .filter((u) => u.bottom <= to + 1)
        .reduce<Unit | undefined>((a, u) => (!a || u.bottom >= a.bottom ? u : a), undefined);
      if (last?.keep && last.top > from + 1) {
        to = last.top;
        moved = true;
      }
    }
    leaves.push({ from, to });
    const next = units.find((u) => u.top >= to - 1);
    // a unit higher than a page goes on where it was cut
    const goesOn = onPage.some((u) => u.top < to - 1 && u.bottom > to + 1);
    if (!next && !goesOn) {
      // only air is left
      leaves[leaves.length - 1].to = Math.min(total, from + room);
      break;
    }
    from = goesOn || !next ? to : next.top;
  }
  return leaves.length ? leaves : [{ from: 0, to: total }];
}

/** The page a height of the chapter stands on. */
export function leafAt(leaves: Leaf[], y: number): number {
  let i = 0;
  while (i + 1 < leaves.length && leaves[i + 1].from <= y + 1) i++;
  return i;
}
