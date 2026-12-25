import { describe, expect, it } from "vitest";
import { GURU } from "../lib/guru/settings";
import { doWork } from "../lib/guru/work";
import { addressParts, checkPage, fromOurPage, isDearDay, pageToken, reserve } from "./guru.guard";
import { fileLedger, readCounters } from "./guru.ledger";
import { costOf, dollars, hasPrice, LONG_PROMPT, millionths, worstCost } from "./guru.price";
import { memoryFile } from "./__fixtures__/memoryFile";

const SECRET = "test-secret";
const NOW = Date.UTC(2026, 11, 24, 10, 0, 30);

/** The real ledger over a file in memory. */
function memoryLedger() {
  const file = memoryFile();
  const total = (key: string) => readCounters(file.text ?? "{}", 0).get(key)?.[0] ?? 0;
  return {
    ledger: fileLedger(file),
    file,
    total,
    money: (day = "2026-12-24") => total(`guru:money:${day}`),
  };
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
    const { ledger, total } = memoryLedger();
    const dear = millionths(GURU.money.day) / 10;
    for (let day = 0; day < 12; day++)
      for (let i = 0; i < 11; i++)
        await reserve(ledger, who(`10.${day}.${i}.1`), dear, Date.UTC(2026, 10, 1 + day, 1, i));
    const month = total("guru:money:2026-11");
    expect(month).toBe(millionths(GURU.money.month));
    expect(total("guru:money:2026-11-11")).toBe(0);
  });

  it("puts the real price in place of the worst one", async () => {
    const { ledger, money } = memoryLedger();
    const held = await reserve(ledger, who("203.0.113.7"), WORST, NOW);
    expect(await held.settle(1_100)).toBe(1_100);
    expect(money()).toBe(1_100);
  });

  it("does not know the address of anybody", async () => {
    const { ledger, file } = memoryLedger();
    await reserve(ledger, who("203.0.113.7", "page"), WORST, NOW);
    expect(file.text).not.toContain("203.0.113");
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
