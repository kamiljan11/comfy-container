// Signed confirmation link for the /kurs waitlist (double opt-in). The link carries the signup itself
// (email, name, categories, issue time) plus an HMAC-SHA256 signature, so nothing is stored before the
// person clicks. Web Crypto only: runs the same on Node, Vercel and edge runtimes.

export type ConfirmPayload = { e: string; n: string; g: string; l: string; t: number };
export type VerifyResult =
  { ok: true; payload: ConfirmPayload } | { ok: false; error: "invalid" | "expired" };

/** A link is valid for 7 days. */
export const TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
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

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(`kurs-waitlist-confirm:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function signToken(p: ConfirmPayload, secret: string): Promise<string> {
  const body = b64url(new TextEncoder().encode(JSON.stringify(p)));
  const sig = await crypto.subtle.sign(
    "HMAC",
    await hmacKey(secret),
    new TextEncoder().encode(body),
  );
  return `${body}.${b64url(new Uint8Array(sig))}`;
}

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

/** Checks shape, signature (constant time, via subtle.verify) and age. */
export async function verifyToken(
  token: string,
  secret: string,
  now: number,
): Promise<VerifyResult> {
  if (!TOKEN_RX.test(token)) return { ok: false, error: "invalid" };
  const [body, sig] = token.split(".");
  let good = false;
  try {
    // a truncated link can leave a signature that is not valid base64 (length 1 mod 4): atob throws
    good = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(secret),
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
  if (now - payload.t > TOKEN_MAX_AGE_MS || payload.t > now + 60_000) {
    return { ok: false, error: "expired" };
  }
  return { ok: true, payload };
}
