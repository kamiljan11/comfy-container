import { CONTACT } from "./social";
import { type ChatTexts } from "./chatTexts";
import type { BotResult } from "../server/bot.server";

/** What the chat window decides, without the window: pure functions, src/components/ChatBot.tsx draws. */

export type Chip = {
  label: string;
  act: "send" | "wizard" | "pick" | "free" | "wlink" | "lead";
  value?: string;
  href?: string;
  cta?: boolean;
};
export type Msg = {
  role: "user" | "assistant";
  content: string;
  /** false while the answer is still being typed out on the screen */
  typed?: boolean;
  suggestions?: string[];
  failed?: boolean;
  chips?: Chip[];
};

/** Splits off the last line "SUGGESTED: a | b | c", which the prompt asks the model for. */
export function parseReply(text: string): { body: string; suggestions: string[] } {
  const m = /\n?\s*SUGGESTED:\s*([^\n]*)\s*$/i.exec(text);
  if (!m) return { body: text.trim(), suggestions: [] };
  const suggestions = m[1]
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);
  return { body: text.slice(0, m.index).trim() || text.trim(), suggestions };
}

export type TextPart = { text: string; href?: string };
export type TextRun = { bold: boolean; parts: TextPart[] };

const MAIL = "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}";
const LINK_RE = new RegExp(`(${MAIL}|(?:https?://|wa\\.me/)[^\\s)]+)`, "g");
const MAIL_RE = new RegExp(`^${MAIL}$`);

function linkParts(text: string): TextPart[] {
  return text
    .split(LINK_RE)
    .filter(Boolean)
    .map((part) => {
      if (MAIL_RE.test(part)) return { text: part, href: `mailto:${part}` };
      if (/^https?:\/\//.test(part)) return { text: part, href: part };
      if (part.startsWith("wa.me/")) return { text: part, href: `https://${part}` };
      return { text: part };
    });
}

/** An answer as runs of plain and bold text, with addresses turned into links. */
export function textRuns(text: string): TextRun[] {
  const runs: TextRun[] = [];
  let last = 0;
  for (const m of text.matchAll(/\*\*([^*]+)\*\*|__([^_]+)__/g)) {
    if (m.index > last) runs.push({ bold: false, parts: linkParts(text.slice(last, m.index)) });
    runs.push({ bold: true, parts: linkParts(m[1] ?? m[2]) });
    last = m.index + m[0].length;
  }
  if (last < text.length) runs.push({ bold: false, parts: linkParts(text.slice(last)) });
  return runs;
}

export const greeting = (t: ChatTexts): Msg => ({
  role: "assistant",
  content: t.greet,
  typed: true,
});

/** What the server gets: the conversation without anything that belongs to the screen. */
export const transcript = (msgs: Msg[]) => msgs.map((m) => ({ role: m.role, content: m.content }));

/** The answer as a message. `null` is a call that did not come back at all. */
export function answerMsg(res: BotResult | null, t: ChatTexts): Msg {
  if (!res?.ok) return { role: "assistant", content: t.fallback, typed: false, failed: true };
  const { body, suggestions } = parseReply(res.text);
  return { role: "assistant", content: body, suggestions, typed: false, failed: false };
}

/** The conversation up to the last question, to ask it again; empty when nothing was asked. */
export function untilLastQuestion(msgs: Msg[]): Msg[] {
  return msgs.slice(0, msgs.map((m) => m.role).lastIndexOf("user") + 1);
}

export function wizardMsg(t: ChatTexts): Msg {
  return {
    role: "assistant",
    content: t.wizardIntro,
    typed: true,
    chips: t.wizard.map((o, i) => ({ label: o.label, act: "pick", value: String(i) })),
  };
}

/** The ready answer behind a wizard button, with the ways to reach Kamil under it. */
export function wizardAnswer(t: ChatTexts, index: string): Msg | null {
  const chosen = t.wizard[Number(index)];
  if (!chosen) return null;
  return {
    role: "assistant",
    content: chosen.reply,
    typed: false,
    chips: [
      { label: t.leadCta, act: "lead", cta: true },
      { label: "WhatsApp", act: "wlink", href: `https://${CONTACT.whatsapp}` },
      { label: "Email", act: "wlink", href: `mailto:${CONTACT.email}` },
      { label: t.moreLabel, act: "wizard" },
    ],
  };
}

export const leadSentMsg = (t: ChatTexts, email: string): Msg => ({
  role: "assistant",
  content: t.leadSent.replace("{email}", email),
  typed: false,
});

export type LeadStatus = "idle" | "sending" | "error";
/** An address and a message are enough; the server checks them properly (lead.server.ts). */
export const canSendLead = (status: LeadStatus, email: string, message: string): boolean =>
  status !== "sending" && email.trim() !== "" && message.trim() !== "";

export type Below =
  | { show: "nothing" }
  | { show: "starters" }
  | { show: "chips"; chips: Chip[] }
  | { show: "retry" }
  | { show: "followups"; questions: string[] };

/** What stands under the conversation: one thing at a time, and nothing while an answer is coming. */
export function below(msgs: Msg[], busy: boolean): Below {
  const last = msgs.at(-1);
  if (busy) return { show: "nothing" };
  if (msgs.length === 1) return { show: "starters" };
  if (last?.role !== "assistant" || !last.typed) return { show: "nothing" };
  if (last.chips?.length) return { show: "chips", chips: last.chips };
  if (last.failed) return { show: "retry" };
  return { show: "followups", questions: last.suggestions ?? [] };
}
