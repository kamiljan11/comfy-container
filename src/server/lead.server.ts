/**
 * Lead delivery — server-only. Receives a visitor's message from the chat,
 * writes a short AI brief, and emails it to Kamil via Resend. The recipient is
 * hardcoded to Kamil, so this is NOT an open relay — the worst an abuser can do
 * is mail Kamil's own inbox.
 *
 * Enable: set RESEND_API_KEY and ANTHROPIC_API_KEY as env vars on the host (Vercel).
 * For best deliverability also verify a domain in Resend and set RESEND_FROM to a
 * sender on that domain (e.g. "kamiljan.com <bot@kamiljan.com>"). Until then it
 * falls back to Resend's onboarding sender, which can only deliver to Kamil's own
 * Resend account email. Without the key the bot degrades to direct WhatsApp/email.
 */
import { createAnthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";
import { getRequestHeader } from "@tanstack/react-start/server";
import { withChosenModel } from "./chatModel";
import { isCut, MODEL_SETTINGS } from "./model";
import { createLimiter, firstForwardedIp } from "./rateLimit";
import { isValidEmail } from "../lib/emailShape";
import { serviceBrief, type ServiceFormInput } from "../lib/serviceForm";
import {
  createResend,
  upsertContact,
  type ContactWrite,
  type Resend,
} from "./resendContacts.server";

export { isValidEmail };

/** The mail to Kamil waits for the brief, retries included; after that it goes out without one. */
export const BRIEF_TIME_LIMIT_MS = 15_000;

// Input caps — keep the brief prompt small and the lead email readable, and
// bound how much of a visitor's own input we ever forward or pay to summarize.
const MAX_TRANSCRIPT_MESSAGES = 20; // how many chat turns feed the AI brief / email
const MAX_CONVERSATION_CHARS = 6000; // chat history truncation before it hits the model
const MAX_NAME_CHARS = 120;
const MAX_EMAIL_CHARS = 160;
/** Exported for the test that the longest service form fits. */
export const MAX_MESSAGE_CHARS = 4000;
const MIN_MESSAGE_CHARS = 2;

export type LeadMessage = { role: "user" | "assistant"; content: string };
export type LeadInput = {
  name?: string;
  email?: string;
  message?: string;
  transcript?: LeadMessage[];
  hp?: string; // honeypot, real users never fill this
  /** "chat", or the path of the page the consultation form sat on (e.g. "/kontakt"). */
  source?: string;
  /** A dedicated service form: its answers are checked and written out here, `message` is ignored. */
  form?: ServiceFormInput;
};
export type LeadResult = { ok: true } | { ok: false; error: string };

// Every accepted lead costs an Anthropic call and a Resend send, and the
// server function can be POSTed to directly, so the honeypot bounds nothing.
// Per client: 5 in 10 minutes, then refused. Per instance: past 40 an hour
// the email still goes out, only without the AI brief — a global refusal
// would let one script lock real visitors out. See rateLimit.ts for why
// in-memory is enough here.
/** Window of the per-client limit; the privacy policy states it ("10 minut"), privacy.test.ts pins both. */
export const LEAD_CLIENT_WINDOW_MS = 10 * 60_000;
const perClient = createLimiter({ windowMs: LEAD_CLIENT_WINDOW_MS, max: 5 });
const briefBudget = createLimiter({ windowMs: 60 * 60_000, max: 40 });
// Contact writes per instance: the address is never verified, so a script must not be able to
// fill the list (or the plan's contact limit) with other people's addresses. Past 30 an hour the
// lead is still emailed, only not filed.
const contactBudget = createLimiter({ windowMs: 60 * 60_000, max: 30 });
// The visitor waits at most this long for the contact write; the email decides the result.
const CONTACT_DEADLINE_MS = 4_000;

// A page path as the consultation form sends it; anything else is not stored.
const PAGE_RX = /^\/[a-z0-9/_-]{0,80}$/;

/**
 * The Resend contact for one lead, so every lead lands in the same list as the course waitlist.
 * A NEW contact is created unsubscribed: writing to Kamil is not consent to a newsletter, so a
 * broadcast to the list never reaches a lead. An existing contact is not touched at all
 * (`createOnly`): the address is unverified, so a lead must not change anyone's contact, and the
 * first lead's date and page stay. The name goes to `lead_imie`, not first_name. Pure: `at` is
 * passed in.
 */
export function leadContact(
  lead: { name: string; email: string; source?: string },
  at: Date,
): ContactWrite {
  const page = lead.source && PAGE_RX.test(lead.source) ? lead.source : "";
  return {
    email: lead.email.toLowerCase(),
    properties: {
      lead_zrodlo: page ? "formularz" : "czat",
      lead_strona: page || "brak",
      lead_imie: lead.name || "brak",
      lead_data: at.toISOString().slice(0, 10),
    },
    unsubscribed: true,
    tag: "lead",
    createOnly: true,
  };
}

/** HTML-escape a string. Pure — exported for tests, no I/O. */
export function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
/** HTML-escape then turn newlines into <br/>. Pure — exported for tests, no I/O. */
export function br(s: string) {
  return esc(s).replace(/\n/g, "<br/>");
}

async function buildBrief(transcript: LeadMessage[], message: string): Promise<string> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    console.warn("[lead] ANTHROPIC_API_KEY missing, sending without an AI brief");
    return "";
  }
  try {
    const gateway = createAnthropic({ apiKey: key });
    const convo = transcript
      .slice(-MAX_TRANSCRIPT_MESSAGES)
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n")
      .slice(0, MAX_CONVERSATION_CHARS);
    const { result: res } = await withChosenModel("lead", BRIEF_TIME_LIMIT_MS, (name, limits) =>
      generateText({
        model: gateway(name),
        system:
          "You write a 2-3 sentence brief of a website lead for the site owner (Kamil Jan). Cover who they seem to be, what they want, and any urgency or hiring signal. Plain text, no preamble, no markdown.",
        messages: [
          {
            role: "user",
            content: `Visitor message:\n${message}\n\nChat so far:\n${convo || "(none)"}`,
          },
        ],
        ...limits,
        ...MODEL_SETTINGS,
      }),
    );
    // half a brief could lose the part that matters; the message and the chat are in the mail anyway
    if (isCut(res.finishReason)) {
      console.warn("[lead] AI brief cut, sending without it", { finishReason: res.finishReason });
      return "";
    }
    return (res.text || "").trim();
  } catch (err) {
    console.warn("[lead] AI brief failed, sending without it", { error: String(err) });
    return "";
  }
}

