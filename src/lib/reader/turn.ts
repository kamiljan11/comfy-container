/** How the text of the books is read: scrolled as one endless text, or in pages of the size of the screen
 *  (ADR 0026). Kept on the device beside the look. */
export const TURNS = ["scroll", "pages"] as const;
export type Turn = (typeof TURNS)[number];

export const TURN_KEY = "kj-reader-turn";

/** Scrolling, unless somebody has chosen the pages (Kamil, 27.12.2026). */
export function loadTurn(): Turn {
  try {
    return localStorage.getItem(TURN_KEY) === "pages" ? "pages" : "scroll";
  } catch {
    return "scroll"; // blocked storage: the choice holds for this visit
  }
}

export function saveTurn(turn: Turn): void {
  try {
    localStorage.setItem(TURN_KEY, turn);
  } catch (err) {
    console.warn("[reader] could not save on this device", err);
  }
}
