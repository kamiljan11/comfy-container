/**
 * The little sum a browser works out before its first question: a number whose hash together with the
 * page token starts with enough zero bits. Cheap for one reader, a bill for somebody with a script.
 */
async function zeroBits(text: string): Promise<number> {
  const hash = new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)),
  );
  let bits = 0;
  for (const byte of hash) {
    if (byte) return bits + Math.clz32(byte) - 24;
    bits += 8;
  }
  return bits;
}

export const isWorkDone = async (token: string, n: number, bits: number): Promise<boolean> =>
  Number.isSafeInteger(n) && n >= 0 && (await zeroBits(`${token}.${n}`)) >= bits;

const BATCH = 128;

export async function doWork(token: string, bits: number): Promise<number> {
  for (let from = 0; ; from += BATCH) {
    const found = await Promise.all(
      Array.from({ length: BATCH }, (_, i) => zeroBits(`${token}.${from + i}`)),
    );
    const at = found.findIndex((b) => b >= bits);
    if (at >= 0) return from + at;
  }
}
