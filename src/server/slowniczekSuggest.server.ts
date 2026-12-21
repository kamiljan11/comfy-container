import { getRequestHeader } from "@tanstack/react-start/server";
import { createLimiter, firstForwardedIp } from "./rateLimit";
import { esc, isValidEmail } from "./lead.server";
import { signPayload, verifyPayload, type VerifyError } from "./signedToken";
import { createResend, upsertContact, type Resend } from "./resendContacts.server";
import { CONSENT_VERSION } from "../content/slowniczek/pl";

/**
 * "Współtwórz słowniczek" form under /slowniczek (ADR 0013), on the /kurs mechanism (ADR 0011):
 *   1. runSuggest: the suggestion (new word or an error in an entry) is mailed to Kamil at once.
 *      With an e-mail (and the ticked consent) the person also gets ONE thank-you mail with a signed
 *      confirmation link. Nothing is stored yet. That mail never repeats what was typed, so the form
 *      cannot carry a stranger's text or link into someone's inbox under Kamil's name.
 *   2. runConfirm: the click on /slowniczek/potwierdz saves a subscribed Resend contact with the
 *      consent date and version (opt-in list for important news and products).
 */

export type SuggestKind = "slowo" | "blad" | "kategoria";
const KINDS: readonly SuggestKind[] = ["slowo", "blad", "kategoria"];
const isKind = (v: unknown): v is SuggestKind => KINDS.includes(v as SuggestKind);
export type SuggestInput = {
  kind?: string;
  word?: string;
  context?: string;
  email?: string;
  consent?: string;
  hp?: string;
};
export type SuggestError =
  | "bad-kind"
  | "bad-word"
  | "bad-email"
  | "no-consent"
  | "rate-limited"
  | "unconfigured"
  | "send-failed";
/** thanksFailed: Kamil got the suggestion, the thank-you mail did not go out (nothing to retry). */
export type SuggestResult =
  { ok: true; confirmSent: boolean; thanksFailed?: boolean } | { ok: false; error: SuggestError };
export type ConfirmError =
  VerifyError | "rate-limited" | "unconfigured" | "send-failed" | "save-failed";
export type ConfirmResult = { ok: true } | { ok: false; error: ConfirmError };

export type Suggestion = { kind: SuggestKind; word: string; context: string; email: string };

