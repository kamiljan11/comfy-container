import type { VisitorPass } from "./types";

/**
 * The number of this browser, by which the server counts five answers a day for one person, also when many
 * people share an address. The server makes it by chance with the first question that is let in, signs it, and
 * takes it until midnight UTC; then it is removed here and the next one has nothing to do with it. It says
 * nothing about the reader or the questions.
 */
export const VISITOR_KEY = "kj-guru-visitor";

let kept: VisitorPass | null = null;

function read(): VisitorPass | null {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(VISITOR_KEY) ?? "null");
    const { token, until } = (v ?? {}) as Partial<VisitorPass>;
    return typeof token === "string" && typeof until === "number" ? { token, until } : null;
  } catch {
    return null; // blocked storage or something else in it: the server gives a new one
  }
}

/** The number that is still good, or "". Another tab may have got one meanwhile, so the storage goes first. */
export function visitorToken(now = Date.now()): string {
  const found = read() ?? kept;
  if (!found) return "";
  if (now < found.until) return found.token;
  kept = null;
  try {
    localStorage.removeItem(VISITOR_KEY);
  } catch {
    /* blocked storage holds nothing to remove */
  }
  return "";
}

export function keepVisitor(pass: VisitorPass): void {
  kept = pass;
  try {
    localStorage.setItem(VISITOR_KEY, JSON.stringify(pass));
  } catch (err) {
    console.warn("[guru] the number of the browser holds only for this page", err);
  }
}
