/**
 * For the site run on this computer against scripts/guru/local.mjs: what the package of Vercel Blob wants
 * to read at <store>.private.blob.vercel-storage.com is read from the stand-in instead. The writes need
 * no such help, their address is VERCEL_BLOB_API_URL.
 *
 *   GURU_LOCAL=http://127.0.0.1:4311 node --import ./scripts/guru/blob-here.mjs .output/server/index.mjs
 */
const local = process.env.GURU_LOCAL;
if (!local || new URL(local).hostname !== "127.0.0.1")
  throw new Error("GURU_LOCAL: only this computer");

// Node's own fetch and the package's share one dispatcher under this name; the first use makes it
const NAME = Symbol.for("undici.globalDispatcher.1");
await fetch("data:,");
const dispatcher = globalThis[NAME];
const real = dispatcher.dispatch.bind(dispatcher);
dispatcher.dispatch = (options, handler) =>
  /\.blob\.vercel-storage\.com$/.test(new URL(options.origin).hostname)
    ? real({ ...options, origin: local, path: `/stored${options.path}` }, handler)
    : real(options, handler);
