/** The label says what the derived key is for, so the same key never serves anything else. */
const LABEL = "kamiljan.com guru: page tokens and hidden addresses, v1";

const bytes = (s: string) => new TextEncoder().encode(s);

/** What the guru signs with: GURU_SECRET, or a key derived (HKDF-SHA256) from the key of the model provider,
 *  which itself signs nothing. Empty when the server has neither. */
export async function guruSecret(env: Record<string, string | undefined>): Promise<string> {
  if (env.GURU_SECRET) return env.GURU_SECRET;
  if (!env.ANTHROPIC_API_KEY) return "";
  const from = await crypto.subtle.importKey("raw", bytes(env.ANTHROPIC_API_KEY), "HKDF", false, [
    "deriveBits",
  ]);
  const key = await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(32), info: bytes(LABEL) },
    from,
    256,
  );
  return Array.from(new Uint8Array(key), (b) => b.toString(16).padStart(2, "0")).join("");
}
