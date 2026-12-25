// The counters: nobody passes a limit, whoever else is counting, and whatever is wrong is an error.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fileLedger, ledgerFromEnv, readCounters, type CounterFile } from "./guru.ledger";
import { memoryFile } from "./__fixtures__/memoryFile";

const one = (key: string, max = 10) => ({ key, add: 1, max, ttl: 60 });

beforeEach(() => {
  for (const how of ["warn", "error"] as const) vi.spyOn(console, how).mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("the ledger", () => {
  it("adds to all counters or to none, and tells which one is full", async () => {
    const file = memoryFile();
    const ledger = fileLedger(file);
    expect(await ledger.take([one("a"), one("b", 1)])).toBeNull();
    const before = file.text;
    expect(await ledger.take([one("a"), one("b", 1)])).toBe(1);
    expect(file.text).toBe(before);
    expect(await ledger.add([one("a"), { key: "c", add: -3, ttl: 60 }])).toEqual([2, 0]);
  });

  it("holds the limit when five instances take from one file at once", async () => {
    const file = memoryFile();
    const instances = Array.from({ length: 5 }, () => fileLedger(file));
    const all = await Promise.all(
      Array.from({ length: 60 }, (_, i) => instances[i % 5].take([one("a", 20)])),
    );
    expect(all.filter((full) => full === null)).toHaveLength(20);
    expect(readCounters(file.text ?? "", Date.now()).get("a")?.[0]).toBe(20);
  });

  it("goes on where it stopped after a restart", async () => {
    const file = memoryFile();
    await fileLedger(file).take([one("a", 1)]);
    expect(await fileLedger(file).take([one("a", 1)])).toBe(0);
  });

  it("forgets a counter when its time is over", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: 1_000_000 });
    const file = memoryFile();
    const ledger = fileLedger(file);
    await ledger.take([one("old", 1)]);
    vi.setSystemTime(1_000_000 + 61_000);
    expect(await ledger.take([one("new")])).toBeNull();
    expect(file.text).not.toContain("old");
  });

  it("lets only the first caller through", async () => {
    const ledger = fileLedger(memoryFile());
    expect(await Promise.all([ledger.first("told", 60), ledger.first("told", 60)])).toEqual([
      true,
      false,
    ]);
  });

  it.each(["", "null", "[]", "7", '{"a":5}', '{"a":[null,9]}', '{"a":["1",9e15]}', "<html>"])(
    "does not take %j for empty counters",
    async (text) => {
      const file = memoryFile();
      file.text = text;
      await expect(fileLedger(file).take([one("a")])).rejects.toThrow();
      expect(file.writes).toBe(0);
    },
  );

  it("gives up in time when the store hangs, and the next caller gets a turn", async () => {
    vi.useFakeTimers();
    let hangs = true;
    const real = memoryFile();
    const file: CounterFile = {
      read: (signal) => (hangs ? new Promise(() => {}) : real.read(signal)),
      replace: (...a) => real.replace(...a),
    };
    const ledger = fileLedger(file);
    const lost = expect(ledger.take([one("a")])).rejects.toThrow("too long");
    await vi.advanceTimersByTimeAsync(6_000);
    await lost;
    hangs = false;
    const next = ledger.take([one("a")]);
    await vi.advanceTimersByTimeAsync(100);
    expect(await next).toBeNull();
  });

  it("is missing without a store", () => {
    vi.stubEnv("BLOB_STORE_ID", "");
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "");
    expect(ledgerFromEnv()).toBeNull();
    vi.stubEnv("BLOB_STORE_ID", "store_x");
    expect(ledgerFromEnv()).toBe(ledgerFromEnv());
  });
});
