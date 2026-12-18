import { getRequestHeader } from "@tanstack/react-start/server";
import { createLimiter, firstForwardedIp } from "./rateLimit";
import { esc, isValidEmail } from "./lead.server";
import { signToken, verifyToken } from "./waitlistToken";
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
 * The old welcome sequence in email.server.ts (MySpiritWay) is never used here.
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
/** Contact properties the list uses; created in Resend on first need (see ensureProperties). */
export const CONTACT_PROPERTIES = ["kurs_cel", "kurs_poziom", "kurs_zrodlo"] as const;

const RESEND = "https://api.resend.com";
const TIMEOUT_MS = 10_000;
const USER_AGENT = "kamiljan.com-waitlist/1.0";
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
 * The one email a signup gets: thanks in Polish plus the confirmation link. Pure. Only the name is
 * user input; it is already restricted by NAME_RX and escaped. Links are fixed, never built from input
 * except the token, whose alphabet is [A-Za-z0-9_.-].
 */
export function buildConfirmEmail(s: Signup, link: string) {
  const hello = s.name ? `Cześć ${s.name},` : "Cześć,";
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
    "Kurs jest nagrany tylko po polsku.",
    "",
    "Zanim ruszy, możesz zacząć od darmowej części na YouTube: https://www.youtube.com/@kamiljan11",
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
        "razem z ceną i datą startu. Kurs jest nagrany tylko po polsku.",
    ) +
    p(
      'Zanim ruszy, możesz zacząć od darmowej części na YouTube: <a href="https://www.youtube.com/@kamiljan11">youtube.com/@kamiljan11</a>',
    ) +
    p("Jeśli to nie Ty, zignoruj tę wiadomość.") +
    p("Kamil Jan<br/>kamiljan.com") +
    `</div>`;
  return { subject: "Potwierdź zapis na listę kursu Claude od zera", text, html };
}

type Resend = (path: string, method: "POST" | "PATCH", body?: unknown) => Promise<Response>;

/** True when Resend refused a contact because a property key does not exist yet. Pure. */
export function isMissingPropertyError(status: number, body: string): boolean {
  return status >= 400 && status < 500 && /propert/i.test(body);
}

/** True when the contact already exists, so it has to be updated instead. Pure. */
export function isDuplicateContact(status: number, body: string): boolean {
  return status === 409 || (status >= 400 && status < 500 && /already exist/i.test(body));
}

async function ensureProperties(resend: Resend): Promise<void> {
  for (const key of CONTACT_PROPERTIES) {
    // An existing key comes back as an error: that is fine, the goal is that it exists.
    await resend("/contact-properties", "POST", { key, type: "string" });
  }
}

/** One write, retried once after creating missing properties. */
async function writeOnce(
  resend: Resend,
  path: string,
  method: "POST" | "PATCH",
  body: unknown,
): Promise<{ ok: boolean; status: number; text: string }> {
  let r = await resend(path, method, body);
  let text = r.ok ? "" : await r.text();
  if (!r.ok && isMissingPropertyError(r.status, text) && !isDuplicateContact(r.status, text)) {
    await ensureProperties(resend);
    r = await resend(path, method, body);
    text = r.ok ? "" : await r.text();
  }
  return { ok: r.ok, status: r.status, text };
}

/**
 * Saves a CONFIRMED signup as a Resend contact. An existing contact (e.g. someone who signs up again,
 * or unsubscribed before) is updated with the same fields, including unsubscribed=false: the click on
 * the confirmation link is their fresh consent. Segment membership is best effort and does not change
 * the result: the contact itself is the list.
 */
export async function saveContact(resend: Resend, s: Signup, segmentId?: string): Promise<boolean> {
  const body = contactBody(s, segmentId);
  let w = await writeOnce(resend, "/contacts", "POST", body);
  if (!w.ok && isDuplicateContact(w.status, w.text)) {
    const id = encodeURIComponent(s.email);
    const { segments: _segments, email: _email, ...update } = body;
    w = await writeOnce(resend, `/contacts/${id}`, "PATCH", update);
    if (w.ok && segmentId) {
      const seg = await resend(`/contacts/${id}/segments/${segmentId}`, "POST");
      if (!seg.ok)
        console.warn("[waitlist] contact saved, segment add failed", { status: seg.status });
    }
  }
  if (!w.ok) {
    console.error("[waitlist] contact not saved", { status: w.status, body: w.text.slice(0, 300) });
  }
  return w.ok;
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
    ...buildConfirmEmail(s, link),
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
  const resend: Resend = (path, method, body) =>
    fetch(`${RESEND}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "User-Agent": USER_AGENT,
      },
      // A hung Resend call must not hold the visitor's form spinner forever.
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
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
