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
 * Where it dances, in the hero's own coordinates (its bottom centre): below the copy on a phone,
 * under the left column on a wider screen (the right one ends in the stairs drawing, which it
 * would stand on), clear of the hero's bottom edge.
 */
export function danceSpot(hero: { width: number; height: number }, phone: boolean) {
  return { x: hero.width * (phone ? 0.5 : 0.25), y: Math.max(0, hero.height - 24) };
}
