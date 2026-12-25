/**
 * Counters that every server instance shares and that survive a restart: how many questions, how much
 * money. They live in one small file (which product keeps it is known only to guru.blob.ts). A change
 * reads the file and puts it back only if nobody else changed it in between; otherwise it starts again. So
 * a hundred questions at once cannot pass a limit together. Everything that goes wrong here is an error,
 * never a zero: without the counters nobody is answered (ADR 0020).
 */
import { blobFile, hasBlobStore } from "./guru.blob";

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
   * the index of the first one that is full.
   */
  take(entries: Limited[]): Promise<number | null>;
  /** Adds and tells the new totals, in the same order. */
  add(entries: Entry[]): Promise<number[]>;
  /** True for the first caller only, until `ttl` seconds are over. */
  first(key: string, ttl: number): Promise<boolean>;
}

export interface CounterFile {
  /** The newest state, never a cached one; null when there is no file yet. */
  read(signal: AbortSignal): Promise<{ text: string; version: string } | null>;
  /**
   * Writes only if `version` is still the newest one (null: only if there is still no file). False when
   * somebody was faster. When the answer gets lost, the change may have been made: that counts a question
   * twice, never not at all.
   */
  replace(text: string, version: string | null, signal: AbortSignal): Promise<boolean>;
}

/** A reader waits for this. */
const TIME_LIMIT_MS = 5000;
const LONGEST_PAUSE_MS = 400;

/** Total, and the moment (ms) from which the counter does not exist any more. */
type Counters = Map<string, [total: number, until: number]>;

/** What is not exactly what we wrote is an error: an unreadable counter must not look like an empty one. */
export function readCounters(text: string, now: number): Counters {
  const all: unknown = JSON.parse(text);
  if (typeof all !== "object" || all === null || Array.isArray(all))
    throw new Error("the counters are no counters");
  const counters: Counters = new Map();
  for (const [key, entry] of Object.entries(all)) {
    const [total, until]: unknown[] = Array.isArray(entry) ? entry : [];
    if (!Number.isFinite(total) || !Number.isFinite(until))
      throw new Error("a counter is no number");
    if (Number(until) > now) counters.set(key, [Number(total), Number(until)]);
  }
  return counters;
}

/** One change of the counters; `changed` false = nothing has to be written. */
type Step<T> = (counters: Counters, now: number) => { answer: T; changed: boolean };

export function fileLedger(file: CounterFile): Ledger {
  async function attempt<T>(step: Step<T>, signal: AbortSignal): Promise<T> {
    for (let tries = 0; ; tries++) {
      signal.throwIfAborted();
      const held = await file.read(signal);
      if (!held) console.warn("[guru] no counters yet, they start at zero");
      const now = Date.now();
      const counters: Counters = held ? readCounters(held.text, now) : new Map();
      const { answer, changed } = step(counters, now);
      if (!changed) return answer;
      signal.throwIfAborted();
      const text = JSON.stringify(Object.fromEntries(counters));
      if (await file.replace(text, held?.version ?? null, signal)) return answer;
      const pause = Math.random() * Math.min(LONGEST_PAUSE_MS, 25 * 2 ** tries);
      await new Promise((done) => setTimeout(done, pause));
    }
  }

  /** One change after another in this instance: they would only be in each other's way. */
  let line: Promise<unknown> = Promise.resolve();
  async function change<T>(step: Step<T>): Promise<T> {
    const gone = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tooLate = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error("the counters took too long"));
        gone.abort();
      }, TIME_LIMIT_MS);
    });
    // raced, because a store that is down is asked again and again by its own package
    const turn = line.then(() => Promise.race([attempt(step, gone.signal), tooLate]));
    line = turn.catch(() => {}); // the next one in the line has its own fate
    try {
      return await Promise.race([turn, tooLate]);
    } catch (error) {
      // the message is about the store; no question and no address ever comes here
      console.error("[guru] no counters:", error instanceof Error ? error.message : "unknown");
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  const plus = (counters: Counters, { key, add, ttl }: Entry, now: number): number => {
    // giving money back to a counter that was lost in between must not leave a credit
    const total = Math.max(0, (counters.get(key)?.[0] ?? 0) + Math.round(add));
    counters.set(key, [total, now + ttl * 1000]);
    return total;
  };
  return {
    take: (entries) =>
      change<number | null>((counters, now) => {
        const full = entries.findIndex(
          ({ key, add, max }) => (counters.get(key)?.[0] ?? 0) + Math.round(add) > max,
        );
        if (full >= 0) return { answer: full, changed: false };
        for (const entry of entries) plus(counters, entry, now);
        return { answer: null, changed: true };
      }),
    add: (entries) =>
      change((counters, now) => ({
        answer: entries.map((entry) => plus(counters, entry, now)),
        changed: true,
      })),
    first: (key, ttl) =>
      change((counters, now) => {
        if (counters.has(key)) return { answer: false, changed: false };
        plus(counters, { key, add: 1, ttl }, now);
        return { answer: true, changed: true };
      }),
  };
}

/** One for the whole instance, so that its changes stand in one line. */
const shared = fileLedger(blobFile);

export const ledgerFromEnv = (): Ledger | null => (hasBlobStore() ? shared : null);
