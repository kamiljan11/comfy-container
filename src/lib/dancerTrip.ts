/**
 * Where the dancing Claudes are, after the bug hunt is won (ClaudeDancers). They jump out of the lens
 * like out of a portal, then go along with the reader: down the page with them, a party with the
 * robot at the signup button at the end, and running back up ahead of the robot when it eats its way
 * up, home to the top of the page. Pure: the mode from what the page is doing.
 */
export type DancerMode = "portal" | "follow" | "party" | "flee" | "home";

/** How long the jump out of the portal takes before they go along (ms). */
export const PORTAL_MS = 1400;

export interface DancerScene {
  /** ms since the bug hunt was won */
  sinceWin: number;
  /** the thread is running back up (the robot eats) */
  rewinding: boolean;
  /** the signup button at the end is lit (the robot dances there) */
  endLit: boolean;
  /** the top of the page (the hero) still fills much of the screen */
  heroInView: boolean;
}

export function dancerMode(s: DancerScene): DancerMode {
  if (s.sinceWin < PORTAL_MS) return "portal";
  if (s.heroInView) return "home";
  if (s.rewinding) return "flee";
  if (s.endLit) return "party";
  return "follow";
}
