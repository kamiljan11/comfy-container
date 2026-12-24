/**
 * Which Claude model answers. The name in model.ts is built in; a value in the Vercel configuration
 * store can replace it without a deploy and be taken back the same way (docs/RUNBOOK.md, ADR 0002).
 * Whatever is wrong with the store or with the stored model, the built-in one answers.
 */
import { isCut, MODEL } from "./model";

export const STORE_KEY = "chatModel";
/** A visitor is waiting: a slow store is not waited for. */
export const STORE_TIME_LIMIT_MS = 500;
/** A stored model that keeps failing is left alone for a while, so that not every visitor waits for it. */
export const PAUSE_AFTER_MISSES = 2;
export const PAUSE_MS = 10 * 60_000;
/** An answer that took more than this share of the whole time limit counts as a miss too. */
const SLOW_SHARE = 0.4;
/** Whole literals: nothing is put together in the first argument of a log call. */
const LOG_LINE = { bot: "[bot] model", lead: "[lead] model" } as const;
const MISS_LINE = { bot: "[bot] stored model failed", lead: "[lead] stored model failed" } as const;
/** Only this family, because the settings in model.ts are made for it. */
const ALLOWED = /^claude-haiku-\d{1,2}(-\d{1,2})?(-\d{8})?$/;

/**
 * Why this model answered. "failed" = the stored one did not, so the built-in one did; "paused" = it
 * missed too often just before, so it was not asked.
 */
export type Why =
  "store" | "no-store" | "empty" | "strange" | "slow" | "unreachable" | "failed" | "paused";
export type Choice = { model: string; why: Why };

/**
 * Kind and HTTP status of a failed call, for the log. Never the error's message or cause: those
 * can carry what the visitor wrote. The SDK wraps the last failure after its retries (lastError).
 */
export function failure(error: unknown): { kind: string; status?: number } {
  if (typeof error !== "object" || error === null) return { kind: typeof error };
  const last = "lastError" in error ? error.lastError : undefined;
  if (typeof last === "object" && last !== null) return failure(last);
  const kind = "name" in error && typeof error.name === "string" ? error.name : "unknown";
  return "statusCode" in error && typeof error.statusCode === "number"
    ? { kind, status: error.statusCode }
    : { kind };
}

/** In memory, per server instance, like the question limit. */
let watched = { model: "", misses: 0, until: 0 };

export const forgetMisses = () => {
  watched = { model: "", misses: 0, until: 0 };
};

function count(miss: boolean) {
  watched.misses = miss ? watched.misses + 1 : 0;
  if (watched.misses >= PAUSE_AFTER_MISSES) watched.until = Date.now() + PAUSE_MS;
}

export async function chosenModel(): Promise<Choice> {
  const builtIn = (why: Why): Choice => ({ model: MODEL, why });
  // set by Vercel when a store is connected to the project; the second name is the older one
  const connection = process.env.GLOBAL_CONFIG || process.env.EDGE_CONFIG;
  if (!connection) return builtIn("no-store");
  try {
    const url = new URL(connection);
    url.pathname = `${url.pathname.replace(/\/$/, "")}/item/${STORE_KEY}`;
    const res = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(STORE_TIME_LIMIT_MS),
    });
    if (res.status === 404) return builtIn("empty");
    if (!res.ok) return builtIn("unreachable");
    const value: unknown = await res.json();
    if (value === null || value === "") return builtIn("empty");
    if (typeof value !== "string" || !ALLOWED.test(value)) return builtIn("strange");
    return { model: value, why: "store" };
  } catch (error) {
    // the message could carry the address with its token, so only the kind is looked at
    return builtIn(
      error instanceof Error && error.name === "TimeoutError" ? "slow" : "unreachable",
    );
  }
}

export type CallLimits = { timeout: number; maxRetries?: number };

/**
 * Makes the call with the chosen model. A stored model that the API refuses, or that fails twice, is
 * replaced by the built-in one in the same request, and after two misses in a row (failed, slow,
 * empty or cut) it is not asked for ten minutes. One log line says who answered and why.
 */
export async function withChosenModel<T extends { text?: string; finishReason?: string }>(
  tag: keyof typeof LOG_LINE,
  limitMs: number,
  generate: (model: string, limits: CallLimits) => Promise<T>,
): Promise<{ result: T } & Choice> {
  const asked = Date.now();
  const choice = await chosenModel();
  // limitMs is for the whole answer: what the store and a failed try used is gone
  const left = () => limitMs - (Date.now() - asked);
  const answered = (result: T, model: string, why: Why) => {
    console.info(LOG_LINE[tag], { model, why });
    return { result, model, why };
  };
  const builtIn = async (why: Why) =>
    answered(await generate(MODEL, { timeout: left() }), MODEL, why);
  if (choice.model === MODEL) return builtIn(choice.why);
  // another name in the store starts with a clean sheet
  if (watched.model !== choice.model) watched = { model: choice.model, misses: 0, until: 0 };
  if (Date.now() < watched.until) return builtIn("paused");
  const started = Date.now();
  let result: T;
  try {
    // one retry: a refusal is not retried at all, anything passing gets a second try
    const limits = { timeout: Math.round(limitMs * 0.6), maxRetries: 1 };
    result = await generate(choice.model, limits);
  } catch (error) {
    count(true);
    console.warn(MISS_LINE[tag], failure(error));
    return builtIn("failed");
  }
  const slow = Date.now() - started > limitMs * SLOW_SHARE;
  count(slow || !result.text?.trim() || isCut(result.finishReason));
  return answered(result, choice.model, "store");
}
