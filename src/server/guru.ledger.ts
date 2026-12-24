/**
 * Counters that every server instance shares and that survive a restart: how many questions, how much
 * money. Which product keeps them is known only here: any Redis with the Upstash REST protocol, which is
 * what the Vercel marketplace connects (it sets KV_REST_API_URL and KV_REST_API_TOKEN). Plain fetch, no
 * package. Without a store there is no ledger, and without a ledger the guru stays closed (ADR 0020).
 */
export interface Entry {
  key: string;
  add: number;
  /** Seconds until the counter is forgotten. */
  ttl: number;
}

/** A counter that must not go over its limit. */
export interface Limited extends Entry {
  max: number;
}

export interface Ledger {
  /**
   * Adds to all counters if none of them would go over its limit, and to none otherwise; then it tells
   * the index of the first one that is full. One step in the store: a hundred questions at once cannot
   * pass a limit together, and an answer of the store that gets lost leaves nothing over the limit.
   */
  take(entries: Limited[]): Promise<number | null>;
  /** Adds and tells the new totals, in the same order. */
  add(entries: Entry[]): Promise<number[]>;
  /** True for the first caller only, until `ttl` seconds are over. */
  first(key: string, ttl: number): Promise<boolean>;
}

const TIME_LIMIT_MS = 1500;

/** KEYS are the counters, ARGV three numbers for each: add, max, ttl. Answers 0, or the full one from 1. */
export const TAKE = `
for i = 1, #KEYS do
  local held = tonumber(redis.call('GET', KEYS[i]) or '0')
  if held + tonumber(ARGV[i * 3 - 2]) > tonumber(ARGV[i * 3 - 1]) then return i end
end
for i = 1, #KEYS do
  redis.call('INCRBY', KEYS[i], ARGV[i * 3 - 2])
  redis.call('EXPIRE', KEYS[i], ARGV[i * 3])
end
return 0`;

export function ledgerFromEnv(): Ledger | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? redisLedger(url, token) : null;
}

export function redisLedger(url: string, token: string): Ledger {
  async function run(commands: (string | number)[][]): Promise<unknown[]> {
    const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands),
      signal: AbortSignal.timeout(TIME_LIMIT_MS),
    });
    if (!res.ok) throw new Error(`ledger answered ${res.status}`);
    const rows: unknown = await res.json();
    if (!Array.isArray(rows) || rows.length !== commands.length)
      throw new Error("ledger answered something else");
    return rows.map((row: { result?: unknown; error?: unknown }) => {
      if (row.error !== undefined) throw new Error("ledger refused a command");
      return row.result;
    });
  }
  return {
    async take(entries) {
      const [full] = await run([
        [
          "EVAL",
          TAKE,
          entries.length,
          ...entries.map((e) => e.key),
          ...entries.flatMap((e) => [Math.round(e.add), Math.floor(e.max), e.ttl]),
        ],
      ]);
      if (typeof full !== "number") throw new Error("ledger answered no number");
      return full === 0 ? null : full - 1;
    },
    async add(entries) {
      const rows = await run(
        entries.flatMap(({ key, add, ttl }) => [
          ["INCRBY", key, Math.round(add)],
          ["EXPIRE", key, ttl],
        ]),
      );
      return entries.map((_, i) => {
        const total = Number(rows[i * 2]);
        if (!Number.isFinite(total)) throw new Error("ledger answered no number");
        return total;
      });
    },
    async first(key, ttl) {
      const [set] = await run([["SET", key, 1, "EX", ttl, "NX"]]);
      return set === "OK";
    },
  };
}
