/**
 * Who may ask, and what it may cost. The page is never trusted: it only carries a token the server gave
 * it. In this order: a call from our own page with a valid token, the limits of the visitor and of the
 * network around, the limits of everybody, and money, which is set aside before the call and corrected
 * after it. All numbers: src/lib/guru/settings.ts.
 */
import { GURU } from "../lib/guru/settings";
import type { Quota, VisitorPass } from "../lib/guru/types";
import { isWorkDone } from "../lib/guru/work";
import { answersToday } from "./guru.allowance";
import type { Ledger, Limited } from "./guru.ledger";
import { millionths } from "./guru.price";
import { signPayload, verifyPayload } from "./signedToken";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const PURPOSE = "guru-page";
const VISITOR = "guru-visitor";

/** The network around an address, cut the way providers hand them out. Pure. */
export function networkOf(ip: string): string {
  const v4 = /(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/.exec(ip);
  if (v4) return v4.slice(1, 4).join(".");
  if (!ip.includes(":")) return "unknown";
  const [head, tail] = ip.toLowerCase().split("::");
  const left = head.split(":").filter(Boolean);
  const right = (tail ?? "").split(":").filter(Boolean);
  const zeros = Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0");
  const all = [...left, ...zeros, ...right].map((g) => g.replace(/^0+(?=.)/, ""));
  return all.slice(0, 3).join(":");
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
  const v = await hidden(networkOf(ip), secret, "page");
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
  if (v !== (await hidden(networkOf(ip), secret, "page"))) return null;
  return (await isWorkDone(sent.token, sent.work, GURU.page.workBits)) ? n : null;
}

type Numbered = { t: number; n: string };
const isNumbered = (v: unknown): v is Numbered => {
  const o = v as Partial<Numbered> | null;
  return typeof o?.t === "number" && typeof o.n === "string";
};
const nextMidnight = (now: number) => Date.parse(dayOf(now)) + DAY * 1000;

/** A number by chance for a browser that has none, good for this day (UTC). */
export async function newVisitor(
  secret: string,
  now: number,
): Promise<VisitorPass & { id: string }> {
  const id = crypto.randomUUID();
  const token = await signPayload(VISITOR, { t: now, n: id }, secret);
  return { id, token, until: nextMidnight(now) };
}

/** The number in it when we gave it today, null otherwise: one made up or kept from yesterday is none. */
export async function knownVisitor(
  token: string,
  secret: string,
  now: number,
): Promise<string | null> {
  const read = await verifyPayload(VISITOR, token, secret, now, isNumbered);
  return read.ok && dayOf(read.payload.t) === dayOf(now) ? read.payload.n : null;
}

/** answers: the allowance of the day, the reader's own or that of the network. visitor: too fast, or too many from around there. */
export type Stop = "talk" | "answers" | "visitor" | "day";

export type Reservation =
  /** `limit` names the full counter, for the log. */
  | { stop: Stop; limit: string; again: number; quota: Quota }
  | {
      stop?: undefined;
      /** Millionths of a dollar booked on this day before this question. */
      today: number;
      /** The same for the month. */
      month: number;
      /** Corrects the money once the real price is known, and gives the question back when it brought no
       *  answer. Tells what the reader has left. */
      settle(real: number, answered: boolean): Quota;
    };

/** Money comes back when questions turn out cheaper; so long a full day is believed to stay full. */
const MONEY_FULL_FOR = 5 * MINUTE;
/** An allowance too: a question that brought no answer is given back, maybe by another server. */
const ALLOWANCE_FULL_FOR = MINUTE;

/**
 * What the month may have cost by the end of this day, in dollars: the ceiling of one day at once, and the
 * rest day by day. Without it a few networks could burn the money of the month in ten days and close the
 * guru until the next one; so whoever burns it closes it for the rest of a day at most.
 */
export function monthSoFar(now: number): number {
  const at = new Date(now);
  const days = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth() + 1, 0)).getUTCDate();
  const { day, month } = GURU.money;
  return day + ((month - day) * at.getUTCDate()) / days;
}