const PURPOSE = "slowniczek-confirm";
// Kamil's "add to the list" link: another purpose, so a person's confirmation link cannot add itself.
const APPROVE_PURPOSE = "slowniczek-approve";
export const SOURCE_TAG = "slowniczek";
const MAX_WORD = 60;
const MAX_CONTEXT = 500;
const MAX_EMAIL = 254;
// Letters, digits, and the few marks real terms use (Next.js, C#, CI/CD, few-shot, A/B).
const WORD_RX = /^[\p{L}\p{N}][\p{L}\p{N} .'+#/()-]*$/u;

const perClient = createLimiter({ windowMs: 10 * 60_000, max: 5 });
const perClientConfirm = createLimiter({ windowMs: 10 * 60_000, max: 20 });
const perClientApprove = createLimiter({ windowMs: 10 * 60_000, max: 30 });
const approvalMailPerEmail = createLimiter({ windowMs: 24 * 60 * 60_000, max: 1 });
const perRecipient = createLimiter({ windowMs: 24 * 60 * 60_000, max: 2 });
const allSuggestions = createLimiter({ windowMs: 60 * 60_000, max: 60, maxKeys: 1 });

const isOn = (v: string | undefined) => v === "on" || v === "true" || v === "1";

/** Trims, bounds and validates the form. Pure. */
export function normalizeSuggestion(
  input: SuggestInput,
):
  | { ok: true; s: Suggestion }
  | { ok: false; error: "bad-kind" | "bad-word" | "bad-email" | "no-consent" } {
  const kind: SuggestKind | null = !input.kind ? "slowo" : isKind(input.kind) ? input.kind : null;
  if (!kind) return { ok: false, error: "bad-kind" };
  const word = (input.word || "").replace(/\s+/g, " ").trim();
  if (!word || word.length > MAX_WORD || !WORD_RX.test(word))
    return { ok: false, error: "bad-word" };
  const context = (input.context || "").replace(/\r\n/g, "\n").trim().slice(0, MAX_CONTEXT);
  const email = (input.email || "").trim().toLowerCase().slice(0, MAX_EMAIL);
  if (email && !isValidEmail(email)) return { ok: false, error: "bad-email" };
  if (email && !isOn(input.consent)) return { ok: false, error: "no-consent" };
  return { ok: true, s: { kind, word, context, email } };
}

const KIND_LABEL: Record<SuggestKind, string> = {
  slowo: "nowe słowo",
  blad: "błąd w haśle",
  kategoria: "nowa kategoria",
};

const AWAIT_APPROVAL =
  "Gdy ta osoba potwierdzi adres, dostaniesz osobny mail z przyciskiem „Dodaj do listy”. Bez Twojego kliknięcia nikogo nie zapisuję.";

/** The mail Kamil gets for every suggestion. Pure; all user text escaped. */
export function buildNotice(s: Suggestion, at: string) {
  const who = s.email || "(bez e-maila)";
  const ctx = s.context || "(brak)";
  return {
    subject: `[slowniczek] ${KIND_LABEL[s.kind]}: ${s.word}`,
    text:
      `Zgłoszenie ze słowniczka (kamiljan.com/slowniczek)\n\n` +
      `Rodzaj: ${KIND_LABEL[s.kind]}\nSłowo: ${s.word}\nKontekst: ${ctx}\nE-mail: ${who}` +
      `${s.email ? " (niepotwierdzony, zgoda zaznaczona)" : ""}\nKiedy: ${at}\n` +
      (s.email ? `\n${AWAIT_APPROVAL}\n` : ""),
    html:
      `<h2 style="margin:0 0 12px">Zgłoszenie ze słowniczka: ${esc(KIND_LABEL[s.kind])}</h2>` +
      `<p><b>Słowo:</b> ${esc(s.word)}<br/><b>Kontekst:</b> ${esc(ctx).replace(/\n/g, "<br/>")}<br/>` +
      `<b>E-mail:</b> ${esc(who)}${s.email ? " (niepotwierdzony)" : ""}<br/><b>Kiedy:</b> ${esc(at)}</p>` +
      (s.email ? `<p>${esc(AWAIT_APPROVAL)}</p>` : ""),
  };
}

/**
 * Mail to Kamil after the person confirmed the address: who, what, and the "add to the list" link.
 * Pure; user text escaped. The contact is saved only when Kamil clicks (and presses the button).
 */
export function buildApprovalEmail(p: Payload, link: string) {
  const kind = KIND_LABEL[p.k];
  return {
    subject: `[slowniczek] Dodać do listy? ${p.e}`,
    text:
      `${p.e} potwierdził(a) adres po zgłoszeniu w słowniczku.\n\n` +
      `Rodzaj: ${kind}\nSłowo: ${p.w}\nWersja zgody: ${p.v}\n\n` +
      `Dodaj do listy kontaktów (link działa 7 dni):\n${link}\n\n` +
      `Nie chcesz? Zignoruj ten mail, nic się nie zapisze.\n`,
    html:
      `<p><b>${esc(p.e)}</b> potwierdził(a) adres po zgłoszeniu w słowniczku.</p>` +
      `<p><b>Rodzaj:</b> ${esc(kind)}<br/><b>Słowo:</b> ${esc(p.w)}<br/><b>Wersja zgody:</b> ${esc(p.v)}</p>` +
      `<p><a href="${link}" style="display:inline-block;background:#2a2018;color:#f4ecd8;padding:12px 22px;` +
      `text-decoration:none;font-weight:bold">Dodaj do listy</a> (link działa 7 dni)</p>` +
      `<p>Nie chcesz? Zignoruj ten mail, nic się nie zapisze.</p>`,
  };
}

/**
 * The thank-you + confirmation mail. Pure. Contains NO user input: only fixed text and the link,
 * whose token alphabet is [A-Za-z0-9_.-].
 */
export function buildThanksEmail(link: string) {
  const lines = [
    "Cześć,",
    "",
    "dziękuję, że pomagasz mi tworzyć Słowniczek EJ AJ. Każde zgłoszone słowo i każdy wyłapany błąd sprawia, że ktoś inny szybciej zrozumie AI.",
    "",
    "Kliknij, żeby potwierdzić, że to Twój adres (link działa 7 dni):",
    link,
    "",
    "Po potwierdzeniu przejrzę zgłoszenie i, jeśli je przyjmę, dopiszę Cię do mojej listy kontaktów. Napiszę, gdy Twoje słowo trafi do słowniczka, i czasem w innej ważnej sprawie, na przykład gdy wypuszczę nowy produkt. Bez newslettera. Wypiszesz się w każdej chwili linkiem w każdym kolejnym mailu albo pisząc na hello@kamiljan.com.",
    "",
    "Znalazłeś błąd w słowniczku albo masz kolejne słowo? Po prostu odpisz na tę wiadomość, trafi prosto do mnie.",
    "",
    "Jeśli to nie Ty albo nie chcesz być na liście, nie klikaj linku: nie zapiszę Twojego adresu.",
    "",
    "Kamil Jan",
    "kamiljan.com/slowniczek",
  ];
  const p = (s: string) => `<p style="margin:0 0 14px;line-height:1.55">${s}</p>`;
  const html =
    `<div style="font-family:Georgia,serif;font-size:16px;color:#2a2018;max-width:560px">` +
    p("Cześć,") +
    p(lines[2]) +
    p("Kliknij, żeby potwierdzić, że to Twój adres (link działa 7 dni):") +
    `<p style="margin:0 0 18px"><a href="${link}" style="display:inline-block;background:#2a2018;color:#f4ecd8;` +
    `padding:12px 22px;text-decoration:none;font-weight:bold">Potwierdzam</a></p>` +
    p(lines[7]) +
    p(lines[9]) +
    p(lines[11]) +
    p("Kamil Jan<br/>kamiljan.com/slowniczek") +
    `</div>`;
  return { subject: "Dziękuję, że współtworzysz Słowniczek EJ AJ", text: lines.join("\n"), html };
}

type Payload = { e: string; k: SuggestKind; w: string; v: string; t: number };
function isPayload(v: unknown): v is Payload {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.e === "string" &&
    isKind(o.k) &&
    typeof o.w === "string" &&
    typeof o.v === "string" &&
    typeof o.t === "number"
  );
}

