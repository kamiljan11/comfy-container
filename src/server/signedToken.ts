// A signed link for double opt-in (ADR 0011, ADR 0013). The link carries the data itself plus an
// HMAC-SHA256 signature, so nothing is stored before the person clicks. `purpose` is part of the key,
// so a link issued by one form is never accepted by another. Web Crypto only: runs the same on Node,
// Vercel and edge runtimes.

export type Signed = { t: number };
export type VerifyError = "invalid" | "expired";
export type Verified<P> = { ok: true; payload: P } | { ok: false; error: VerifyError };

/** A link is valid for 7 days. */
export const SIGNED_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const TOKEN_RX = /^[A-Za-z0-9_-]{8,2000}\.[A-Za-z0-9_-]{20,100}$/;

function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): Uint8Array<ArrayBuffer> {
  const pad = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(pad);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacKey(purpose: string, secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(`${purpose}:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function signPayload<P extends Signed>(
  purpose: string,
  p: P,
  secret: string,
): Promise<string> {
  const body = b64url(new TextEncoder().encode(JSON.stringify(p)));
  const sig = await crypto.subtle.sign(
    "HMAC",
    await hmacKey(purpose, secret),
    new TextEncoder().encode(body),
  );
  return `${body}.${b64url(new Uint8Array(sig))}`;
}

/** Checks shape, signature (constant time, via subtle.verify), the payload guard and age. */
export async function verifyPayload<P extends Signed>(
  purpose: string,
  token: string,
  secret: string,
  now: number,
  isPayload: (v: unknown) => v is P,
): Promise<Verified<P>> {
  if (!TOKEN_RX.test(token)) return { ok: false, error: "invalid" };
  const [body, sig] = token.split(".");
  let good = false;
  try {
    // a truncated link can leave a signature that is not valid base64 (length 1 mod 4): atob throws
    good = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(purpose, secret),
      fromB64url(sig),
      new TextEncoder().encode(body),
    );
  } catch {
    return { ok: false, error: "invalid" };
  }
  if (!good) return { ok: false, error: "invalid" };
  let payload: unknown;
  try {
    payload = JSON.parse(new TextDecoder().decode(fromB64url(body)));
  } catch {
    return { ok: false, error: "invalid" }; // signed but unreadable cannot happen unless the key leaked
  }
  if (!isPayload(payload)) return { ok: false, error: "invalid" };
  if (now - payload.t > SIGNED_MAX_AGE_MS || payload.t > now + 60_000) {
    return { ok: false, error: "expired" };
  }
  return { ok: true, payload };
}
