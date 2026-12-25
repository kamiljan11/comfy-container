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
    expect(await ledger.take([one("a"), one("b", 1)])).toEqual({ full: null, totals: [1, 1] });
    const before = file.text;
    expect(await ledger.take([one("a"), one("b", 1)])).toEqual({ full: 1, totals: [] });
    expect(file.text).toBe(before);
  });

  it("holds the limit when five instances take from one file at once", async () => {
    const file = memoryFile();
    const instances = Array.from({ length: 5 }, () => fileLedger(file));
    const all = await Promise.all(
      Array.from({ length: 60 }, (_, i) => instances[i % 5].take([one("a", 20)])),
    );
    expect(all.filter(({ full }) => full === null)).toHaveLength(20);
    expect(readCounters(file.text ?? "", Date.now()).get("a")?.[0]).toBe(20);
  });

  it("goes on where it stopped after a restart", async () => {
    const file = memoryFile();
    await fileLedger(file).take([one("a", 1)]);
    expect((await fileLedger(file).take([one("a", 1)])).full).toBe(0);
  });

  it("forgets a counter when its time is over", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: 1_000_000 });
    const file = memoryFile();
    const ledger = fileLedger(file);
    await ledger.take([one("old", 1)]);
    vi.setSystemTime(1_000_000 + 61_000);
    expect((await ledger.take([one("new")])).full).toBeNull();
    expect(file.text).not.toContain("old");
  });

  it("remembers a mark", async () => {
    const file = memoryFile();
    expect(await fileLedger(file).has("told")).toBe(false);
    expect(file.writes).toBe(0);
    await fileLedger(file).mark("told", 60);
    expect(await fileLedger(file).has("told")).toBe(true);
  });

  describe("a correction", () => {
    const back = { key: "money", add: -9, ttl: 60 };
    const ten = { key: "money", add: 10, max: 100, ttl: 60 };
    const total = (file: { text: string | null }) =>
      readCounters(file.text ?? "{}", Date.now()).get("money")?.[0];

    it("goes along with the next write, once", async () => {
      const file = memoryFile();
      const ledger = fileLedger(file);
      await ledger.take([ten]);
      ledger.owe([back]);
      expect([total(file), file.writes]).toEqual([10, 1]);
      expect((await ledger.take([ten])).totals).toEqual([11]);
      expect((await ledger.take([ten])).totals).toEqual([21]);
      expect(file.writes).toBe(3);
    });

    it("waits when the store cannot be read, and when a limit refuses the question", async () => {
      const file = memoryFile();
      const ledger = fileLedger(file);
      await ledger.take([ten]);
      ledger.owe([back]);
      file.broken = "read";
      await expect(ledger.take([ten])).rejects.toThrow();
      file.broken = undefined;
      expect((await ledger.take([one("other", 0), ten])).full).toBe(0);
      expect((await ledger.take([ten])).totals).toEqual([11]);
    });

    it("is given up when nobody knows how the write ended: never given back twice", async () => {
      const file = memoryFile();
      const ledger = fileLedger(file);
      await ledger.take([ten]);
      ledger.owe([back]);
      // it arrives, but the answer gets lost on the way back
      const { replace } = file;
      file.replace = async function (...a) {
        await replace.apply(this, a);
        file.replace = replace;
        throw new Error("connection lost");
      };
      await expect(ledger.take([ten])).rejects.toThrow("lost");
      expect(total(file)).toBe(11);
      expect((await ledger.take([ten])).totals).toEqual([21]);
      // the same when the package sent it again and hears "somebody was faster"
      ledger.owe([back]);
      file.replace = async function (...a) {
        await replace.apply(this, a);
        file.replace = replace;
        return false;
      };
      await ledger.take([ten]);
      expect(total(file)).toBeGreaterThanOrEqual(31 - 9);
      // three questions of 1 and one that was counted twice at its worst price: more, never less
      expect(total(file)).toBe(32);
    });
  });

  it("does not ask again about a counter that is full", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: 1_000_000 });
    const file = memoryFile();
    const ledger = fileLedger(file);
    const money = { ...one("m", 1), ttl: 9_999, fullFor: 60 };
    await ledger.take([money]);
    for (let i = 0; i < 5; i++) expect((await ledger.take([money])).full).toBe(0);
    expect(file.reads).toBe(2);
    vi.setSystemTime(1_000_000 + 61_000);
    await ledger.take([money]);
    expect(file.reads).toBe(3);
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
    expect((await next).full).toBeNull();
  });

  it("is missing without a store", () => {
    vi.stubEnv("BLOB_STORE_ID", "");
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "");
    expect(ledgerFromEnv()).toBeNull();
    vi.stubEnv("BLOB_STORE_ID", "store_x");
    expect(ledgerFromEnv()).toBe(ledgerFromEnv());
  });
});
