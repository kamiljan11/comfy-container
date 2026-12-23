/**
 * AI assistant backend — server-only. Uses Anthropic Claude directly (ANTHROPIC_API_KEY,
 * never shipped to browser). The system prompt (the bot's knowledge base) is in
 * bot.prompt.ts, the facts it takes from the site in bot.facts.ts.
 */
import { createAnthropic } from "@ai-sdk/anthropic";
import { getRequestHeader } from "@tanstack/react-start/server";
import { generateText } from "ai";
import { type Lang } from "../i18n";
import { CONTACT } from "../lib/social";
import { systemPrompt } from "./bot.prompt";
import { createLimiter } from "./rateLimit";

const MODEL = "claude-haiku-4-5-20251001";
/** For the whole call, retries included; after that the visitor gets the polite fallback. */
const TIME_LIMIT_MS = 25_000;

// Every question costs money on the paid key, and anybody can call the server function in a loop.
// In memory, per server instance: a brake, not a hard ceiling (rateLimit.ts, docs/RUNBOOK.md).
/**
 * For everybody together in an hour: far above what real visitors ask, and it bounds the bill of a
 * loop. It counts questions only and remembers nothing about who asked.
 */
export const BOT_MAX_PER_HOUR = 200;
const everybody = createLimiter({ windowMs: 60 * 60_000, max: BOT_MAX_PER_HOUR, maxKeys: 1 });

export type BotMessage = { role: "user" | "assistant"; content: string };
export type BotError = "unconfigured" | "empty" | "prompt-error" | "api-error";
export type BotResult = { ok: true; text: string } | { ok: false; error: BotError };

/**
 * The chat bubble renders raw text, so any markdown the model emits shows up as
 * literal `**asterisks**`. The system prompt forbids it; this makes it true
 * regardless of whether the model obeys.
 */
function plain(s: string): string {
  return s
    .replace(/```[\s\S]*?```/g, (b) => b.replace(/```\w*\n?/g, "")) // fenced code
    .replace(/(\*\*\*|___)(.+?)\1/g, "$2") // bold+italic
    .replace(/(\*\*|__)(.+?)\1/g, "$2") // bold
    .replace(/(?<![\w*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![\w*])/g, "$1") // italic
    .replace(/(?<![\w_])_(?!\s)([^_\n]+?)(?<!\s)_(?![\w_])/g, "$1") // italic, underscores
    .replace(/`([^`\n]+)`/g, "$1") // inline code
    .replace(/^\s{0,3}#{1,6}\s+/gm, "") // headings
    .replace(/^\s{0,3}[-*+]\s+/gm, "") // bullets
    .replace(/^\s{0,3}>\s?/gm, "") // block quotes
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1 ($2)") // links
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * What went wrong, for the log: kind and HTTP status only. Never the message or the request, which
 * can carry what the visitor wrote. The SDK wraps the last failure after its retries (lastError).
 */
function failure(error: unknown): { kind: string; status?: number } {
  if (typeof error !== "object" || error === null) return { kind: typeof error };
  const last = "lastError" in error ? error.lastError : undefined;
  if (typeof last === "object" && last !== null) return failure(last);
  const kind = "name" in error && typeof error.name === "string" ? error.name : "unknown";
  return "statusCode" in error && typeof error.statusCode === "number"
    ? { kind, status: error.statusCode }
    : { kind };
}

const PAUSE: Record<Lang, string> = {
  en: `I am getting a lot of questions right now, so I need a short break. Kamil will gladly answer himself: ${CONTACT.email}.`,
  pl: `Dostaję teraz dużo pytań, więc robię krótką przerwę. Kamil chętnie odpowie sam: ${CONTACT.email}.`,
};

/** For an empty reply of the model. */
const UNSURE: Record<Lang, string> = {
  en: `I am not certain — reach Kamil at ${CONTACT.email}.`,
  pl: `Nie mam na to pewnej odpowiedzi. Napisz do Kamila: ${CONTACT.email}.`,
};

/** The page keeps its language in the address (?lang=, src/hooks/useLang.ts). Pure. */
export function pageLang(referer: string | null | undefined): Lang {
  return /[?&]lang=pl(?:[&#]|$)/.test(referer ?? "") ? "pl" : "en";
}

export async function runBot(messages: BotMessage[]): Promise<BotResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.warn("[bot] ANTHROPIC_API_KEY not set — assistant disabled");
    return { ok: false, error: "unconfigured" };
  }

  const clean = messages
    .filter(
      (m) =>
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim(),
    )
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (!clean.length) return { ok: false, error: "empty" };

  const now = Date.now();
  const lang = pageLang(getRequestHeader("referer"));
  if (!everybody.hit("all", now)) {
    console.warn("[bot] rate-limited: hourly cap");
    // a normal answer, not an error: for an error the chat says that something is broken
    return { ok: true, text: PAUSE[lang] };
  }

  let system: string;
  try {
    system = systemPrompt(new Date(now).toISOString().slice(0, 10));
  } catch (error) {
    // our own data is broken (e.g. a renamed line on the CV): its message names the place
    console.error("[bot] the prompt cannot be built", String(error));
    return { ok: false, error: "prompt-error" };
  }

  try {
    const anthropic = createAnthropic({ apiKey });

    const res = await generateText({
      model: anthropic(MODEL),
      system,
      messages: clean,
      timeout: TIME_LIMIT_MS,
    });
    const text = plain(res.text || "");
    return { ok: true, text: text || UNSURE[lang] };
  } catch (error) {
    console.error("[bot] no answer", failure(error));
    return { ok: false, error: "api-error" };
  }
}
