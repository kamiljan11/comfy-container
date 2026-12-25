import { describe, expect, it, vi } from "vitest";
import { GURU } from "../lib/guru/settings";
import { doWork } from "../lib/guru/work";
import {
  checkPage,
  fromOurPage,
  knownVisitor,
  networkOf,
  newVisitor,
  pageToken,
  reserve,
} from "./guru.guard";
import { fileLedger, readCounters, type Ledger } from "./guru.ledger";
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
    ["203.0.113.7", "203.0.113"],
    ["::ffff:203.0.113.7", "203.0.113"],
    ["2001:db8:1:2:aaaa::1", "2001:db8:1"],
    ["2001:0db8:0001:0002:0:0:0:1", "2001:db8:1"],
    ["2001:db8::1", "2001:db8:0"],
    ["unknown", "unknown"],
  ])("finds the network of %s", (ip, network) => expect(networkOf(ip)).toBe(network));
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

describe("the number of the browser", () => {
  const later = NOW + 60_000;

  it("is good until midnight UTC, and only the one we gave", async () => {
    const { token, until } = await newVisitor(SECRET, NOW);
    expect(until).toBe(Date.UTC(2026, 11, 25));
    const id = await knownVisitor(token, SECRET, later);
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(await knownVisitor(token, SECRET, until)).toBeNull();
    expect(await knownVisitor(token, "other", later)).toBeNull();
    // a page token is signed too, but it is no visitor
    const page = await pageToken("203.0.113.7", SECRET, NOW);
    for (const made of ["", "anna", `x${token}`, page])
      expect(await knownVisitor(made, SECRET, later)).toBeNull();
  });
});

