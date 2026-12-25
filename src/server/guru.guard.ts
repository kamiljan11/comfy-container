/**
 * Who may ask, and what it may cost. The page is never trusted: it only carries a token the server gave
 * it. In this order: a call from our own page with a valid token, the limits of the visitor and of the
 * network around, the limits of everybody, and money, which is set aside before the call and corrected
 * after it. All numbers: src/lib/guru/settings.ts.
 */
import { GURU } from "../lib/guru/settings";
import type { Quota } from "../lib/guru/types";
import { isWorkDone } from "../lib/guru/work";
import { answersToday } from "./guru.allowance";
import type { Ledger, Limited } from "./guru.ledger";
import { millionths } from "./guru.price";
import { signPayload, verifyPayload } from "./signedToken";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const PURPOSE = "guru-page";

/** An address and the network around it, cut the way providers hand them out. Pure. */
export function addressParts(ip: string): { visitor: string; network: string } {
  const v4 = /(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  if (v4) {
    const [, a, b, c, d] = v4;
    return { visitor: `${a}.${b}.${c}.${d}`, network: `${a}.${b}.${c}` };
  }
  if (!ip.includes(":")) return { visitor: "unknown", network: "unknown" };
  const [head, tail] = ip.toLowerCase().split("::");
  const left = head.split(":").filter(Boolean);
  const right = (tail ?? "").split(":").filter(Boolean);
  const zeros = Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0");
  const all = [...left, ...zeros, ...right].map((g) => g.replace(/^0+(?=.)/, ""));
  return { visitor: all.slice(0, 4).join(":"), network: all.slice(0, 3).join(":") };
}

/** The addresses never reach the ledger: only a keyed hash of them that is another one every day. */
async function hidden(text: string, secret: string, day: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(`guru-visitor:${day}:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(text));
  return [...new Uint8Array(sig).slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const dayOf = (now: number) => new Date(now).toISOString().slice(0, 10);

/** Only a script of our own page sends these two like this; anybody else can forge them, which is why
 *  the token and the limits stand behind it. */
export function fromOurPage(h: {
  origin?: string | null;
  host?: string | null;
  site?: string | null;
}): boolean {
  if (!h.origin || !h.host || (h.site && h.site !== "same-origin")) return false;
  try {
    return new URL(h.origin).host === h.host;
  } catch {
    return false; // "null" of a sandboxed frame, or nonsense
  }
}

type PageToken = { t: number; n: string; v: string };
const isPageToken = (v: unknown): v is PageToken => {
  const o = v as Partial<PageToken> | null;
  return typeof o?.t === "number" && typeof o.n === "string" && typeof o.v === "string";
};

/** A token for one open page: bound to the network it was given to and good for two hours. */
export async function pageToken(ip: string, secret: string, now: number): Promise<string> {
  const v = await hidden(addressParts(ip).network, secret, "page");
  return signPayload(PURPOSE, { t: now, n: crypto.randomUUID(), v }, secret);
}

/** The number of the token when it is good for a question, null otherwise. */
export async function checkPage(
  sent: { token: string; work: number },
  ip: string,
  secret: string,
  now: number,
): Promise<string | null> {
  const read = await verifyPayload(PURPOSE, sent.token, secret, now, isPageToken);
  if (!read.ok) return null;
  const { t, n, v } = read.payload;
  const age = now - t;
  if (age > GURU.page.tokenMinutes * MINUTE * 1000 || age < GURU.page.minAgeMs) return null;
  if (v !== (await hidden(addressParts(ip).network, secret, "page"))) return null;
  return (await isWorkDone(sent.token, sent.work, GURU.page.workBits)) ? n : null;
}

/** answers: the reader's own allowance of the day. visitor: too fast, or too many from around there. */
export type Stop = "talk" | "answers" | "visitor" | "day";

export type Reservation =
  /** `limit` names the full counter, for the log. */
  | { stop: Stop; limit: string; quota: Quota }
  | {
      stop?: undefined;
      /** Millionths of a dollar booked on this day before this question. */
      today: number;
      /** Corrects the money once the real price is known, and gives the question back when it brought no
       *  answer. Tells what the reader has left. */
      settle(real: number, answered: boolean): Quota;
    };

/** Money comes back when questions turn out cheaper; so long a full day is believed to stay full. */
const MONEY_FULL_FOR = 5 * MINUTE;

/** Counts the question and sets its worst price aside, or says which limit stops it. */
export async function reserve(
  ledger: Ledger,
  who: { ip: string; page: string; secret: string },
  worst: number,
  now: number,
): Promise<Reservation> {
  const day = dayOf(now);
  const month = day.slice(0, 7);
  const at = addressParts(who.ip);
  const [visitor, network] = await Promise.all([
    hidden(at.visitor, who.secret, day),
    hidden(at.network, who.secret, day),
  ]);
  const { everybody, money, network: around, page, talk, visitor: one } = GURU;
  const minute = Math.floor(now / 60_000);
  const hour = Math.floor(now / 3_600_000);
  const dayMoney = { key: `guru:money:${day}`, ttl: 2 * DAY };
  const monthMoney = { key: `guru:money:${month}`, ttl: 40 * DAY };
  const answers = { key: `guru:a:${visitor}:${day}`, ttl: DAY };
  const allowed = answersToday();
  const quota = (used: number): Quota => ({
    left: Math.max(0, allowed - used),
    again: Date.parse(day) + DAY * 1000,
  });
  const count = (stop: Stop, limit: string, key: string, max: number, ttl: number) => ({
    stop,
    limit,
    key,
    add: 1,
    max,
    ttl,
  });
  const coins = (limit: string, entry: { key: string; ttl: number }, usd: number) => ({
    stop: "day" as const,
    limit,
    ...entry,
    add: worst,
    max: millionths(usd),
    fullFor: MONEY_FULL_FOR,
  });
  // the money of the day and the answers of the reader are read by their place below: first and third
  const limits: (Limited & { stop: Stop; limit: string })[] = [
    coins("money-day", dayMoney, money.day),
    coins("money-month", monthMoney, money.month),
    count("answers", "visitor-answers", answers.key, allowed, answers.ttl),
    count("answers", "visitor-tries", `guru:t:${visitor}:${day}`, one.tries, DAY),
    count("visitor", "visitor-minute", `guru:v:${visitor}:${minute}`, one.minute, 2 * MINUTE),
    count("visitor", "network-hour", `guru:n:${network}:${hour}`, around.hour, 2 * HOUR),
    count("visitor", "network-day", `guru:n:${network}:${day}`, around.day, DAY),
    count("talk", "talk", `guru:page:${who.page}`, talk.maxQuestions, page.tokenMinutes * MINUTE),
    count("day", "everybody-hour", `guru:all:${hour}`, everybody.hour, 2 * HOUR),
    count("day", "everybody-day", `guru:all:${day}`, everybody.day, 2 * DAY),
  ];
  const { full, totals } = await ledger.take(limits);
  if (full !== null)
    return { stop: limits[full].stop, limit: limits[full].limit, quota: quota(allowed) };
  const [bookedToday, , used] = totals;
  return {
    today: bookedToday - worst,
    settle: (real, answered) => {
      ledger.owe([
        { ...dayMoney, add: real - worst },
        { ...monthMoney, add: real - worst },
        ...(answered ? [] : [{ ...answers, add: -1 }]),
      ]);
      return quota(answered ? used : used - 1);
    },
  };
}
