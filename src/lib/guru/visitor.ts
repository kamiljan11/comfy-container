import { useSyncExternalStore } from "react";
import type { Quota, VisitorPass } from "./types";

/**
 * What this browser keeps for the counting: its number, and how many answers it has left today. The server
 * makes the number by chance with the first question that is let in, signs it, and takes it until midnight UTC;
 * then all of it is removed here and the next number has nothing to do with it. It says nothing about the
 * reader or the questions. The quota is only shown from here (after a reload, in another tab); the server
 * counts for itself.
 */
export const VISITOR_KEY = "kj-guru-visitor";

interface Kept extends VisitorPass {
  quota?: Quota;
}

let raw: string | null = null;
let kept: Kept | null = null;
const listeners = new Set<() => void>();

function parse(text: string | null): Kept | null {
  try {
    const v: unknown = JSON.parse(text ?? "null");
    const { token, until, quota } = (v ?? {}) as Partial<Kept>;
    if (typeof token !== "string" || typeof until !== "number") return null;
    const whole = typeof quota?.left === "number" && typeof quota.again === "number";
    return { token, until, ...(whole ? { quota } : {}) };
  } catch {
    return null; // something else in it: the server gives a new number
  }
}

/** What is kept, from the storage first: another tab may have asked meanwhile. Nothing after its day. */
function read(now: number): Kept | null {
  try {
    const text = localStorage.getItem(VISITOR_KEY);
    if (text !== raw) [raw, kept] = [text, parse(text)];
  } catch {
    /* blocked storage: what this page remembers has to do */
  }
  return kept && now < kept.until ? kept : null;
}

function write(next: Kept | null): void {
  kept = next;
  raw = next && JSON.stringify(next);
  try {
    if (raw) localStorage.setItem(VISITOR_KEY, raw);
    else localStorage.removeItem(VISITOR_KEY);
  } catch (err) {
    raw = null;
    console.warn("[guru] the number of the browser holds only for this page", err);
  }
  listeners.forEach((tell) => tell());
}

/** The number that is still good, or "". What is left of an earlier day is removed. */
export function visitorToken(now = Date.now()): string {
  const good = read(now);
  if (!good && kept) write(null);
  return good?.token ?? "";
}

export const keepVisitor = (pass: VisitorPass): void => write(pass);

/** What is left of today's answers, as the server said last; null until it said anything. */
export const currentQuota = (now = Date.now()): Quota | null => read(now)?.quota ?? null;
export function setQuota(quota: Quota): void {
  const now = read(Date.now());
  if (now) write({ ...now, quota });
}
/** A stopped answer of which something could be read counts too, but its last word never arrives. */
export function countStopped(): void {
  const quota = currentQuota();
  if (quota) setQuota({ ...quota, left: Math.max(0, quota.left - 1) });
}

export const useQuota = (): Quota | null =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      window.addEventListener("storage", tell);
      return () => {
        listeners.delete(tell);
        window.removeEventListener("storage", tell);
      };
    },
    currentQuota,
    () => null,
  );
