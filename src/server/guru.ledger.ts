/**
 * Counters that every server instance shares and that survive a restart: how many questions, how much
 * money. They live in one small file (which product keeps it is known only to guru.blob.ts). A change
 * reads the file and puts it back only if nobody else changed it in between; otherwise it starts again. So
 * a hundred questions at once cannot pass a limit together. Everything that goes wrong here is an error,
 * never a zero: without the counters nobody is answered. A question is one write (ADR 0020).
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
  /** Seconds for which a full counter is believed to stay full; by default as long as it lives. */
  fullFor?: number;
}

export interface Taken {
  /** The index of the first counter that is full; then nothing was added to any. */
  full: number | null;
  /** The new totals, in the same order; empty when one was full. */
  totals: number[];
}

export interface Ledger {
  /** Adds to all counters if none of them would go over its limit, and to none otherwise. One write, or none
   *  when it refuses; a counter that is known to be full is not even read again. */
  take(entries: Limited[]): Promise<Taken>;
  /**
   * Corrections that go along with the next write of this instance, so that a question costs one write
   * and not two. They are lost with the instance, or when nobody knows whether that write arrived: for
   * money given back that means a ceiling that is reached too early, never too late.
   */
  owe(entries: Entry[]): void;
  has(key: string): Promise<boolean>;
  mark(key: string, ttl: number): Promise<void>;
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
const KNOWN_FULL_AT_MOST = 2000;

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

function plus(counters: Counters, { key, add, ttl }: Entry, now: number): number {
  // giving money back to a counter that was lost in between must not leave a credit
  const total = Math.max(0, (counters.get(key)?.[0] ?? 0) + Math.round(add));
  counters.set(key, [total, now + ttl * 1000]);
  return total;
}

/** One change of the counters; `changed` false = nothing has to be written. */
type Step<T> = (counters: Counters, now: number) => { answer: T; changed: boolean };

export function fileLedger(file: CounterFile): Ledger {
  const owed: Entry[] = [];
  /** Until when (ms) a counter is known to be full. */
  const full = new Map<string, number>();

  async function attempt<T>(step: Step<T>, signal: AbortSignal): Promise<T> {
    for (let tries = 0; ; tries++) {
      signal.throwIfAborted();
      const held = await file.read(signal);
      if (!held) console.warn("[guru] no counters yet, they start at zero");
      const now = Date.now();
      const counters: Counters = held ? readCounters(held.text, now) : new Map();
      const going = [...owed];
      for (const entry of going) plus(counters, entry, now);
      const { answer, changed } = step(counters, now);
      if (!changed) return answer;
      signal.throwIfAborted();
      // taken off for good, however the write ends. "Somebody was faster" can also be our own write whose
      // answer got lost and that was sent again: money given back twice would open the ceiling
      owed.splice(0, going.length);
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

  return {
    async take(entries) {
      const known = entries.findIndex(({ key }) => (full.get(key) ?? 0) > Date.now());
      if (known >= 0) return { full: known, totals: [] };
      const taken = await change<Taken>((counters, now) => {
        const over = entries.findIndex(
          ({ key, add, max }) => (counters.get(key)?.[0] ?? 0) + Math.round(add) > max,
        );
        if (over >= 0) return { answer: { full: over, totals: [] }, changed: false };
        const totals = entries.map((entry) => plus(counters, entry, now));
        return { answer: { full: null, totals }, changed: true };
      });
      if (taken.full !== null) {
        const { key, ttl, fullFor = ttl } = entries[taken.full];
        if (full.size >= KNOWN_FULL_AT_MOST) full.clear();
        full.set(key, Date.now() + fullFor * 1000);
      }
      return taken;
    },
    owe: (entries) => {
      owed.push(...entries);
      for (const { key, add } of entries) if (add < 0) full.delete(key);
    },
    has: (key) => change((counters) => ({ answer: counters.has(key), changed: false })),
    mark: (key, ttl) =>
      change((counters, now) => {
        plus(counters, { key, add: 1, ttl }, now);
        return { answer: undefined, changed: true };
      }),
  };
}

let shared: Ledger | undefined;
export const forgetLedger = (): void => {
  shared = undefined;
};

/** One for the whole instance, so that its changes stand in one line. */
export const ledgerFromEnv = (): Ledger | null =>
  hasBlobStore() ? (shared ??= fileLedger(blobFile)) : null;
