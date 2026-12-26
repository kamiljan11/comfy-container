/** How the text of the books is read: in pages of the size of the screen, or scrolled (ADR 0024). Kept on the
 *  device beside the look. */
export const TURNS = ["pages", "scroll"] as const;
export type Turn = (typeof TURNS)[number];

export const TURN_KEY = "kj-reader-turn";

export function loadTurn(): Turn {
  try {
    return localStorage.getItem(TURN_KEY) === "scroll" ? "scroll" : "pages";
  } catch {
    return "pages"; // blocked storage: the choice holds for this visit
  }
}

export function saveTurn(turn: Turn): void {
  try {
    localStorage.setItem(TURN_KEY, turn);
  } catch (err) {
    console.warn("[reader] could not save on this device", err);
  }
}
