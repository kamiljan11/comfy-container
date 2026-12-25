import { getRequestHeader } from "@tanstack/react-start/server";
import { createLimiter, firstForwardedIp } from "./rateLimit";
import { FREE_FILM_URL, isFreeFilmOut, premiereLabel } from "../lib/freeFilm";
import { esc, isValidEmail } from "./lead.server";
import { signToken, verifyToken } from "./waitlistToken";
import { createResend, upsertContact, type Resend } from "./resendContacts.server";
import {
  GOALS,
  LEVELS,
  isGoal,
  isLevel,
  type ExperienceLevel,
  type Goal,
} from "../lib/waitlistOptions";

/**
 * Waitlist for the paid Claude course (/kurs), with double opt-in, all through Resend:
 *   1. joinWaitlist: the form. Sends the person ONE Polish email: thanks + a signed confirmation
 *      link (waitlistToken.ts). Nothing is stored yet, so a stranger's address typed into the form
 *      never lands on the list and Kamil's inbox is not flooded by bots.
 *   2. confirmWaitlist: the click on /kurs/potwierdz. Saves the person as a Resend contact with the
 *      category properties (goal, experience) and, when KURS_SEGMENT_ID is set, adds them to that
 *      segment; then notifies Kamil (LEAD_TO) with the categories.
 */

export type WaitlistInput = {
  email?: string;
  name?: string;
  goal?: string;
  level?: string;
  hp?: string;
};
export type WaitlistError =
  "bad-email" | "bad-goal" | "rate-limited" | "unconfigured" | "send-failed";
export type WaitlistResult = { ok: true } | { ok: false; error: WaitlistError };
export type ConfirmError = "invalid" | "expired" | "rate-limited" | "unconfigured" | "save-failed";
export type ConfirmResult = { ok: true; name: string } | { ok: false; error: ConfirmError };

export type Signup = { email: string; name: string; goal: Goal; level: ExperienceLevel | "" };

const MAX_NAME_CHARS = 60;
const MAX_EMAIL_CHARS = 254;
export const WAITLIST_TAG = "kurs-claude";

const DEFAULT_SITE = "https://kamiljan.com";

// One person signs up once; 5 in 10 minutes from one client is already a script.
const perClient = createLimiter({ windowMs: 10 * 60_000, max: 5 });
const perClientConfirm = createLimiter({ windowMs: 10 * 60_000, max: 20 });
// The form mails any address it is given, so the per-IP brake alone does not protect a victim's
// inbox or the sender's reputation: cap mails per recipient and in total (per instance, see rateLimit.ts).
const perRecipient = createLimiter({ windowMs: 24 * 60 * 60_000, max: 2 });
const allSignups = createLimiter({ windowMs: 60 * 60_000, max: 60, maxKeys: 1 });

