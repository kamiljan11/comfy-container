/**
 * The file of the counters in a private Vercel Blob store, the only place that knows the product. A read
 * goes past the cache; a write names the version it replaces and Vercel refuses it when there is a newer
 * one (https://vercel.com/docs/vercel-blob#conditional-writes, read on 2026-12-25). The store is
 * connected to the project in the Vercel panel, which sets BLOB_STORE_ID; the package gets a short-lived
 * key from Vercel by itself.
 */
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import type { CounterFile } from "./guru.ledger";

export const COUNTERS_PATH = "guru/counters.json";

export const hasBlobStore = (): boolean =>
  !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

async function read(signal: AbortSignal) {
  const found = await get(COUNTERS_PATH, {
    access: "private",
    useCache: false,
    abortSignal: signal,
    // packed on the way, the file would come with a weaker version mark
    headers: { "accept-encoding": "identity" },
  });
  if (!found) return null;
  const version = found.blob.etag.replace(/^W\//, "");
  // the package leaves an empty version out, and then it would write over anything
  if (found.statusCode !== 200 || !version) throw new Error("the counters came without a version");
  return { text: await new Response(found.stream).text(), version };
}

export const blobFile: CounterFile = {
  read,
  async replace(text, version, signal) {
    try {
      await put(COUNTERS_PATH, text, {
        access: "private",
        contentType: "application/json",
        abortSignal: signal,
        ...(version === null
          ? { allowOverwrite: false }
          : { allowOverwrite: true, ifMatch: version }),
      });
      return true;
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) return false;
      // "there is a file already" has no error of its own: look whether somebody made it just now
      if (version === null && (await read(signal))) return false;
      throw error;
    }
  },
};
