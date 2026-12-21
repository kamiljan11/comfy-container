// Signed confirmation link for the /kurs waitlist (double opt-in). The link carries the signup itself
// (email, name, categories, issue time) plus an HMAC-SHA256 signature, so nothing is stored before the
// person clicks. The signing itself lives in signedToken.ts (shared with /slowniczek, ADR 0013); the
// purpose string below is the original key prefix, so links already sent stay valid.

import { SIGNED_MAX_AGE_MS, signPayload, verifyPayload, type VerifyError } from "./signedToken";

export type ConfirmPayload = { e: string; n: string; g: string; l: string; t: number };
export type VerifyResult =
  { ok: true; payload: ConfirmPayload } | { ok: false; error: VerifyError };

/** A link is valid for 7 days. */
export const TOKEN_MAX_AGE_MS = SIGNED_MAX_AGE_MS;
const PURPOSE = "kurs-waitlist-confirm";

function isPayload(v: unknown): v is ConfirmPayload {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.e === "string" &&
    typeof o.n === "string" &&
    typeof o.g === "string" &&
    typeof o.l === "string" &&
    typeof o.t === "number"
  );
}

export function signToken(p: ConfirmPayload, secret: string): Promise<string> {
  return signPayload(PURPOSE, p, secret);
}

/** Checks shape, signature (constant time, via subtle.verify) and age. */
export function verifyToken(token: string, secret: string, now: number): Promise<VerifyResult> {
  return verifyPayload(PURPOSE, token, secret, now, isPayload);
}
