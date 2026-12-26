import { afterEach, describe, expect, it, vi } from "vitest";
import { markRead, readPages } from "./readPages";

afterEach(() => vi.unstubAllGlobals());

const KEY = "kj-reader-read-full";

/** The storage of a browser that can be full for a while. */
function device() {
  const store = new Map<string, string>();
  const state = { full: false };
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (state.full) throw new Error("full");
      store.set(k, v);
    },
  });
  const kept = (): string[] => JSON.parse(store.get(KEY) ?? "[]");
  return { state, kept, other: (ids: string[]) => void store.set(KEY, JSON.stringify(ids)) };
}

describe("chapters read to their end", () => {
  it("one the device did not take holds for now and goes along with the next", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { state, kept } = device();
    state.full = true;
    markRead("full", ["a"]);
    expect([...readPages("full")]).toEqual(["a"]);
    expect(kept()).toEqual([]);
    state.full = false;
    markRead("full", ["b"]);
    expect(kept()).toEqual(["a", "b"]);
  });
  it("those of another tab are seen and never erased", () => {
    const { kept, other } = device();
    markRead("full", ["a"]);
    other(["a", "c"]);
    expect([...readPages("full")]).toEqual(["a", "c"]);
    markRead("full", ["b"]);
    expect(kept()).toEqual(["a", "c", "b"]);
  });
  it("gives the same set as long as nothing has changed", () => {
    const { other } = device();
    other(["a"]);
    expect(readPages("full")).toBe(readPages("full"));
  });
});