/** Counts the question and sets its worst price aside, or says which limit stops it. */
export async function reserve(
  ledger: Ledger,
  who: { ip: string; page: string; visitor: string; secret: string },
  worst: number,
  now: number,
): Promise<Reservation> {
  const day = dayOf(now);
  const month = day.slice(0, 7);
  const [visitor, network] = await Promise.all([
    hidden(who.visitor, who.secret, day),
    hidden(networkOf(who.ip), who.secret, day),
  ]);
  const { everybody, money, network: around, page, talk, visitor: one } = GURU;
  const minute = Math.floor(now / 60_000);
  const hour = Math.floor(now / 3_600_000);
  const dayMoney = { key: `guru:money:${day}`, ttl: 2 * DAY };
  const monthMoney = { key: `guru:money:${month}`, ttl: 40 * DAY };
  const midnight = nextMidnight(now);
  const answers = { key: `guru:a:${visitor}:${day}`, ttl: DAY };
  const nearby = { key: `guru:na:${network}:${day}`, ttl: DAY };
  const allowed = answersToday();
  const quota = (used: number, usedNearby: number): Quota => {
    const own = Math.max(0, allowed - used);
    const left = Math.min(own, Math.max(0, around.answers - usedNearby));
    return { left, again: midnight, by: left < own ? "network" : "reader" };
  };
  const nextHour = (hour + 1) * HOUR * 1000;
  const count = (
    stop: Stop,
    limit: string,
    key: string,
    max: number,
    ttl: number,
    again = midnight,
  ) => ({
    stop,
    limit,
    key,
    add: 1,
    max,
    ttl,
    again,
    ...(stop === "answers" ? { fullFor: ALLOWANCE_FULL_FOR } : {}),
  });
  const coins = (limit: string, entry: { key: string; ttl: number }, usd: number) => ({
    stop: "day" as const,
    limit,
    ...entry,
    add: worst,
    max: millionths(usd),
    fullFor: MONEY_FULL_FOR,
    again: midnight,
  });
  // the first four are read by their place below
  const limits: (Limited & { stop: Stop; limit: string; again: number })[] = [
    coins("money-day", dayMoney, money.day),
    count("answers", "visitor-answers", answers.key, allowed, answers.ttl),
    count("answers", "network-answers", nearby.key, around.answers, nearby.ttl),
    coins("money-month", monthMoney, monthSoFar(now)),
    count("answers", "visitor-tries", `guru:t:${visitor}:${day}`, one.tries, DAY),
    count(
      "visitor",
      "visitor-minute",
      `guru:v:${visitor}:${minute}`,
      one.minute,
      2 * MINUTE,
      (minute + 1) * 60_000,
    ),
    count("visitor", "network-hour", `guru:n:${network}:${hour}`, around.hour, 2 * HOUR, nextHour),
    count("visitor", "network-day", `guru:n:${network}:${day}`, around.day, DAY),
    count(
      "talk",
      "talk",
      `guru:page:${who.page}`,
      talk.maxQuestions,
      page.tokenMinutes * MINUTE,
      now,
    ),
    count("day", "everybody-hour", `guru:all:${hour}`, everybody.hour, 2 * HOUR, nextHour),
    count("day", "everybody-day", `guru:all:${day}`, everybody.day, 2 * DAY),
  ];
  const { full, totals } = await ledger.take(limits);
  if (full !== null) {
    const { stop, limit, again } = limits[full];
    const none = limit === "network-answers" ? quota(0, around.answers) : quota(allowed, 0);
    return { stop, limit, again, quota: none };
  }
  const [bookedToday, used, usedNearby, bookedThisMonth] = totals;
  return {
    today: bookedToday - worst,
    month: bookedThisMonth - worst,
    settle: (real, answered) => {
      ledger.owe([
        { ...dayMoney, add: real - worst },
        { ...monthMoney, add: real - worst },
        ...(answered ? [] : [answers, nearby].map((entry) => ({ ...entry, add: -1 }))),
      ]);
      return answered ? quota(used, usedNearby) : quota(used - 1, usedNearby - 1);
    },
  };
}
