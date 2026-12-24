/**
 * Which Claude model answers. The name in model.ts is built in; a value in the Vercel configuration
 * store can replace it without a deploy and be taken back the same way (docs/RUNBOOK.md, ADR 0002).
 * Whatever is wrong with the store or with the stored model, the built-in one answers.
 */
import { MODEL } from "./model";

export const STORE_KEY = "chatModel";
/** A visitor is waiting: a slow store is not waited for. */
export const STORE_TIME_LIMIT_MS = 500;
/** Whole literals: nothing is put together in the first argument of a log call. */
const LOG_LINE = { bot: "[bot] model", lead: "[lead] model" } as const;
/** Only this family, because the settings in model.ts are made for it. */
const ALLOWED = /^claude-haiku-\d{1,2}(-\d{1,2})?(-\d{8})?$/;

/** Why this model answered. "failed" = the stored one did not, so the built-in one did. */
export type Why = "store" | "no-store" | "empty" | "strange" | "slow" | "unreachable" | "failed";
export type Choice = { model: string; why: Why };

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
 * replaced by the built-in one in the same request. Writes one log line: who answered and why.
 */
export async function withChosenModel<T>(
  tag: keyof typeof LOG_LINE,
  limitMs: number,
  generate: (model: string, limits: CallLimits) => Promise<T>,
): Promise<{ result: T } & Choice> {
  const choice = await chosenModel();
  const answered = (result: T, model: string, why: Why) => {
    console.info(LOG_LINE[tag], { model, why });
    return { result, model, why };
  };
  if (choice.model !== MODEL) {
    try {
      // one retry: a refusal is not retried at all, anything passing gets a second try
      const limits = { timeout: Math.round(limitMs * 0.6), maxRetries: 1 };
      return answered(await generate(choice.model, limits), choice.model, "store");
    } catch {
      return answered(await generate(MODEL, { timeout: limitMs }), MODEL, "failed");
    }
  }
  return answered(await generate(MODEL, { timeout: limitMs }), MODEL, choice.why);
}
