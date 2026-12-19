/**
 * The dancing Claude, after the bug hunt is won (ClaudeDancer). It jumps out of the lens like out of
 * a portal, then dances in one spot of the hero and stays there (Kamil 2026-12-19: four crabs
 * following the reader down the page were chaos and stuttered). Pure: the mode and the spot.
 */
export type DancerMode = "portal" | "home";

/** How long the jump out of the portal takes before it settles (ms). */
export const PORTAL_MS = 1400;

export function dancerMode(sinceWin: number): DancerMode {
  return sinceWin < PORTAL_MS ? "portal" : "home";
}

/**
 * Where it dances, in the hero's own coordinates (its bottom centre). On the x-ray badge, the box
 * that set the task of finding the bugs (`hint`, in hero coordinates; Kamil 2026-12-19: it dances
 * on that box): standing on its top edge, centred. Without the badge, as before: below the copy on
 * a phone, under the left column on a wider screen, clear of the hero's bottom edge.
 */
export function danceSpot(
  hero: { width: number; height: number },
  phone: boolean,
  hint: { left: number; top: number; width: number } | null = null,
) {
  if (hint && hint.width > 0) return { x: hint.left + hint.width / 2, y: Math.max(0, hint.top) };
  return { x: hero.width * (phone ? 0.5 : 0.25), y: Math.max(0, hero.height - 24) };
}

/** One piece of confetti from the crab's party poppers (Fanfare). */
export type ConfettiPiece = {
  /** which claw fires it: -1 the left, 1 the right */
  side: -1 | 1;
  /** where it ends up, from the claw (px; y up is negative) */
  x: number;
  y: number;
  /** how far it spins (deg) */
  turn: number;
  /** when it leaves the popper (ms after the crab pops out) */
  delay: number;
  /** colour index into the page's palette (0..FANFARE_TONES-1) */
  tone: number;
};

export const FANFARE_TONES = 4;

/** How long one piece flies (ms); ClaudeDancer hands it to kurs.css as --flight. */
export const FANFARE_FLIGHT_MS = 1000;

/**
 * As it jumps out of the portal the crab fires two party poppers, one from each claw (Kamil
 * 2026-12-19: "niech ten krab też strzela na początku fanfarami"). Each claw shoots a cone up and
 * out; the pieces spread evenly (golden-angle steps, no randomness: the same burst every time and
 * in every test). Pure: the burst's geometry only.
 */
export function fanfare(count: number): ConfettiPiece[] {
  const out: ConfettiPiece[] = [];
  for (let i = 0; i < count; i++) {
    const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
    const t = (i * 0.618034) % 1; // spread over the cone, evenly but not in rows
    const angle = ((20 + 55 * t) * Math.PI) / 180; // 20°..75° up from the horizontal
    const reach = 70 + 60 * ((i * 0.381966) % 1);
    out.push({
      side,
      x: Math.round(side * Math.cos(angle) * reach),
      y: Math.round(-Math.sin(angle) * reach),
      turn: Math.round(side * (180 + 360 * t)),
      delay: Math.round(180 + 120 * ((i * 0.7548777) % 1)),
      tone: i % FANFARE_TONES,
    });
  }
  return out;
}