/**
 * Sends the lead to Kamil, then (only once it is delivered) saves it as a Resend contact. The visitor's result is the
 * email's: a lead that reached Kamil's inbox is delivered even if the list write failed (it is logged).
 */
export async function sendLead(input: LeadInput): Promise<LeadResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[lead] RESEND_API_KEY missing, lead not sent");
    return { ok: false, error: "unconfigured" };
  }

  // Honeypot: a bot filled the hidden field — silently accept and drop.
  if (input.hp && input.hp.trim()) return { ok: true };

  const now = Date.now();
  if (!perClient.hit(firstForwardedIp(getRequestHeader("x-forwarded-for")), now)) {
    console.warn("[lead] rate-limited: too many leads from one client");
    return { ok: false, error: "rate-limited" };
  }

  const name = (input.name || "")
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, MAX_NAME_CHARS);
  const email = (input.email || "").replace(/\s+/g, "").slice(0, MAX_EMAIL_CHARS);
  // the text of a service form is made here from the checked answers, never taken from the request
  const brief = input.form ? serviceBrief(input.form) : null;
  if (input.form && !brief) {
    console.warn("[lead] service form refused: an answer does not hold", { form: input.form.slug });
    return { ok: false, error: "bad-answers" };
  }
  const source = brief?.source ?? input.source;
  const message = (brief?.message ?? input.message ?? "").trim().slice(0, MAX_MESSAGE_CHARS);
  const transcript = Array.isArray(input.transcript)
    ? input.transcript.slice(-MAX_TRANSCRIPT_MESSAGES)
    : [];
  if (message.length < MIN_MESSAGE_CHARS) return { ok: false, error: "empty" };
  if (!isValidEmail(email)) return { ok: false, error: "bad-email" };

  const summary = briefBudget.hit("all", now) ? await buildBrief(transcript, message) : "";
  const tr = transcript
    .map((m) => `${m.role === "user" ? "Visitor" : "Bot"}: ${m.content}`)
    .join("\n");
  const from = process.env.RESEND_FROM || "kamiljan.com (bot) <leads@mountaincar.is>";
  const to = process.env.LEAD_TO || "hello@kamiljan.com";

  const html =
    `<h2 style="margin:0 0 12px">New lead from kamiljan.com</h2>` +
    `<p><b>Name:</b> ${esc(name || "(not given)")}<br/><b>Email:</b> ${esc(email)}</p>` +
    `<p><b>Message:</b><br/>${br(message)}</p>` +
    (summary ? `<p><b>AI brief:</b><br/>${br(summary)}</p>` : "") +
    (tr
      ? `<hr/><p style="color:#888;font-size:13px"><b>Chat transcript:</b><br/>${br(tr)}</p>`
      : "");
  const text =
    `New lead from kamiljan.com\n\nName: ${name || "(not given)"}\nEmail: ${email}\n\nMessage:\n${message}\n\n` +
    (summary ? `AI brief:\n${summary}\n\n` : "") +
    (tr ? `--- transcript ---\n${tr}` : "");

  const resend = createResend(apiKey);
  // The email first, then the contact: Resend allows 10 requests a second for the whole team
  // (no burst), and a contact write can take several requests. Sent side by side they could push
  // the email into a 429, and the email is the only thing that must not be lost (PR #139 review).
  const sent = await deliverLead(resend, {
    from,
    to: [to],
    reply_to: email,
    subject: `New lead from kamiljan.com${brief ? `, ${brief.service}` : ""}: ${name || email}`,
    html,
    text,
  });
  // Only a delivered lead is filed: on send-failed the visitor is told to write again, and an
  // address nobody's lead reached Kamil with must not land in the list (PR #139 review).
  if (sent.ok) await fileLead(resend, leadContact({ name, email, source }, new Date(now)), now);
  return sent;
}

