/**
 * The paid call: asks the model, passes the text on while it comes, stops when nobody reads any more,
 * and keeps count of what every attempt really cost.
 */
import { createAnthropic } from "@ai-sdk/anthropic";
import { APICallError, streamText } from "ai";
import { costOf, worstCost, type Usage } from "./guru.price";
import { MODEL } from "./model";

/**
 * Tokens of a prompt, never too few: these books have 3.0 characters a token (measured 2026-12-24).
 * Letters beyond plain English can cost more than a token each.
 */
function tokensAtMost(text: string): number {
  const plain = text.match(/[\x20-\x7e\n]/g)?.length ?? 0;
  return Math.ceil(plain / 2.7) + 2 * (text.length - plain);
}

const worstOne = (p: Prompt): number =>
  worstCost(MODEL, tokensAtMost(p.system + p.message), p.maxOutput);

/** What has to be set aside for these calls, before the first of them. */
export const worstOf = (...prompts: Prompt[]): number =>
  prompts.reduce((sum, p) => sum + worstOne(p), 0);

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

/**
 * One call of the built-in model, not of the one the configuration store may name for the site chat: the
 * ceiling in dollars holds only for a model with a known price, and that takes a deploy anyway.
 */
export async function askModel(
  prompt: Prompt,
  on: { start: () => void; text: (soFar: string) => void },
  gone: AbortSignal,
  bill: Bill,
): Promise<Told> {
  const anthropic = createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const worst = worstOne(prompt);
  // dear until proven cheaper: a cut or timed-out call is billed by the provider, but tells no usage
  let booked = worst;
  bill.total += booked;
  const correct = (usage: Usage) => {
    const now = costOf(MODEL, usage);
    bill.total += now - booked;
    booked = now;
  };
  on.start();
  let text = "";
  try {
    const result = streamText({
      model: anthropic(MODEL),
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
      timeout: prompt.timeLimitMs,
      abortSignal: gone,
      includeRawChunks: true, // for the first one, see `confirmed`
      onError: () => {}, // thrown below; the default prints the whole error, question included
    });
    for await (const part of result.fullStream) {
      if (part.type === "error") throw part.error;
      if (part.type === "abort") throw new Error("aborted");
      // the question is counted now; of the answer only its longest length is known
      const asked = part.type === "raw" && confirmed(part.rawValue);
      if (asked) correct({ ...asked, output: prompt.maxOutput });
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
    // a stream that ended before its last word tells no usage: then the price booked above stays
    if (usage.inputTokens !== undefined && usage.outputTokens !== undefined)
      correct({ input, cacheRead: cached, cacheWrite, output });
    return { text, finishReason: await result.finishReason, tokens: { input, cached, output } };
  } catch (error) {
    // refused before the first word: nothing was generated and nothing is billed
    if (!text && isRefusedCall(error)) bill.total -= booked;
    throw error;
  }
}

/** What the provider says of the question before the first word: only so can a call that breaks off, or that
 *  the reader leaves, be booked near its real price. Null for every other piece of the stream. */
function confirmed(chunk: unknown): Omit<Usage, "output"> | null {
  const { type, message } = (chunk ?? {}) as {
    type?: string;
    message?: { usage?: Record<string, unknown> };
  };
  const usage = type === "message_start" ? message?.usage : undefined;
  if (!usage || typeof usage.input_tokens !== "number") return null;
  const cacheRead = Number(usage.cache_read_input_tokens ?? 0);
  const cacheWrite = Number(usage.cache_creation_input_tokens ?? 0);
  return { input: usage.input_tokens + cacheRead + cacheWrite, cacheRead, cacheWrite };
}

function isRefusedCall(error: unknown): boolean {
  const last =
    typeof error === "object" && error !== null && "lastError" in error ? error.lastError : error;
  return APICallError.isInstance(last) && last.statusCode !== undefined && last.statusCode >= 400;
}
