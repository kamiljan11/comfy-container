/**
 * The paid call: asks the model, passes the text on while it comes, stops when nobody reads any more,
 * and keeps count of what every attempt really cost.
 */
import { createAnthropic } from "@ai-sdk/anthropic";
import { APICallError, streamText } from "ai";
import { GURU } from "../lib/guru/settings";
import { withChosenModel, type CallLimits } from "./chatModel";
import { costOf, hasPrice, worstCost } from "./guru.price";
import { MODEL } from "./model";

/** The model named in the store may fail and the built-in one answer: two calls for one question. */
const CALLS_AT_MOST = 2;

/** Tokens of a prompt, never too few: these books have 3.0 characters a token (measured 2026-12-24). */
const tokensAtMost = (text: string): number => Math.ceil(text.length / 2.7);

const worstOne = (p: Prompt): number =>
  worstCost(MODEL, tokensAtMost(p.system + p.message), p.maxOutput);

/** What has to be set aside for these calls, before the first of them. */
export const worstOf = (...prompts: Prompt[]): number =>
  CALLS_AT_MOST * prompts.reduce((sum, p) => sum + worstOne(p), 0);

export interface Prompt {
  system: string;
  message: string;
  maxOutput: number;
  /** Off for the first step, which is a choice from a list. */
  think: boolean;
  timeLimitMs: number;
}

export interface Told {
  text: string;
  finishReason: string;
  /** For the log and the evaluation. */
  tokens: { input: number; cached: number; output: number };
}

export class Bill {
  /** Millionths of a dollar. */
  total = 0;
}

export async function askModel(
  prompt: Prompt,
  on: { start: () => void; text: (soFar: string) => void },
  gone: AbortSignal,
  bill: Bill,
): Promise<Told> {
  const anthropic = createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const worst = worstOne(prompt);

  const once = async (stored: string, limits: CallLimits): Promise<Told> => {
    // without a known price the ceiling in money would mean nothing
    const name = hasPrice(stored) ? stored : MODEL;
    // dear until proven cheaper: a cut or timed-out call is billed by the provider, but tells no usage
    bill.total += worst;
    on.start();
    let text = "";
    try {
      const result = streamText({
        model: anthropic(name),
        // the rules, the contents and the sources are written into the model's cache for five minutes,
        // so that the next call pays a tenth for them; what changes stands behind that mark
        system: {
          role: "system",
          content: prompt.system,
          providerOptions: { anthropic: { cacheControl: { type: "ephemeral" } } },
        },
        messages: [{ role: "user", content: prompt.message }],
        maxOutputTokens: prompt.maxOutput,
        providerOptions: {
          anthropic: { effort: "low", thinking: { type: prompt.think ? "adaptive" : "disabled" } },
        },
        maxRetries: 1,
        timeout: limits.timeout,
        abortSignal: gone,
        onError: () => {}, // thrown below; the default prints the whole error, question included
      });
      for await (const part of result.fullStream) {
        if (part.type === "error") throw part.error;
        if (part.type === "abort") throw new Error("aborted");
        if (part.type === "text-delta") {
          text += part.text;
          on.text(text);
        }
      }
      const usage = await result.usage;
      const input = usage.inputTokens ?? 0;
      const cached = usage.inputTokenDetails.cacheReadTokens ?? 0;
      const output = usage.outputTokens ?? 0;
      const cacheWrite = usage.inputTokenDetails.cacheWriteTokens ?? 0;
      bill.total += costOf(name, { input, cacheRead: cached, cacheWrite, output }) - worst;
      return { text, finishReason: await result.finishReason, tokens: { input, cached, output } };
    } catch (error) {
      // refused before the first word: nothing was generated and nothing is billed
      if (!text && isRefusedCall(error)) bill.total -= worst;
      throw error;
    }
  };
  const { result } = await withChosenModel("guru", prompt.timeLimitMs, once);
  return result;
}

function isRefusedCall(error: unknown): boolean {
  const last =
    typeof error === "object" && error !== null && "lastError" in error ? error.lastError : error;
  return APICallError.isInstance(last) && last.statusCode !== undefined && last.statusCode >= 400;
}
