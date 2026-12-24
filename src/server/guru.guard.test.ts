import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GURU } from "../lib/guru/settings";
import { doWork } from "../lib/guru/work";
import { addressParts, checkPage, fromOurPage, isDearDay, pageToken, reserve } from "./guru.guard";
import { ledgerFromEnv, type Entry, type Ledger, type Limited } from "./guru.ledger";
import { costOf, dollars, hasPrice, LONG_PROMPT, millionths, worstCost } from "./guru.price";

const SECRET = "test-secret";
const NOW = Date.UTC(2026, 11, 24, 10, 0, 30);

/** A ledger in memory that adds like the real one: one after another, however many ask at once. */
function memoryLedger() {
  const totals = new Map<string, number>();
  const ledger: Ledger = {
    take: async (entries: Limited[]) => {
      const full = entries.findIndex(({ key, add, max }) => (totals.get(key) ?? 0) + add > max);
      if (full >= 0) return full;
      for (const { key, add } of entries) totals.set(key, (totals.get(key) ?? 0) + add);
      return null;
    },
    add: async (entries: Entry[]) =>
      entries.map(({ key, add }) => {
        const total = (totals.get(key) ?? 0) + add;
        totals.set(key, total);
        return total;
      }),
    first: async (key) => {
      if (totals.has(key)) return false;
      totals.set(key, 1);
      return true;
    },
  };
  const money = (day = "2026-12-24") => totals.get(`guru:money:${day}`) ?? 0;
  return { ledger, totals, money };
}

describe("where a call comes from", () => {
  it("lets our own page in and nobody else", () => {
    const ours = { origin: "https://kamiljan.com", host: "kamiljan.com", site: "same-origin" };
    expect(fromOurPage(ours)).toBe(true);
    expect(fromOurPage({ ...ours, origin: "https://evil.example" })).toBe(false);
    expect(fromOurPage({ ...ours, origin: "null" })).toBe(false);
    expect(fromOurPage({ ...ours, origin: undefined })).toBe(false);
    expect(fromOurPage({ ...ours, site: "cross-site" })).toBe(false);
  });

  it.each([
    ["203.0.113.7", "203.0.113.7", "203.0.113"],
    ["::ffff:203.0.113.7", "203.0.113.7", "203.0.113"],
    ["2001:db8:1:2:aaaa::1", "2001:db8:1:2", "2001:db8:1"],
    ["2001:0db8:0001:0002:0:0:0:1", "2001:db8:1:2", "2001:db8:1"],
    ["2001:db8::1", "2001:db8:0:0", "2001:db8:0"],
    ["unknown", "unknown", "unknown"],
  ])("cuts %s into a visitor and a network", (ip, visitor, network) =>
    expect(addressParts(ip)).toEqual({ visitor, network }),
  );
});

describe("the token of the page", () => {
  const good = async (ip = "203.0.113.7") => {
    const token = await pageToken(ip, SECRET, NOW);
    return { token, work: await doWork(token, GURU.page.workBits) };
  };
  const later = NOW + 5000;

  it("is good for its own network, for two hours, with the sum worked out", async () => {
    const sent = await good();
    expect(await checkPage(sent, "203.0.113.7", SECRET, later)).toMatch(/^[0-9a-f-]{36}$/);
    expect(await checkPage(sent, "203.0.113.99", SECRET, later)).not.toBeNull();
    expect(await checkPage(sent, "198.51.100.7", SECRET, later)).toBeNull();
    expect(await checkPage(sent, "203.0.113.7", "other", later)).toBeNull();
    expect(await checkPage(sent, "203.0.113.7", SECRET, NOW + 200)).toBeNull();
    expect(await checkPage(sent, "203.0.113.7", SECRET, NOW + 121 * 60_000)).toBeNull();
    expect(
      await checkPage({ ...sent, work: sent.work + 1 }, "203.0.113.7", SECRET, later),
    ).toBeNull();
    expect(await checkPage({ token: "", work: 0 }, "203.0.113.7", SECRET, later)).toBeNull();
  });

  it("carries no address", async () => {
    const { token } = await good();
    expect(atob(token.split(".")[0].replace(/-/g, "+").replace(/_/g, "/"))).not.toContain("203");
  });
});

