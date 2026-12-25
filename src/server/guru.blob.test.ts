// What the package of Vercel is asked for: past the cache, and never a write without the version it replaces.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BlobError, BlobPreconditionFailedError } from "@vercel/blob";

const get = vi.fn();
const put = vi.fn();
vi.mock("@vercel/blob", async (original) => ({
  ...(await original<typeof import("@vercel/blob")>()),
  get: (...a: unknown[]) => get(...a),
  put: (...a: unknown[]) => put(...a),
}));
const { blobFile, COUNTERS_PATH, hasBlobStore } = await import("./guru.blob");

const signal = new AbortController().signal;
const found = (etag: string, text = "{}") => ({
  statusCode: 200,
  stream: new Response(text).body,
  blob: { etag },
});

beforeEach(() => {
  get.mockReset();
  put.mockReset();
});
afterEach(() => vi.unstubAllEnvs());

describe("the file of the counters", () => {
  it("is read past the cache, with its version", async () => {
    get.mockResolvedValueOnce(found('W/"v1"', '{"a":[1,2]}'));
    expect(await blobFile.read(signal)).toEqual({ text: '{"a":[1,2]}', version: '"v1"' });
    expect(get.mock.calls[0]).toMatchObject([
      COUNTERS_PATH,
      { access: "private", useCache: false, abortSignal: signal },
    ]);
    get.mockResolvedValueOnce(null);
    expect(await blobFile.read(signal)).toBeNull();
  });

  it("is an error without a version, because the package would then write over anything", async () => {
    get.mockResolvedValueOnce(found(""));
    await expect(blobFile.read(signal)).rejects.toThrow("version");
  });

  it("is replaced only in the version that was read", async () => {
    put.mockResolvedValueOnce({});
    expect(await blobFile.replace("{}", '"v1"', signal)).toBe(true);
    expect(put.mock.calls[0]).toMatchObject([
      COUNTERS_PATH,
      "{}",
      { access: "private", ifMatch: '"v1"', allowOverwrite: true },
    ]);
    put.mockRejectedValueOnce(new BlobPreconditionFailedError());
    expect(await blobFile.replace("{}", '"v1"', signal)).toBe(false);
    put.mockRejectedValueOnce(new BlobError("down"));
    await expect(blobFile.replace("{}", '"v1"', signal)).rejects.toThrow("down");
  });

  it("is made only when there is none", async () => {
    put.mockRejectedValue(new BlobError("This blob already exists"));
    get.mockResolvedValueOnce(found('"v1"'));
    expect(await blobFile.replace("{}", null, signal)).toBe(false);
    expect(put.mock.calls[0][2]).toMatchObject({ allowOverwrite: false });
    expect(put.mock.calls[0][2]).not.toHaveProperty("ifMatch");
    get.mockResolvedValueOnce(null);
    await expect(blobFile.replace("{}", null, signal)).rejects.toThrow("already exists");
  });

  it("needs a store connected to the project", () => {
    vi.stubEnv("BLOB_STORE_ID", "");
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "");
    expect(hasBlobStore()).toBe(false);
    vi.stubEnv("BLOB_STORE_ID", "store_x");
    expect(hasBlobStore()).toBe(true);
  });
});
