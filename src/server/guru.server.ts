/**
 * The guru: a chat about the two books (ADR 0020). Server only. In this order: a question that sounds
 * like a crisis gets the help lines, whatever else is the case; then the consent of the reader, the
 * switch, our own page, answers we already have, the limits and the money (guru.guard.ts), and only then the
 * paid model. Every word of
 * the model goes through guru.answer.ts. No question is stored or logged.
 */
import { soundsLikeCrisis } from "../lib/guru/crisis";
import { GURU } from "../lib/guru/settings";
import type { GuruAsk, GuruEvent, GuruPage, GuruReply } from "../lib/guru/types";
import { failure } from "./chatModel";
import { sendEmail } from "./email.server";
import { answerQuestion, worstOfAsk } from "./guru.ask";
import {
  checkPage,
  fromOurPage,
  isDearDay,
  pageToken,
  reserve,
  type Reservation,
} from "./guru.guard";
import { knowledge } from "./guru.knowledge";
import { ledgerFromEnv, type Ledger } from "./guru.ledger";
import { readyAnswer, recall, remember } from "./guru.memory";
import { Bill } from "./guru.model";
import { dollars } from "./guru.price";
import { guruIsOn } from "./guruSwitch";
import { createLimiter } from "./rateLimit";

/** How long the address itself stays in the memory of the server; the privacy policy says it too. */
export const GURU_VISITOR_WINDOW_MS = 10 * 60_000;
/** In front of the ledger, where one change waits for the other: a script in a loop must not make every
 *  reader wait. The ledger decides; these two only keep the crowd away from it. */
const loop = createLimiter({ windowMs: GURU_VISITOR_WINDOW_MS, max: GURU.visitor.day });
const burst = createLimiter({ windowMs: 60_000, max: GURU.visitor.minute });

/** Signs page tokens and hides addresses. Only a hash made with it ever leaves the server. */
const secretOf = (): string => process.env.GURU_SECRET || process.env.ANTHROPIC_API_KEY || "";

export interface Caller {
  ip: string;
  origin?: string | null;
  host?: string | null;
  site?: string | null;
}

export async function guruPage(ip: string, now = Date.now()): Promise<GuruPage> {
  if (!ledgerFromEnv() || !(await guruIsOn(now))) return { token: null };
  return { token: await pageToken(ip, secretOf(), now) };
}

export async function runGuru(
  ask: GuruAsk,
  caller: Caller,
  send: (event: GuruEvent) => void,
  gone: AbortSignal,
): Promise<GuruReply> {
  if (!ask.question.trim()) return { ok: false, error: "empty" };
  if (soundsLikeCrisis(ask.question)) return { ok: true, crisis: true };
  if (!ask.agreed) return { ok: false, error: "no-consent" };
  const now = Date.now();
  const secret = secretOf();
  const ledger = ledgerFromEnv();
  try {
    if (!ledger || !(await guruIsOn(now))) return { ok: false, error: "off" };
    const page = fromOurPage(caller) ? await checkPage(ask.page, caller.ip, secret, now) : null;
    if (!page) return { ok: false, error: "old-page" };

    const k = await knowledge();
    const known = readyAnswer(ask, k) ?? (await recall(ask, secret, now));
    if (known) return { ok: true, answer: known };

    if (!burst.hit(caller.ip, now) || !loop.hit(caller.ip, now))
      return { ok: true, pause: "visitor" };
    const held = await reserve(ledger, { ip: caller.ip, page, secret }, worstOfAsk(ask, k), now);
    if (held.stop) {
      if (held.stop === "day") console.warn("[guru] the limit of the day or the month is used up");
      return { ok: true, pause: held.stop };
    }

    const bill = new Bill();
    try {
      const { crisis, answer, dropped, cut, tokens } = await answerQuestion(
        ask,
        k,
        {
          start: () => send({ type: "start" }),
          text: (paragraphs) => send({ type: "text", paragraphs }),
        },
        gone,
        bill,
      );
      // numbers only: what it cost, and how often the model had to be corrected
      console.info("[guru] answered", {
        ms: Date.now() - now,
        kind: crisis ? "crisis" : answer.kind,
        cut,
        usd: dollars(bill.total),
        ...tokens,
        ...dropped,
      });
      if (crisis) return { ok: true, crisis: true };
      if (cut) return { ok: false, error: "api-error" };
      await remember(ask, answer, secret, now);
      return { ok: true, answer };
    } finally {
      await closeBill(ledger, held, bill.total, now);
    }
  } catch (error) {
    if (!gone.aborted) console.error("[guru] no answer", failure(error));
    return { ok: false, error: "api-error" };
  }
}

/** Puts the real price in place of the one set aside. When the store does not answer, the higher one
 *  stays: the reader still gets the answer, and the ceiling is reached too early, never too late. */
async function closeBill(ledger: Ledger, held: Reservation, spent: number, now: number) {
  try {
    const today = await held.settle(spent);
    if (await isDearDay(ledger, today, now)) await tellKamil(today);
  } catch (error) {
    console.error("[guru] the bill could not be corrected", failure(error));
  }
}

/** One mail on a day that has become unusually dear. It carries numbers, no questions. */
async function tellKamil(today: number): Promise<void> {
  const spent = dollars(today).toFixed(2);
  await sendEmail({
    to: process.env.LEAD_TO || "hello@kamiljan.com",
    subject: `Guru: dziś już ${spent} USD`,
    text: [
      `Czat Guru przy książkach kosztował dziś ${spent} USD. Zwykły dzień to kilka centów.`,
      `Przy ${GURU.money.day} USD dziennie i ${GURU.money.month} USD miesięcznie sam przestaje odpowiadać i grzecznie to mówi. Nie musisz nic robić.`,
      "Jeśli wolisz go wyłączyć od razu: w Vercel, w schowku konfiguracji, zmień wartość „guru” na „off”. Działa po minucie, bez wdrożenia.",
    ].join("\n\n"),
  });
}