// A first name: letters, spaces, dot, hyphen, apostrophe. Anything else (a URL, an email, markup)
// is dropped rather than echoed into an email that goes out under Kamil's name.
const NAME_RX = /^\p{L}[\p{L} .'-]*$/u;

/** Trims, bounds and validates the fields. Pure. */
export function normalizeSignup(
  input: WaitlistInput,
): { ok: true; signup: Signup } | { ok: false; error: "bad-email" | "bad-goal" } {
  // Trim only: an inner space is a typo the visitor should fix, not something to glue into another address.
  const email = (input.email || "").trim().toLowerCase().slice(0, MAX_EMAIL_CHARS);
  const rawName = (input.name || "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME_CHARS);
  // A dot directly before a letter reads as a domain ("www.evil.example"), which mail apps auto-link.
  const name = NAME_RX.test(rawName) && !/\.\p{L}/u.test(rawName) ? rawName : "";
  if (!isValidEmail(email)) return { ok: false, error: "bad-email" };
  if (!isGoal(input.goal)) return { ok: false, error: "bad-goal" };
  const level = isLevel(input.level) ? input.level : "";
  return { ok: true, signup: { email, name, goal: input.goal, level } };
}

/** The Resend contact body for one confirmed signup. Pure. */
export function contactBody(s: Signup, segmentId?: string) {
  return {
    email: s.email,
    ...(s.name ? { first_name: s.name } : {}),
    unsubscribed: false,
    properties: {
      kurs_cel: s.goal,
      kurs_poziom: s.level || "brak",
      kurs_zrodlo: WAITLIST_TAG,
    },
    ...(segmentId ? { segments: [{ id: segmentId }] } : {}),
  };
}

/** The notice Kamil gets for one confirmed signup. Pure: `at` and the list outcome are passed in. */
export function buildWaitlistNotice(s: Signup, at: string, listed: boolean) {
  const who = s.name || "(bez imienia)";
  const goal = GOALS[s.goal];
  const level = s.level ? LEVELS[s.level] : "(nie podano)";
  const list = listed ? "zapisany w Resend (kontakty)" : "NIE zapisany w Resend, dopisz ręcznie";
  return {
    subject: `[kurs] zapis na listę (${s.goal}): ${s.email}`,
    text:
      `Potwierdzony zapis na listę pełnego kursu Claude (kamiljan.com/kurs)\n\n` +
      `Imię: ${who}\nE-mail: ${s.email}\nCel: ${goal}\nClaude: ${level}\n` +
      `Lista: ${list}\nTag: ${WAITLIST_TAG}\nKiedy: ${at}\n`,
    html:
      `<h2 style="margin:0 0 12px">Potwierdzony zapis na listę kursu</h2>` +
      `<p><b>Imię:</b> ${esc(who)}<br/><b>E-mail:</b> ${esc(s.email)}<br/>` +
      `<b>Cel:</b> ${esc(goal)}<br/><b>Claude:</b> ${esc(level)}<br/>` +
      `<b>Lista:</b> ${esc(list)}<br/><b>Tag:</b> ${WAITLIST_TAG}<br/><b>Kiedy:</b> ${esc(at)}</p>`,
  };
}

/**
 * One question in the confirmation email (kurs-content-sync 2026-12-19): the answers, in the
 * reader's own words, feed the page and the course. A reply goes straight to Kamil (reply_to).
 */
export const CONFIRM_QUESTION = "Z czym najbardziej chcesz, żeby Claude ci pomógł?";
export const CONFIRM_QUESTION_HINT =
  "Odpisz na tę wiadomość, wystarczy jedno zdanie. Odpowiedź trafi prosto do mnie.";

/** Who leads the lessons, in the words of /kurs (author.voice); waitlist.server.test.ts compares them. */
export const CLONE_LINE =
  "Lekcje, od pierwszej, prowadzi mój cyfrowy klon: głos i twarz zrobiła sztuczna inteligencja z moich nagrań. Za to, co mówi, odpowiadam ja.";

/**
 * The one email a signup gets: thanks in Polish plus the confirmation link. Pure. Only the name is
 * user input; it is already restricted by NAME_RX and escaped. Links are fixed, never built from input
 * except the token, whose alphabet is [A-Za-z0-9_.-]. `now` decides whether the free film is linked or
 * announced: before its premiere the link would lead to a private video.
 */
export function buildConfirmEmail(s: Signup, link: string, now: number) {
  const hello = s.name ? `Cześć ${s.name},` : "Cześć,";
  const filmOut = isFreeFilmOut(now);
  const filmSoon = `Darmowa część kursu wychodzi na YouTube ${premiereLabel("pl")}.`;
  const text = [
    hello,
    "",
    "dzięki za zapis na listę kursu „Claude od zera do pracy za ciebie”.",
    "",
    "Kliknij, żeby potwierdzić, że to Twój adres (link działa 7 dni):",
    link,
    "",
    "Bez kliknięcia nie zapiszę Cię na listę i nie napiszę więcej.",
    "",
    "Kurs jest w przygotowaniu. Gdy ruszy, dostaniesz ode mnie wiadomość jako jedna z pierwszych osób, razem z ceną i datą startu.",
    "Kurs jest tylko po polsku.",
    CLONE_LINE,
    "",
    filmOut
      ? `Zanim ruszy, możesz zacząć od darmowej części na YouTube: ${FREE_FILM_URL}`
      : filmSoon,
    "",
    `Jedno pytanie: ${CONFIRM_QUESTION}`,
    CONFIRM_QUESTION_HINT,
    "",
    "Jeśli to nie Ty, zignoruj tę wiadomość.",
    "",
    "Kamil Jan",
    "kamiljan.com",
  ].join("\n");
  const p = (s2: string) => `<p style="margin:0 0 14px;line-height:1.55">${s2}</p>`;
  const html =
    `<div style="font-family:Arial,sans-serif;font-size:16px;color:#10222b;max-width:560px">` +
    p(esc(hello)) +
    p("dzięki za zapis na listę kursu „Claude od zera do pracy za ciebie”.") +
    p("Kliknij, żeby potwierdzić, że to Twój adres (link działa 7 dni):") +
    `<p style="margin:0 0 18px"><a href="${link}" style="display:inline-block;background:#0e7490;color:#fff;` +
    `padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">Potwierdzam zapis</a></p>` +
    p("Bez kliknięcia nie zapiszę Cię na listę i nie napiszę więcej.") +
    p(
      "Kurs jest w przygotowaniu. Gdy ruszy, dostaniesz ode mnie wiadomość jako jedna z pierwszych osób, " +
        `razem z ceną i datą startu. Kurs jest tylko po polsku. ${CLONE_LINE}`,
    ) +
    p(
      filmOut
        ? `Zanim ruszy, możesz zacząć od darmowej części na YouTube: <a href="${FREE_FILM_URL}">obejrzyj darmowy kurs</a>`
        : filmSoon,
    ) +
    p(`<b>Jedno pytanie: ${CONFIRM_QUESTION}</b><br/>${CONFIRM_QUESTION_HINT}`) +
    p("Jeśli to nie Ty, zignoruj tę wiadomość.") +
    p("Kamil Jan<br/>kamiljan.com") +
    `</div>`;
  return { subject: "Potwierdź zapis na listę kursu Claude od zera", text, html };
}

/**
 * Saves a CONFIRMED signup as a Resend contact. The click on the confirmation link is fresh consent,
 * so an existing contact (someone who signs up again, or unsubscribed before) is resubscribed.
 */
export function saveContact(resend: Resend, s: Signup, segmentId?: string): Promise<boolean> {
  const b = contactBody(s, segmentId);
  return upsertContact(resend, {
    email: b.email,
    firstName: s.name || undefined,
    properties: b.properties,
    unsubscribed: false,
    resubscribe: true,
    segmentId,
    tag: "waitlist",
  });
}

async function sendEmail(resend: Resend, what: string, msg: Record<string, unknown>) {
  try {
    const r = await resend("/emails", "POST", msg);
    if (!r.ok) console.error("[waitlist] email rejected", { what, status: r.status });
    return r.ok;
  } catch (err) {
    console.error("[waitlist] email request failed", { what, error: String(err) });
    return false;
  }
}

export type SignupDeps = {
  resend: Resend;
  from: { notice: string; person: string };
  to: string;
  site: string;
  secret: string;
  segmentId?: string;
  now: () => number;
};

/** Step 1: sends the thanks + confirmation email. Stores nothing. */
export async function runSignup(s: Signup, d: SignupDeps): Promise<WaitlistResult> {
  const token = await signToken(
    { e: s.email, n: s.name, g: s.goal, l: s.level, t: d.now() },
    d.secret,
  );
  const link = `${d.site}/kurs/potwierdz?t=${token}`;
  const sent = await sendEmail(d.resend, "confirmation", {
    from: d.from.person,
    to: [s.email],
    reply_to: d.to,
    ...buildConfirmEmail(s, link, d.now()),
  });
  return sent ? { ok: true } : { ok: false, error: "send-failed" };
}

/** Step 2: the person clicked. Verifies the link, saves the contact, tells Kamil. */
export async function runConfirm(token: string, d: SignupDeps): Promise<ConfirmResult> {
  const v = await verifyToken(token, d.secret, d.now());
  if (!v.ok) return v;
  // Re-validate what the link carries: the signature proves we issued it, not that the rules are current.
  const n = normalizeSignup({
    email: v.payload.e,
    name: v.payload.n,
    goal: v.payload.g,
    level: v.payload.l,
  });
  if (!n.ok) return { ok: false, error: "invalid" };
  const s = n.signup;

  const listed = await saveContact(d.resend, s, d.segmentId).catch((err: unknown) => {
    console.error("[waitlist] contact request failed", { error: String(err) });
    return false;
  });
  const noticed = await sendEmail(d.resend, "notice", {
    from: d.from.notice,
    to: [d.to],
    reply_to: s.email,
    ...buildWaitlistNotice(s, new Date(d.now()).toISOString(), listed),
  });
  return listed || noticed ? { ok: true, name: s.name } : { ok: false, error: "save-failed" };
}

/** Env + request wiring shared by both steps; null when RESEND_API_KEY is missing. */
function deps(): SignupDeps | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  const resend = createResend(apiKey);
  return {
    resend,
    from: {
      notice: process.env.RESEND_FROM || "kamiljan.com (bot) <leads@mountaincar.is>",
      // KURS_FROM: a sender on a domain verified in Resend (e.g. "Kamil Jan <kurs@kamiljan.com>").
      person: process.env.KURS_FROM || "Kamil Jan <leads@mountaincar.is>",
    },
    to: process.env.LEAD_TO || "hello@kamiljan.com",
    // Fixed origin from env, never from the Host header: a spoofed host would put a foreign link in our mail.
    site: (process.env.KURS_SITE_URL || DEFAULT_SITE).replace(/\/+$/, ""),
    // The link key is derived from the Resend key (already secret, already set): no extra env to manage.
    // Rotating RESEND_API_KEY invalidates unclicked links, which is acceptable for a 7-day link.
    secret: apiKey,
    segmentId: process.env.KURS_SEGMENT_ID || undefined,
    now: () => Date.now(),
  };
}

function clientKey(): string {
  return firstForwardedIp(getRequestHeader("x-forwarded-for"));
}

export async function joinWaitlist(input: WaitlistInput): Promise<WaitlistResult> {
  // Honeypot: a bot filled the hidden field. Accept silently, send nothing.
  if (input.hp && input.hp.trim()) return { ok: true };

  const n = normalizeSignup(input);
  if (!n.ok) return n;

  const now = Date.now();
  if (!perClient.hit(clientKey(), now)) {
    console.warn("[waitlist] rate-limited: too many signups from one client");
    return { ok: false, error: "rate-limited" };
  }
  if (!perRecipient.hit(n.signup.email, now) || !allSignups.hit("all", now)) {
    console.warn("[waitlist] rate-limited: recipient or hourly cap reached");
    return { ok: false, error: "rate-limited" };
  }

  const d = deps();
  if (!d) {
    console.error("[waitlist] RESEND_API_KEY missing, signup not sent");
    return { ok: false, error: "unconfigured" };
  }
  return runSignup(n.signup, d);
}

export async function confirmWaitlist(token: string): Promise<ConfirmResult> {
  if (!perClientConfirm.hit(clientKey(), Date.now())) {
    console.warn("[waitlist] rate-limited: too many confirmations from one client");
    return { ok: false, error: "rate-limited" };
  }
  const d = deps();
  if (!d) {
    console.error("[waitlist] RESEND_API_KEY missing, confirmation not saved");
    return { ok: false, error: "unconfigured" };
  }
  return runConfirm(token, d);
}
