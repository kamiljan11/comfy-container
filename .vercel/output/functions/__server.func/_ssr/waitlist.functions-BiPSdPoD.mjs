import { c as createServerRpc } from "./createServerRpc-wV0Vk4NU.mjs";
import { c as createServerFn, g as getRequestHeader } from "./index.mjs";
import { c as createLimiter, i as isValidEmail, f as firstForwardedIp, a as createResend, e as esc, u as upsertContact } from "./lead.server-DIcIYY7I.mjs";
import { F as FREE_FILM_URL } from "./pl-C9l1_hg0.mjs";
import { s as signPayload, v as verifyPayload } from "./signedToken-BcsAERUT.mjs";
import { i as isGoal, a as isLevel, G as GOALS, L as LEVELS } from "./waitlistOptions-BwuVehTW.mjs";
import { t as toWaitlistInput, a as toConfirmInput } from "./waitlistInput-D865ftYs.mjs";
import "../_libs/react.mjs";
import "node:async_hooks";
import "../_libs/h3-v2.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
import "node:stream";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/tanstack__react-router.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "../_libs/isbot.mjs";
import "../_libs/ai-sdk__anthropic.mjs";
import "../_libs/ai-sdk__provider.mjs";
import "../_libs/ai-sdk__provider-utils.mjs";
import "../_libs/eventsource-parser.mjs";
import "../_libs/zod.mjs";
import "../_libs/ai.mjs";
import "../_libs/ai-sdk__gateway.mjs";
import "../_libs/@vercel/oidc.mjs";
import "path";
import "fs";
import "os";
import "../_libs/opentelemetry__api.mjs";
const PURPOSE = "kurs-waitlist-confirm";
function isPayload(v) {
  if (!v || typeof v !== "object") return false;
  const o = v;
  return typeof o.e === "string" && typeof o.n === "string" && typeof o.g === "string" && typeof o.l === "string" && typeof o.t === "number";
}
function signToken(p, secret) {
  return signPayload(PURPOSE, p, secret);
}
function verifyToken(token, secret, now) {
  return verifyPayload(PURPOSE, token, secret, now, isPayload);
}
const MAX_NAME_CHARS = 60;
const MAX_EMAIL_CHARS = 254;
const WAITLIST_TAG = "kurs-claude";
const DEFAULT_SITE = "https://kamiljan.com";
const perClient = createLimiter({ windowMs: 10 * 6e4, max: 5 });
const perClientConfirm = createLimiter({ windowMs: 10 * 6e4, max: 20 });
const perRecipient = createLimiter({ windowMs: 24 * 60 * 6e4, max: 2 });
const allSignups = createLimiter({ windowMs: 60 * 6e4, max: 60, maxKeys: 1 });
const NAME_RX = new RegExp("^\\p{L}[\\p{L} .'-]*$", "u");
function normalizeSignup(input) {
  const email = (input.email || "").trim().toLowerCase().slice(0, MAX_EMAIL_CHARS);
  const rawName = (input.name || "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME_CHARS);
  const name = NAME_RX.test(rawName) && !new RegExp("\\.\\p{L}", "u").test(rawName) ? rawName : "";
  if (!isValidEmail(email)) return { ok: false, error: "bad-email" };
  if (!isGoal(input.goal)) return { ok: false, error: "bad-goal" };
  const level = isLevel(input.level) ? input.level : "";
  return { ok: true, signup: { email, name, goal: input.goal, level } };
}
function contactBody(s, segmentId) {
  return {
    email: s.email,
    ...s.name ? { first_name: s.name } : {},
    unsubscribed: false,
    properties: {
      kurs_cel: s.goal,
      kurs_poziom: s.level || "brak",
      kurs_zrodlo: WAITLIST_TAG
    },
    ...segmentId ? { segments: [{ id: segmentId }] } : {}
  };
}
function buildWaitlistNotice(s, at, listed) {
  const who = s.name || "(bez imienia)";
  const goal = GOALS[s.goal];
  const level = s.level ? LEVELS[s.level] : "(nie podano)";
  const list = listed ? "zapisany w Resend (kontakty)" : "NIE zapisany w Resend, dopisz ręcznie";
  return {
    subject: `[kurs] zapis na listę (${s.goal}): ${s.email}`,
    text: `Potwierdzony zapis na listę pełnego kursu Claude (kamiljan.com/kurs)

Imię: ${who}
E-mail: ${s.email}
Cel: ${goal}
Claude: ${level}
Lista: ${list}
Tag: ${WAITLIST_TAG}
Kiedy: ${at}
`,
    html: `<h2 style="margin:0 0 12px">Potwierdzony zapis na listę kursu</h2><p><b>Imię:</b> ${esc(who)}<br/><b>E-mail:</b> ${esc(s.email)}<br/><b>Cel:</b> ${esc(goal)}<br/><b>Claude:</b> ${esc(level)}<br/><b>Lista:</b> ${esc(list)}<br/><b>Tag:</b> ${WAITLIST_TAG}<br/><b>Kiedy:</b> ${esc(at)}</p>`
  };
}
const CONFIRM_QUESTION = "Z czym najbardziej chcesz, żeby Claude ci pomógł?";
const CONFIRM_QUESTION_HINT = "Odpisz na tę wiadomość, wystarczy jedno zdanie. Odpowiedź trafi prosto do mnie.";
function buildConfirmEmail(s, link) {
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
    `Zanim ruszy, możesz zacząć od darmowej części na YouTube: ${FREE_FILM_URL}`,
    "",
    `Jedno pytanie: ${CONFIRM_QUESTION}`,
    CONFIRM_QUESTION_HINT,
    "",
    "Jeśli to nie Ty, zignoruj tę wiadomość.",
    "",
    "Kamil Jan",
    "kamiljan.com"
  ].join("\n");
  const p = (s2) => `<p style="margin:0 0 14px;line-height:1.55">${s2}</p>`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;color:#10222b;max-width:560px">` + p(esc(hello)) + p("dzięki za zapis na listę kursu „Claude od zera do pracy za ciebie”.") + p("Kliknij, żeby potwierdzić, że to Twój adres (link działa 7 dni):") + `<p style="margin:0 0 18px"><a href="${link}" style="display:inline-block;background:#0e7490;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">Potwierdzam zapis</a></p>` + p("Bez kliknięcia nie zapiszę Cię na listę i nie napiszę więcej.") + p(
    "Kurs jest w przygotowaniu. Gdy ruszy, dostaniesz ode mnie wiadomość jako jedna z pierwszych osób, razem z ceną i datą startu. Kurs jest nagrany tylko po polsku."
  ) + p(
    `Zanim ruszy, możesz zacząć od darmowej części na YouTube: <a href="${FREE_FILM_URL}">obejrzyj darmowy kurs</a>`
  ) + p(`<b>Jedno pytanie: ${CONFIRM_QUESTION}</b><br/>${CONFIRM_QUESTION_HINT}`) + p("Jeśli to nie Ty, zignoruj tę wiadomość.") + p("Kamil Jan<br/>kamiljan.com") + `</div>`;
  return { subject: "Potwierdź zapis na listę kursu Claude od zera", text, html };
}
function saveContact(resend, s, segmentId) {
  const b = contactBody(s, segmentId);
  return upsertContact(resend, {
    email: b.email,
    firstName: s.name || void 0,
    properties: b.properties,
    unsubscribed: false,
    resubscribe: true,
    segmentId,
    tag: "waitlist"
  });
}
async function sendEmail(resend, what, msg) {
  try {
    const r = await resend("/emails", "POST", msg);
    if (!r.ok) console.error("[waitlist] email rejected", { what, status: r.status });
    return r.ok;
  } catch (err) {
    console.error("[waitlist] email request failed", { what, error: String(err) });
    return false;
  }
}
async function runSignup(s, d) {
  const token = await signToken(
    { e: s.email, n: s.name, g: s.goal, l: s.level, t: d.now() },
    d.secret
  );
  const link = `${d.site}/kurs/potwierdz?t=${token}`;
  const sent = await sendEmail(d.resend, "confirmation", {
    from: d.from.person,
    to: [s.email],
    reply_to: d.to,
    ...buildConfirmEmail(s, link)
  });
  return sent ? { ok: true } : { ok: false, error: "send-failed" };
}
async function runConfirm(token, d) {
  const v = await verifyToken(token, d.secret, d.now());
  if (!v.ok) return v;
  const n = normalizeSignup({
    email: v.payload.e,
    name: v.payload.n,
    goal: v.payload.g,
    level: v.payload.l
  });
  if (!n.ok) return { ok: false, error: "invalid" };
  const s = n.signup;
  const listed = await saveContact(d.resend, s, d.segmentId).catch((err) => {
    console.error("[waitlist] contact request failed", { error: String(err) });
    return false;
  });
  const noticed = await sendEmail(d.resend, "notice", {
    from: d.from.notice,
    to: [d.to],
    reply_to: s.email,
    ...buildWaitlistNotice(s, new Date(d.now()).toISOString(), listed)
  });
  return listed || noticed ? { ok: true, name: s.name } : { ok: false, error: "save-failed" };
}
function deps() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  const resend = createResend(apiKey);
  return {
    resend,
    from: {
      notice: process.env.RESEND_FROM || "kamiljan.com (bot) <leads@mountaincar.is>",
      // KURS_FROM: a sender on a domain verified in Resend (e.g. "Kamil Jan <kurs@kamiljan.com>").
      person: process.env.KURS_FROM || "Kamil Jan <leads@mountaincar.is>"
    },
    to: process.env.LEAD_TO || "hello@kamiljan.com",
    // Fixed origin from env, never from the Host header: a spoofed host would put a foreign link in our mail.
    site: (process.env.KURS_SITE_URL || DEFAULT_SITE).replace(/\/+$/, ""),
    // The link key is derived from the Resend key (already secret, already set): no extra env to manage.
    // Rotating RESEND_API_KEY invalidates unclicked links, which is acceptable for a 7-day link.
    secret: apiKey,
    segmentId: process.env.KURS_SEGMENT_ID || void 0,
    now: () => Date.now()
  };
}
function clientKey() {
  return firstForwardedIp(getRequestHeader("x-forwarded-for"));
}
async function joinWaitlist(input) {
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
async function confirmWaitlist(token) {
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
const joinCourseWaitlist_createServerFn_handler = createServerRpc({
  id: "565cdd4384d1f562c39b95d9c9c924d0702e953debe3990de0b802c467ae9136",
  name: "joinCourseWaitlist",
  filename: "src/lib/waitlist.functions.ts"
}, (opts) => joinCourseWaitlist.__executeServer(opts));
const joinCourseWaitlist = createServerFn({
  method: "POST"
}).inputValidator(toWaitlistInput).handler(joinCourseWaitlist_createServerFn_handler, async ({
  data
}) => joinWaitlist(data));
const confirmCourseWaitlist_createServerFn_handler = createServerRpc({
  id: "a1f9cd7b4b16d3ededbe4cead7523f0fe01d92fcd861c0a16a3b922c04838ee6",
  name: "confirmCourseWaitlist",
  filename: "src/lib/waitlist.functions.ts"
}, (opts) => confirmCourseWaitlist.__executeServer(opts));
const confirmCourseWaitlist = createServerFn({
  method: "POST"
}).inputValidator(toConfirmInput).handler(confirmCourseWaitlist_createServerFn_handler, async ({
  data
}) => confirmWaitlist(data.t));
export {
  confirmCourseWaitlist_createServerFn_handler,
  joinCourseWaitlist_createServerFn_handler
};