describe("limits", () => {
  const who = (ip: string, page = ip) => ({ ip, page, secret: SECRET });
  const WORST = 20_000; // two cents

  it("stops a visitor in a minute and in a day, and that costs the others nothing", async () => {
    const { ledger, money } = memoryLedger();
    const stops = [];
    for (let i = 0; i < 10; i++)
      stops.push((await reserve(ledger, who("203.0.113.7", `p${i}`), WORST, NOW)).stop);
    expect(stops.filter((s) => !s)).toHaveLength(GURU.visitor.minute);
    expect(money()).toBe(GURU.visitor.minute * WORST);

    let answered = 0;
    for (let m = 1; m < 60; m++) {
      const held = await reserve(ledger, who("198.51.100.1", `q${m}`), 1, NOW + m * 60_000);
      if (!held.stop) answered++;
    }
    expect(answered).toBe(GURU.visitor.day);
  });

  it("stops a network whose addresses keep changing", async () => {
    const { ledger } = memoryLedger();
    let answered = 0;
    for (let i = 0; i < 250; i++) {
      const held = await reserve(ledger, who(`203.0.113.${i}`), 1, NOW + i * 60_000);
      if (!held.stop) answered++;
    }
    expect(answered).toBe(GURU.network.day);
  });

  it("ends a talk that goes on for ever with one token", async () => {
    const { ledger } = memoryLedger();
    const stops = [];
    for (let i = 0; i < 25; i++)
      stops.push((await reserve(ledger, who("203.0.113.7", "same"), 1, NOW + i * 60_000)).stop);
    expect(stops.filter((s) => !s)).toHaveLength(GURU.talk.maxQuestions);
    expect(stops.at(-1)).toBe("talk");
  });

  it("does not go over the money of the day with 500 questions at once", async () => {
    const { ledger, money } = memoryLedger();
    const all = await Promise.all(
      Array.from({ length: 500 }, (_, i) =>
        reserve(ledger, who(`10.${i >> 8}.${i & 255}.1`), WORST, NOW),
      ),
    );
    expect(money()).toBeLessThanOrEqual(millionths(GURU.money.day));
    expect(all.filter((r) => !r.stop).length * WORST).toBe(money());
    expect(all.some((r) => r.stop === "day")).toBe(true);
  });

  it("keeps the ceiling of the month over many days", async () => {
    const { ledger, totals } = memoryLedger();
    for (let day = 0; day < 30; day++)
      for (let i = 0; i < 60; i++)
        await reserve(ledger, who(`10.${day}.${i}.1`), WORST, Date.UTC(2026, 10, 1 + day, 1, i));
    const month = totals.get("guru:money:2026-11") ?? 0;
    expect(month).toBeLessThanOrEqual(millionths(GURU.money.month));
    expect(month).toBeGreaterThan(millionths(GURU.money.month) - WORST * 2);
  });

  it("puts the real price in place of the worst one", async () => {
    const { ledger, money } = memoryLedger();
    const held = await reserve(ledger, who("203.0.113.7"), WORST, NOW);
    expect(await held.settle(1_100)).toBe(1_100);
    expect(money()).toBe(1_100);
  });

  it("does not know the address of anybody", async () => {
    const { ledger, totals } = memoryLedger();
    await reserve(ledger, who("203.0.113.7", "page"), WORST, NOW);
    expect([...totals.keys()].join()).not.toContain("203.0.113");
  });

  it("tells Kamil once on a dear day", async () => {
    const { ledger } = memoryLedger();
    const dear = millionths(GURU.money.tellKamilAt);
    expect(await isDearDay(ledger, dear - 1, NOW)).toBe(false);
    expect(await isDearDay(ledger, dear, NOW)).toBe(true);
    expect(await isDearDay(ledger, dear * 1.5, NOW)).toBe(false);
  });
});

describe("prices", () => {
  it("adds up as on the price list", () => {
    const usage = { input: 85_000, cacheRead: 0, cacheWrite: 84_600, output: 400 };
    expect(dollars(costOf("claude-haiku-5-5", usage))).toBeCloseTo(0.010815, 6);
    const hit = { ...usage, cacheRead: 84_600, cacheWrite: 0 };
    expect(dollars(costOf("claude-haiku-5-5", hit))).toBeCloseTo(0.001086, 6);
  });
  it("knows that a long prompt costs five times as much", () => {
    const at = (n: number) => worstCost("claude-haiku-5-5", n, 0) / n;
    expect(at(LONG_PROMPT + 1) / at(LONG_PROMPT)).toBeCloseTo(5, 3);
  });
  it("does not guess the price of another model", () => {
    expect(hasPrice("claude-haiku-9-9")).toBe(false);
    expect(() => worstCost("claude-haiku-9-9", 1, 1)).toThrow();
  });
});

describe("the ledger in the store", () => {
  const store = vi.fn<typeof fetch>();
  beforeEach(() => {
    vi.stubGlobal("fetch", store);
    vi.stubEnv("KV_REST_API_URL", "https://kv.example/");
    vi.stubEnv("KV_REST_API_TOKEN", "t");
    store.mockReset();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("adds in one request and reads the totals", async () => {
    store.mockResolvedValueOnce(Response.json([{ result: 5 }, { result: 1 }]));
    expect(await ledgerFromEnv()?.add([{ key: "a", add: 2, ttl: 60 }])).toEqual([5]);
    const [url, init] = store.mock.calls[0];
    expect(url).toBe("https://kv.example/pipeline");
    expect(JSON.parse(String(init?.body))).toEqual([
      ["INCRBY", "a", 2],
      ["EXPIRE", "a", 60],
    ]);
  });

  it("takes in one step, and tells which counter is full", async () => {
    const entry = { key: "a", add: 2, max: 5.7, ttl: 60 };
    store.mockResolvedValueOnce(Response.json([{ result: 0 }]));
    expect(await ledgerFromEnv()?.take([entry, { ...entry, key: "b" }])).toBeNull();
    const [command] = JSON.parse(String(store.mock.calls[0][1]?.body));
    expect(command[0]).toBe("EVAL");
    expect(command.slice(2)).toEqual([2, "a", "b", 2, 5, 60, 2, 5, 60]);
    store.mockResolvedValueOnce(Response.json([{ result: 2 }]));
    expect(await ledgerFromEnv()?.take([entry, entry])).toBe(1);
    store.mockResolvedValueOnce(Response.json([{ result: null }]));
    await expect(ledgerFromEnv()?.take([entry])).rejects.toThrow();
  });

  it.each([
    ["an error", () => Response.json({ error: "WRONGPASS" }, { status: 401 })],
    ["a refused command", () => Response.json([{ error: "ERR" }, { result: 1 }])],
    ["something else", () => Response.json({ result: 1 })],
    ["no number", () => Response.json([{ result: "x" }, { result: 1 }])],
  ])("does not take %s for a zero", async (_, answer) => {
    store.mockResolvedValueOnce(answer());
    await expect(ledgerFromEnv()?.add([{ key: "a", add: 1, ttl: 1 }])).rejects.toThrow();
  });

  it("is missing without a store", () => {
    vi.stubEnv("KV_REST_API_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    expect(ledgerFromEnv()).toBeNull();
  });
});