/** Files the lead in Resend Contacts, within the hourly budget and a short deadline. Never throws. */
async function fileLead(resend: Resend, c: ContactWrite, now: number): Promise<boolean> {
  if (!contactBudget.hit("all", now)) {
    console.warn("[lead] contact budget spent this hour, lead emailed but not filed");
    return false;
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<boolean>((resolve) => {
    timer = setTimeout(() => {
      console.warn("[lead] contact write slower than the deadline, not awaited", {
        deadlineMs: CONTACT_DEADLINE_MS,
      });
      resolve(false);
    }, CONTACT_DEADLINE_MS);
  });
  try {
    return await Promise.race([upsertContact(resend, c), deadline]);
  } finally {
    clearTimeout(timer);
  }
}

async function deliverLead(resend: Resend, msg: Record<string, unknown>): Promise<LeadResult> {
  try {
    // Same client as the contact write: 10 s timeout, so a hung Resend never holds the form.
    const r = await resend("/emails", "POST", msg);
    if (!r.ok) {
      console.error("[lead] Resend rejected the email", { status: r.status });
      return { ok: false, error: "send-failed" };
    }
    return { ok: true };
  } catch (err) {
    console.error("[lead] Resend request failed", { error: String(err) });
    return { ok: false, error: "send-failed" };
  }
}
