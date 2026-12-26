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
import { tellKamil, type News } from "./guru.alarm";
import { answerQuestion, worstOfAsk } from "./guru.ask";
import { checkPage, fromOurPage, knownVisitor, newVisitor, pageToken, reserve } from "./guru.guard";
import { knowledge, type Knowledge } from "./guru.knowledge";
import { ledgerFromEnv } from "./guru.ledger";
import { readyAnswer, recall, remember } from "./guru.memory";
import { Bill } from "./guru.model";
import { guruSecret } from "./guru.secret";
import { dollars, millionths } from "./guru.price";
import { guruIsOn } from "./guruSwitch";
import { createLimiter } from "./rateLimit";

/** How long the address itself stays in the memory of the server; the privacy policy says it too. */
export const GURU_VISITOR_WINDOW_MS = 10 * 60_000;
/** In front of the ledger, where one change waits for the other: a script in a loop must not make every
 *  reader wait. The ledger decides; this only keeps the crowd away from it, as many as it would let in from
 *  one network in a whole hour. */
const loop = createLimiter({ windowMs: GURU_VISITOR_WINDOW_MS, max: GURU.network.hour });

/** Signs page tokens and hides addresses. Only a hash made with it ever leaves the server. */
const secretOf = (): Promise<string> => guruSecret(process.env);

export interface Caller {
  ip: string;
  origin?: string | null;
  host?: string | null;
  site?: string | null;
}

export async function guruPage(ip: string, now = Date.now()): Promise<GuruPage> {
  if (!ledgerFromEnv() || !(await guruIsOn(now))) return { token: null };
  return { token: await pageToken(ip, await secretOf(), now) };
}

/** One line for every question that was turned away: the reason, never who asked or what. */
const refused = (why: string) => console.warn("[guru] refused", { why });

/** Answers, and only then looks whether Kamil has to know something: no reader waits for a mail. The
 *  promise ends after that, so the caller keeps the connection, and with it the server, open so long. */
export async function runGuru(
  ask: GuruAsk,
  caller: Caller,
  send: (event: GuruEvent) => void,
  gone: AbortSignal,
): Promise<void> {
  const now = Date.now();
  const { reply, news } = await answer(ask, caller, send, gone, now);
  send({ type: "done", reply });
  if (news) await tellKamil(ledgerFromEnv(), news, now);
}

interface Answered {
  reply: GuruReply;
  news?: News;
}

async function answer(
  ask: GuruAsk,
  caller: Caller,
  send: (event: GuruEvent) => void,
  gone: AbortSignal,
  now: number,
): Promise<Answered> {
  const no = (why: string, reply: GuruReply, news?: News): Answered => {
    refused(why);
    return { reply, news };
  };
  if (!ask.question.trim()) return no("empty", { ok: false, error: "empty" });
  // before everything else, also before the limits
  if (soundsLikeCrisis(ask.question)) return { reply: { ok: true, crisis: true } };
  if (!ask.agreed) return no("no-consent", { ok: false, error: "no-consent" });
  const secret = await secretOf();
  const ledger = ledgerFromEnv();
  try {
    if (!ledger) return no("no-store", { ok: false, error: "off" });
    if (!(await guruIsOn(now))) return no("off", { ok: false, error: "off" });
    if (!fromOurPage(caller)) return no("foreign-page", { ok: false, error: "old-page" });
    const page = await checkPage(ask.page, caller.ip, secret, now);
    if (!page) return no("page-token", { ok: false, error: "old-page" });

    const k = await knowledge();
    const known = readyAnswer(ask, k) ?? (await recall(ask, secret, now));
    if (known) return { reply: { ok: true, answer: known } };

    if (!loop.hit(caller.ip, now))
      return no("visitor-loop", {
        ok: true,
        pause: "visitor",
        again: now + GURU_VISITOR_WINDOW_MS,
      });
    const id = await knownVisitor(ask.visitor, secret, now);
    const fresh = id ? null : await newVisitor(secret, now);
    const who = { ip: caller.ip, page, visitor: id ?? fresh?.id ?? "", secret };
    const held = await reserve(ledger, who, worstOfAsk(ask, k), now);
    if (held.stop === "answers")
      return no(held.limit, { ok: true, pause: "answers", quota: held.quota });
    if (held.stop) {
      const reply: GuruReply = { ok: true, pause: held.stop, again: held.again };
      const today = held.limit === "money-day" ? { today: millionths(GURU.money.day) } : {};
      const news = held.limit.startsWith("money") ? { ...today, trouble: "money" as const } : {};
      return no(held.limit, reply, news);
    }
    // before anything can go wrong or be stopped: this question counts for that number already
    if (fresh) send({ type: "visitor", token: fresh.token, until: fresh.until });

    const bill = new Bill();
    let seen = false; // did the reader see anything of the answer?
    const watched = (event: GuruEvent) => {
      if (event.type === "text" && event.paragraphs.length && !gone.aborted) seen = true;
      send(event);
    };
    const { reply, broke } = await paidReply(ask, k, watched, gone, bill, secret, now);
    // what could be read counts, however it ends; somebody in a crisis is never counted
    const counts = !("crisis" in reply) && (seen || isAnswer(reply));
    const quota = held.settle(bill.total, counts);
    return {
      reply: "answer" in reply || (counts && !reply.ok) ? { ...reply, quota } : reply,
      news: {
        today: held.today + bill.total,
        month: held.month + bill.total,
        ...(broke ? { trouble: "model" as const } : gone.aborted ? {} : { answered: true }),
      },
    };
  } catch (error) {
    console.error("[guru] no answer", failure(error));
    return { reply: { ok: false, error: "api-error" }, news: { trouble: "store" } };
  }
}

type PaidReply = Extract<
  GuruReply,
  { answer: unknown } | { crisis: true } | { error: "api-error" | "filtered" }
>;

/** Help lines, a failure and "this is not what I am here for" are no answers and cost the reader none. */
const isAnswer = (reply: PaidReply): boolean => "answer" in reply && reply.answer.kind !== "off";

/** The part that costs money. It never throws: whatever happened, the bill has to be settled. `broke`: the
 *  model or the way to it failed, not the reader. */
async function paidReply(
  ask: GuruAsk,
  k: Knowledge,
  send: (event: GuruEvent) => void,
  gone: AbortSignal,
  bill: Bill,
  secret: string,
  now: number,
): Promise<{ reply: PaidReply; broke?: boolean }> {
  try {
    const { crisis, answer, dropped, gendered, cut, filtered, tokens } = await answerQuestion(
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
      filtered,
      usd: dollars(bill.total),
      ...tokens,
      ...dropped,
      gendered,
    });
    if (crisis) return { reply: { ok: true, crisis: true } };
    if (filtered) return { reply: { ok: false, error: "filtered" } };
    if (cut) return { reply: { ok: false, error: "api-error" } };
    await remember(ask, answer, secret, now);
    return { reply: { ok: true, answer } };
  } catch (error) {
    if (gone.aborted) console.info("[guru] the reader left", { usd: dollars(bill.total) });
    else console.error("[guru] no answer", failure(error), { usd: dollars(bill.total) });
    return { reply: { ok: false, error: "api-error" }, broke: !gone.aborted };
  }
}
