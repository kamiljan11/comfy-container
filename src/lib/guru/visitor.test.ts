// The number of the browser: kept until midnight UTC, thrown away after it, and never needed to go on.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  countStopped,
  currentQuota,
  keepVisitor,
  setQuota,
  visitorToken,
  VISITOR_KEY,
} from "./visitor";

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("the number of the browser", () => {
  it("is kept for its day and removed after it", () => {
    expect(visitorToken(10)).toBe("");
    keepVisitor({ token: "a.b", until: 100 });
    expect(visitorToken(99)).toBe("a.b");
    expect(visitorToken(100)).toBe("");
    expect(store.has(VISITOR_KEY)).toBe(false);
  });

  it.each(["null", "7", "{}", '{"token":5,"until":9e15}', "<html>"])("reads %s as none", (raw) => {
    store.set(VISITOR_KEY, raw);
    expect(visitorToken(1)).toBe("");
  });

  it("does without a store that is closed", () => {
    vi.stubGlobal("localStorage", undefined);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    keepVisitor({ token: "a.b", until: 100 });
    // for the open page at least
    expect(visitorToken(1)).toBe("a.b");
    expect(visitorToken(100)).toBe("");
  });

  it("carries what is left of the day into another tab and over a reload", () => {
    const until = Date.now() + 60_000;
    const quota = { left: 3, again: until, by: "reader" as const };
    setQuota(quota); // without a number there is nothing to count
    expect(currentQuota()).toBeNull();
    keepVisitor({ token: "a.b", until });
    setQuota(quota);
    expect(JSON.parse(store.get(VISITOR_KEY) ?? "")).toEqual({ token: "a.b", until, quota });
    // another tab has asked
    store.set(VISITOR_KEY, JSON.stringify({ token: "a.b", until, quota: { ...quota, left: 1 } }));
    expect(currentQuota()?.left).toBe(1);
    expect(currentQuota()).toBe(currentQuota()); // React asks in every render
    countStopped();
    countStopped();
    expect(currentQuota()?.left).toBe(0);
    expect(currentQuota(until)).toBeNull();
  });
});