/** The contact written after the click. Pure: `day` is the confirmation date (YYYY-MM-DD). */
export function contactFor(p: Payload, day: string, segmentId?: string) {
  return {
    email: p.e,
    properties: {
      slownik_zrodlo: SOURCE_TAG,
      slownik_slowo: p.w,
      slownik_rodzaj: p.k,
      slownik_zgoda: day,
      slownik_zgoda_wersja: p.v,
    },
    unsubscribed: false,
    // A new contact starts subscribed. An existing one keeps its flag: the confirmation link works for
    // 7 days and more than once, so an old click must not undo an unsubscribe (Resend has one flag per
    // contact, shared with the /kurs list). Re-joining after an unsubscribe = Kamil by hand.
    resubscribe: false,
    segmentId,
    tag: "slowniczek",
  };
}

export type Deps = {
  resend: Resend;
  from: { notice: string; person: string };
  to: string;
  site: string;
  secret: string;
  segmentId?: string;
  now: () => number;
  /**
   * False when this address already produced an "add to the list?" mail today: a confirmation link
   * works for 7 days and can be clicked again, which must not flood Kamil's inbox. Omitted = always.
   */
  firstApprovalMail?: (email: string, now: number) => boolean;
};

async function sendEmail(resend: Resend, what: string, msg: Record<string, unknown>) {
  try {
    const r = await resend("/emails", "POST", msg);
    if (!r.ok) console.error("[slowniczek] email rejected", { what, status: r.status });
    return r.ok;
  } catch (err) {
    console.error("[slowniczek] email request failed", { what, error: String(err) });
    return false;
  }
}

/** Step 1. Mails Kamil; with an e-mail also sends the thanks + confirmation link. Stores nothing. */
export async function runSuggest(s: Suggestion, d: Deps): Promise<SuggestResult> {
  const noticed = await sendEmail(d.resend, "notice", {
    from: d.from.notice,
    to: [d.to],
    ...(s.email ? { reply_to: s.email } : {}),
    ...buildNotice(s, new Date(d.now()).toISOString()),
  });
  if (!noticed) return { ok: false, error: "send-failed" };
  if (!s.email) return { ok: true, confirmSent: false };
  const token = await signPayload(
    PURPOSE,
    { e: s.email, k: s.kind, w: s.word, v: CONSENT_VERSION, t: d.now() } satisfies Payload,
    d.secret,
  );
  const sent = await sendEmail(d.resend, "thanks", {
    from: d.from.person,
    to: [s.email],
    reply_to: d.to,
    ...buildThanksEmail(`${d.site}/slowniczek/potwierdz?t=${token}`),
  });
  // Kamil already has the suggestion: a retry would only duplicate it, so report success and say the
  // confirmation mail failed (no contact is saved without the click anyway)
  if (!sent) console.error("[slowniczek] thank-you mail failed after the notice was sent");
  return sent
    ? { ok: true, confirmSent: true }
    : { ok: true, confirmSent: false, thanksFailed: true };
}

/**
 * Step 2. The person's click: verify the link, then mail Kamil the "add to the list" link.
 * Saves nothing: the contact is written only in step 3, on Kamil's click.
 */
