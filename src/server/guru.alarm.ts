/**
 * One mail to Kamil on a day that has become unusually dear. It carries numbers, no questions. The day counts
 * as told only when a provider took the mail; until then every try leaves a loud line in the log, and the
 * next question tries again after a while. Two servers can both tell him: twice is better than never.
 */
import { GURU } from "../lib/guru/settings";
import { failure } from "./chatModel";
import { sendEmail } from "./email.server";
import type { Ledger } from "./guru.ledger";
import { dollars, millionths } from "./guru.price";

export const ALARM_LIMIT_MS = 8_000;
export const ALARM_AGAIN_MS = 10 * 60_000;
const TWO_DAYS = 2 * 24 * 60 * 60;

/** What this server knows of the day: told, or when it tried last. */
let known = { day: "", told: false, triedAt: 0 };
export const forgetAlarm = (): void => {
  known = { day: "", told: false, triedAt: 0 };
};

/** `today`: millionths of a dollar on the books of the day. Never throws. */
export async function alarmOnDearDay(ledger: Ledger, today: number, now: number): Promise<void> {
  if (today < millionths(GURU.money.tellKamilAt)) return;
  const day = new Date(now).toISOString().slice(0, 10);
  if (known.day !== day) known = { day, told: false, triedAt: 0 };
  if (known.told || now - known.triedAt < ALARM_AGAIN_MS) return;
  known.triedAt = now;
  const key = `guru:told:${day}`;
  // counters that do not answer are no reason to keep quiet
  if (await ledger.has(key).catch(() => false)) {
    known.told = true;
    return;
  }
  const usd = Number(dollars(today).toFixed(2));
  if (!(await tellKamil(usd).catch(() => false))) {
    console.error("[guru] ALARM NOT SENT: a dear day, and no mail went out", {
      usd,
      ceiling: GURU.money.day,
      look: "EMAIL_PROVIDER, RESEND_API_KEY (docs/RUNBOOK.md)",
    });
    return;
  }
  known.told = true;
  console.warn("[guru] alarm sent: a dear day", { usd });
  try {
    await ledger.mark(key, TWO_DAYS);
  } catch (error) {
    console.error(
      "[guru] the alarm is not marked, another server may send it again",
      failure(error),
    );
  }
}

function tellKamil(usd: number): Promise<boolean> {
  const spent = usd.toFixed(2);
  return sendEmail(
    {
      to: process.env.LEAD_TO || "hello@kamiljan.com",
      subject: `Guru: dziś już ${spent} USD`,
      text: [
        `Czat Guru przy książkach ma dziś na liczniku ${spent} USD. Zwykły dzień to kilka centów. Prawdziwy rachunek może być trochę niższy: licznik odkłada najwyższą możliwą cenę i poprawia ją przy następnym pytaniu.`,
        `Przy ${GURU.money.day} USD dziennie i ${GURU.money.month} USD miesięcznie sam przestaje odpowiadać i grzecznie to mówi. Nie musisz nic robić.`,
        "Jeśli wolisz go wyłączyć od razu: w Vercel, w schowku konfiguracji, zmień wartość „guru” na „off”. Działa po minucie, bez wdrożenia.",
      ].join("\n\n"),
    },
    ALARM_LIMIT_MS,
  );
}