describe("limits", () => {
  const who = (ip: string, page = ip, visitor = ip) => ({ ip, page, visitor, secret: SECRET });
  const WORST = 20_000; // two cents

  /** Asks and gets an answer, or gets none. */
  const asks = async (
    ledger: Ledger,
    { ip = "203.0.113.7", visitor = "anna", page = "p" },
    now: number,
    answered = true,
  ) => {
    const held = await reserve(ledger, who(ip, page, visitor), 1, now);
    return held.stop ? held : held.settle(1, answered);
  };
  const midnight = Date.UTC(2026, 11, 25);
  const HOUR = 3_600_000;

  it("gives a reader the answers of the day, counts them down, and starts anew at midnight UTC", async () => {
    const { ledger } = memoryLedger();
    for (let left = GURU.visitor.day - 1; left >= 0; left--)
      expect(await asks(ledger, {}, NOW)).toEqual({ left, again: midnight, by: "reader" });
    expect(await asks(ledger, {}, NOW)).toEqual({
      stop: "answers",
      limit: "visitor-answers",
      again: midnight,
      quota: { left: 0, again: midnight, by: "reader" },
    });
    expect(await asks(ledger, {}, midnight + 1)).toMatchObject({ left: GURU.visitor.day - 1 });
  });

  it("gives everybody behind one address answers of their own", async () => {
    const { ledger } = memoryLedger();
    for (const visitor of ["anna", "piotr"])
      for (let left = GURU.visitor.day - 1; left >= 0; left--)
        expect(await asks(ledger, { visitor }, NOW)).toMatchObject({ left });
    for (const visitor of ["anna", "piotr"])
      expect(await asks(ledger, { visitor }, NOW)).toMatchObject({ limit: "visitor-answers" });
  });

  it("stops somebody who clears the browser again and again at the cap of the network, also after a restart", async () => {
    const { ledger, file } = memoryLedger();
    let answers = 0;
    let last;
    for (let id = 0; id < 9; id++)
      for (let i = 0; i < GURU.visitor.day; i++) {
        // other addresses of the network do not help either, nor does patience
        const from = { visitor: `new ${id}`, ip: `203.0.113.${id}`, page: `p${id}` };
        last = await asks(ledger, from, NOW + Math.floor(answers / 10) * HOUR);
        if (!("stop" in last)) answers++;
      }
    expect(answers).toBe(GURU.network.answers);
    const full = {
      stop: "answers",
      limit: "network-answers",
      again: midnight,
      quota: { left: 0, again: midnight, by: "network" },
    };
    expect(last).toEqual(full);
    const restarted = fileLedger(file);
    expect(await asks(restarted, { visitor: "one more" }, NOW + 5 * HOUR)).toEqual(full);
    // a reader somewhere else has all five
    const elsewhere = { visitor: "ola", ip: "198.51.100.1" };
    expect(await asks(restarted, elsewhere, NOW)).toMatchObject({ left: GURU.visitor.day - 1 });
  });

  it("does not promise more than the network has left", async () => {
    const { ledger } = memoryLedger();
    for (let i = 0; i < GURU.network.answers - 1; i++)
      await asks(ledger, { visitor: `v${i}`, page: `p${i}` }, NOW + Math.floor(i / 10) * HOUR);
    expect(await asks(ledger, { visitor: "anna" }, NOW + 4 * HOUR)).toEqual({
      left: 0,
      again: midnight,
      by: "network",
    });
  });

  it("gives a question back that brought no answer, to the reader and the network, but not for ever", async () => {
    const { ledger, file } = memoryLedger();
    for (let i = 0; i < GURU.visitor.tries; i++)
      expect(await asks(ledger, { page: `p${i}` }, NOW + i * 600_000, false)).toMatchObject({
        left: GURU.visitor.day,
      });
    expect(await asks(ledger, {}, NOW + 3 * HOUR)).toMatchObject({
      stop: "answers",
      limit: "visitor-tries",
    });
    await asks(ledger, { visitor: "piotr" }, NOW + 4 * HOUR);
    const network = [...readCounters(file.text ?? "{}", 0)].find(([key]) => /^guru:na:/.test(key));
    expect(network?.[1][0]).toBe(1);
  });

  it("opens again when the last question of the day was given back", async () => {
    const { ledger } = memoryLedger();
    for (let i = 1; i < GURU.visitor.day; i++) await asks(ledger, {}, NOW);
    const last = await reserve(ledger, who("203.0.113.7", "p", "anna"), 1, NOW);
    expect(await asks(ledger, {}, NOW)).toMatchObject({ stop: "answers" });
    if (!last.stop) last.settle(1, false);
    expect(await asks(ledger, {}, NOW)).toMatchObject({ left: 0 });
  });

  it("stops a visitor in a minute", async () => {
    const { ledger } = memoryLedger();
    const all = [];
    for (let i = 0; i <= GURU.visitor.minute; i++) all.push(await asks(ledger, {}, NOW, false));
    expect(all.at(-1)).toMatchObject({ stop: "visitor", limit: "visitor-minute" });
  });

  it("stops a network whose addresses keep changing, long before everybody is stopped", async () => {
    const { ledger } = memoryLedger();
    const all = [];
    for (let i = 0; i < 59; i++)
      all.push(await reserve(ledger, who(`203.0.113.${i}`), 1, NOW + i * 1_000));
    expect(all.filter((r) => !r.stop)).toHaveLength(GURU.network.hour);
    expect(all.at(-1)).toMatchObject({ stop: "visitor", limit: "network-hour" });
    // a reader somewhere else still gets an answer
    expect((await reserve(ledger, who("198.51.100.9"), 1, NOW + 60_000)).stop).toBeUndefined();
  });

  it("stops a network that comes back every hour, also when nothing was answered", async () => {
    const { ledger } = memoryLedger();
    const all = [];
    for (let i = 0; i < 6 * 60; i++) {
      const from = who(`203.0.113.${i % 250}`, `p${i}`, `v${i}`);
      const held = await reserve(ledger, from, 1, NOW + i * 60_000);
      if (!held.stop) held.settle(1, false);
      all.push(held);
    }
    expect(all.filter((r) => !r.stop)).toHaveLength(GURU.network.day);
    expect(all.at(-1)).toMatchObject({ stop: "visitor", limit: "network-day" });
  });

  it("ends a talk that goes on for ever with one token", async () => {
    const { ledger } = memoryLedger();
    const stops = [];
    for (let i = 0; i < 25; i++)
      stops.push((await reserve(ledger, who(`203.0.113.${i}`, "same"), 1, NOW + i * 60_000)).stop);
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

  it("never closes the guru for longer than until the next day, whoever burns the money", async () => {
    const { ledger, total } = memoryLedger();
    const dear = millionths(GURU.money.day) / 20;
    vi.useFakeTimers({ toFake: ["Date"] });
    for (let day = 1; day <= 30; day++) {
      vi.setSystemTime(Date.UTC(2026, 10, day, 1));
      let accepted = 0;
      for (let i = 0; i < 25; i++) {
        const from = who(`10.${day}.${i}.1`, `p${day}-${i}`, `v${day}-${i}`);
        const held = await reserve(ledger, from, dear, Date.UTC(2026, 10, day, 1, i));
        if (!held.stop) accepted++;
      }
      expect(accepted, `day ${day}`).toBeGreaterThan(0);
    }
    vi.useRealTimers();
    expect(total("guru:money:2026-11")).toBeLessThanOrEqual(millionths(GURU.money.month));
    expect(total("guru:money:2026-11")).toBeGreaterThan(0.9 * millionths(GURU.money.month));
  });

  it("knows an allowance to be full for a minute only: another server may have given it back", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: NOW });
    const file = memoryFile();
    const [one, two] = [fileLedger(file), fileLedger(file)];
    for (let i = 1; i < GURU.visitor.day; i++) await asks(one, {}, NOW);
    const last = await reserve(one, who("203.0.113.7", "p", "anna"), 1, NOW);
    expect(await asks(two, {}, NOW)).toMatchObject({ stop: "answers" });
    if (!last.stop) last.settle(1, false);
    await asks(one, { visitor: "piotr" }, NOW); // brings the question back into the file
    vi.setSystemTime(NOW + 61_000);
    expect(await asks(two, {}, NOW + 61_000)).toMatchObject({ left: 0 });
    vi.useRealTimers();
  });

  it("says from when each limit lets in again", async () => {
    const { ledger } = memoryLedger();
    let last;
    for (let i = 0; i <= GURU.network.hour; i++)
      last = await reserve(ledger, who("203.0.113.7", `p${i}`, `v${i}`), 1, NOW + i);
    expect(last).toMatchObject({ limit: "network-hour", again: Date.UTC(2026, 11, 24, 11) });
    const rich = millionths(GURU.money.day) + 1;
    expect(await reserve(ledger, who("198.51.100.1"), rich, NOW)).toMatchObject({
      limit: "money-day",
      again: midnight,
    });
  });

  it("puts the real price in place of the worst one, with the next question", async () => {
    const { ledger, money } = memoryLedger();
    const held = await reserve(ledger, who("203.0.113.7"), WORST, NOW);
    if (held.stop) throw new Error("stopped");
    held.settle(1_100, true);
    expect(money()).toBe(WORST);
    const next = await reserve(ledger, who("198.51.100.7"), WORST, NOW);
    expect(next).toMatchObject({ today: 1_100 });
    expect(money()).toBe(1_100 + WORST);
  });

  it("does not know the address of anybody", async () => {
    const { ledger, file } = memoryLedger();
    await reserve(ledger, who("203.0.113.7", "page"), WORST, NOW);
    expect(file.text).not.toContain("203.0.113");
  });

  it("costs one write a question, and none when it refuses", async () => {
    const { ledger, file } = memoryLedger();
    for (let i = 0; i < 3; i++) {
      const held = await reserve(ledger, who(`198.51.${i}.1`), WORST, NOW);
      if (!held.stop) held.settle(1_000, true);
    }
    expect(file.writes).toBe(3);
    for (let i = 0; i < 30; i++) await reserve(ledger, who("203.0.113.7", `p${i}`), 1, NOW);
    expect(file.writes).toBe(3 + GURU.visitor.day);
    // the refusals do not even read, after the first one
    expect(file.reads).toBe(3 + GURU.visitor.day + 1);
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
