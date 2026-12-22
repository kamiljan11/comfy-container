const SIGNED_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1e3;
const TOKEN_RX = /^[A-Za-z0-9_-]{8,2000}\.[A-Za-z0-9_-]{20,100}$/;
function b64url(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64url(s) {
  const pad = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(pad);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function hmacKey(purpose, secret) {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(`${purpose}:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}
async function signPayload(purpose, p, secret) {
  const body = b64url(new TextEncoder().encode(JSON.stringify(p)));
  const sig = await crypto.subtle.sign(
    "HMAC",
    await hmacKey(purpose, secret),
    new TextEncoder().encode(body)
  );
  return `${body}.${b64url(new Uint8Array(sig))}`;
}
async function verifyPayload(purpose, token, secret, now, isPayload) {
  if (!TOKEN_RX.test(token)) return { ok: false, error: "invalid" };
  const [body, sig] = token.split(".");
  let good = false;
  try {
    good = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(purpose, secret),
      fromB64url(sig),
      new TextEncoder().encode(body)
    );
  } catch {
    return { ok: false, error: "invalid" };
  }
  if (!good) return { ok: false, error: "invalid" };
  let payload;
  try {
    payload = JSON.parse(new TextDecoder().decode(fromB64url(body)));
  } catch {
    return { ok: false, error: "invalid" };
  }
  if (!isPayload(payload)) return { ok: false, error: "invalid" };
  if (now - payload.t > SIGNED_MAX_AGE_MS || payload.t > now + 6e4) {
    return { ok: false, error: "expired" };
  }
  return { ok: true, payload };
}
export {
  signPayload as s,
  verifyPayload as v
};
