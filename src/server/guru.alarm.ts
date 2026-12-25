/**
 * Mails to Kamil, with numbers and no questions: a day has become unusually dear, half of the month's money is
 * gone, or at least three questions in a quarter of an hour or more got no answer. One of each kind a day at most (one a
 * month for the half). Told is only what a provider took; until then every try leaves a loud line in the
 * log, and a later question tries again. Two servers can both tell him: twice is better than never.
 *
 * There is no clock behind it, only questions: how long the guru has been silent is remembered by one server
 * and forgotten with it. When nobody asks, or every question wakes a new server, no mail comes (RUNBOOK).
 */
import { GURU } from "../lib/guru/settings";
import { failure } from "./chatModel";
import { sendEmail } from "./email.server";
import type { Ledger } from "./guru.ledger";
import { dollars, millionths } from "./guru.price";

export const ALARM_LIMIT_MS = 8_000;
export const ALARM_AGAIN_MS = 10 * 60_000;
export const SILENT_MS = 15 * 60_000;
/** A failure long after the last one begins a new count: two unlucky questions a day are no silence. */
export const SILENT_GAP_MS = 60 * 60_000;
const SILENT_TIMES = 3;
const TWO_DAYS = 2 * 24 * 60 * 60;
const FORTY_DAYS = 20 * TWO_DAYS;

/** What kept the guru from answering. */
export type Trouble = "store" | "model" | "money";
/** What a question has shown; money in millionths of a dollar on the books, this question included. */
export interface News {
  today?: number;
  month?: number;
  trouble?: Trouble;
  answered?: boolean;
}

interface Letter {
  /** Its mark in the ledger: one kind and one day (or month). */
  key: string;
  ttl: number;
  subject: string;
  text: string;
}

/** By key: told, or when this server tried last. */
const known = new Map<string, { told: boolean; triedAt: number }>();
let silent: { since: number; last: number; times: number } | undefined;
export const forgetAlarm = (): void => {
  known.clear();
  silent = undefined;
};

const OFF =
  "Jeśli wolisz go wyłączyć: w Vercel, w schowku konfiguracji, zmień wartość „guru” na „off”. Działa po minucie, bez wdrożenia.";
const NOTHING_TO_DO = `Przy ${GURU.money.day} USD dziennie i ${GURU.money.month} USD miesięcznie sam przestaje odpowiadać do następnego dnia i grzecznie to mówi. Nie musisz nic robić.`;
const BOOKS =
  "Licznik bywa wyższy od prawdziwego rachunku, czasem kilka razy: odkłada najwyższą możliwą cenę, a poprawka ginie, gdy serwer zaśnie przed następnym pytaniem. Prawdziwą kwotę pokazuje konsola Anthropic.";
const WHY: Record<Trouble, string> = {
  store: "Nie odpowiada magazyn liczników (store): Vercel, Storage, kamiljan-guru.",
  model: "Nie odpowiada model (model): konsola Anthropic, klucz, środki i limit wydatków.",
  money: "Skończyły się pieniądze na dziś (money). Jutro ruszy sam.",
};

/** Looks at the news of one question and writes when there is a reason. Never throws. */
export async function tellKamil(ledger: Ledger | null, news: News, now: number): Promise<void> {
  const day = new Date(now).toISOString().slice(0, 10);
  const usd = (n: number) => dollars(n).toFixed(2);
  const { today = 0, month = 0, trouble, answered } = news;
  if (answered) silent = undefined;
  if (trouble) {
    const goesOn = silent && now - silent.last <= SILENT_GAP_MS ? silent : { since: now, times: 0 };
    silent = { since: goesOn.since, last: now, times: goesOn.times + 1 };
  }

  if (today >= millionths(GURU.money.tellKamilAt))
    await write(ledger, now, {
      key: `guru:told:${day}`,
      ttl: TWO_DAYS,
      subject: `Guru: dziś już ${usd(today)} USD`,
      text: `Czat Guru przy książkach ma dziś na liczniku ${usd(today)} USD. Zwykły dzień to kilka centów. ${BOOKS}\n\n${NOTHING_TO_DO}\n\n${OFF}`,
    });
  if (month >= millionths(GURU.money.month / 2))
    await write(ledger, now, {
      key: `guru:told:half:${day.slice(0, 7)}`,
      ttl: FORTY_DAYS,
      subject: "Guru: połowa pieniędzy na ten miesiąc",
      text: `Czat Guru przy książkach ma w tym miesiącu na liczniku ${usd(month)} USD z ${GURU.money.month}. ${BOOKS}\n\n${NOTHING_TO_DO}\n\n${OFF}`,
    });
  if (trouble && silent && silent.times >= SILENT_TIMES && now - silent.since >= SILENT_MS)
    await write(ledger, now, {
      key: `guru:told:silent:${day}`,
      ttl: TWO_DAYS,
      subject: "Guru nie odpowiada",
      text: `Czat Guru przy książkach nie odpowiada czytelnikom od co najmniej ${Math.floor((now - silent.since) / 60_000)} minut. ${WHY[trouble]}\n\nCzytelnik widzi spokojne zdanie i telefony pomocy, a książki działają. Co zrobić krok po kroku: docs/RUNBOOK.md, „Guru przy ksiazkach”.\n\n${OFF}`,
    });
}

async function write(ledger: Ledger | null, now: number, letter: Letter): Promise<void> {
  const { key, ttl, subject, text } = letter;
  const before = known.get(key);
  if (before?.told || (before && now - before.triedAt < ALARM_AGAIN_MS)) return;
  known.set(key, { told: false, triedAt: now });
  // counters that do not answer are no reason to keep quiet
  const told = await (ledger?.has(key) ?? Promise.resolve(false)).catch(() => false);
  const to = process.env.LEAD_TO || "hello@kamiljan.com";
  if (!told && !(await sendEmail({ to, subject, text }, ALARM_LIMIT_MS).catch(() => false))) {
    console.error("[guru] ALARM NOT SENT:", subject, "(EMAIL_PROVIDER, RESEND_API_KEY)");
    return;
  }
  known.set(key, { told: true, triedAt: now });
  if (told) return;
  console.warn("[guru] alarm sent:", subject);
  try {
    await ledger?.mark(key, ttl);
  } catch (error) {
    console.error(
      "[guru] the alarm is not marked, another server may send it again",
      failure(error),
    );
  }
}