export async function runConfirm(token: string, d: Deps): Promise<ConfirmResult> {
  const v = await verifyPayload(PURPOSE, token, d.secret, d.now(), isPayload);
  if (!v.ok) return v;
  const n = normalizeSuggestion({
    kind: v.payload.k,
    word: v.payload.w,
    email: v.payload.e,
    consent: "on",
  });
  if (!n.ok) return { ok: false, error: "invalid" };
  // a repeated click: the address is confirmed, Kamil already has today's mail about it
  if (d.firstApprovalMail && !d.firstApprovalMail(v.payload.e, d.now())) return { ok: true };
  // t = the moment the person confirmed: that date is stored as the consent date
  const approve: Payload = { ...v.payload, t: d.now() };
  const token2 = await signPayload(APPROVE_PURPOSE, approve, d.secret);
  const sent = await sendEmail(d.resend, "approval", {
    from: d.from.notice,
    to: [d.to],
    reply_to: approve.e,
    ...buildApprovalEmail(approve, `${d.site}/slowniczek/dodaj?t=${token2}`),
  });
  return sent ? { ok: true } : { ok: false, error: "send-failed" };
}

/** Step 3. Kamil's click on "Dodaj do listy": verify his link, save the contact. */
export async function runApprove(token: string, d: Deps): Promise<ConfirmResult> {
  const v = await verifyPayload(APPROVE_PURPOSE, token, d.secret, d.now(), isPayload);
  if (!v.ok) return v;
  const n = normalizeSuggestion({
    kind: v.payload.k,
    word: v.payload.w,
    email: v.payload.e,
    consent: "on",
  });
  if (!n.ok) return { ok: false, error: "invalid" };
  const day = new Date(v.payload.t).toISOString().slice(0, 10);
  const saved = await upsertContact(d.resend, contactFor(v.payload, day, d.segmentId)).catch(
    (err: unknown) => {
      console.error("[slowniczek] contact request failed", { error: String(err) });
      return false;
    },
  );
  return saved ? { ok: true } : { ok: false, error: "save-failed" };
}

function deps(): Deps | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return {
    resend: createResend(apiKey),
    from: {
      notice: process.env.RESEND_FROM || "kamiljan.com (bot) <leads@mountaincar.is>",
      person: process.env.KURS_FROM || "Kamil Jan <leads@mountaincar.is>",
    },
    to: process.env.LEAD_TO || "hello@kamiljan.com",
    // Fixed origin from env, never from the Host header (same as the waitlist).
    site: (process.env.KURS_SITE_URL || "https://kamiljan.com").replace(/\/+$/, ""),
    secret: apiKey,
    segmentId: process.env.SLOWNIK_SEGMENT_ID || undefined,
    now: () => Date.now(),
    firstApprovalMail: (email, now) => approvalMailPerEmail.hit(email.toLowerCase(), now),
  };
}

const clientKey = () => firstForwardedIp(getRequestHeader("x-forwarded-for"));

export async function suggestWord(input: SuggestInput): Promise<SuggestResult> {
  // Honeypot: a bot filled the hidden field. Accept silently, send nothing.
  if (input.hp && input.hp.trim()) return { ok: true, confirmSent: false };
  const n = normalizeSuggestion(input);
  if (!n.ok) return n;
  const now = Date.now();
  if (!perClient.hit(clientKey(), now) || !allSuggestions.hit("all", now)) {
    console.warn("[slowniczek] rate-limited: client or hourly cap");
    return { ok: false, error: "rate-limited" };
  }
  if (n.s.email && !perRecipient.hit(n.s.email, now)) {
    console.warn("[slowniczek] rate-limited: recipient cap");
    return { ok: false, error: "rate-limited" };
  }
  const d = deps();
  if (!d) {
    console.error("[slowniczek] RESEND_API_KEY missing, suggestion not sent");
    return { ok: false, error: "unconfigured" };
  }
  return runSuggest(n.s, d);
}

export async function confirmSuggestion(token: string): Promise<ConfirmResult> {
  if (!perClientConfirm.hit(clientKey(), Date.now())) {
    console.warn("[slowniczek] rate-limited: too many confirmations");
    return { ok: false, error: "rate-limited" };
  }
  const d = deps();
  if (!d) {
    console.error("[slowniczek] RESEND_API_KEY missing, confirmation not saved");
    return { ok: false, error: "unconfigured" };
  }
  return runConfirm(token, d);
}

export async function approveSuggestion(token: string): Promise<ConfirmResult> {
  if (!perClientApprove.hit(clientKey(), Date.now())) {
    console.warn("[slowniczek] rate-limited: too many approvals");
    return { ok: false, error: "rate-limited" };
  }
  const d = deps();
  if (!d) {
    console.error("[slowniczek] RESEND_API_KEY missing, contact not saved");
    return { ok: false, error: "unconfigured" };
  }
  return runApprove(token, d);
}
