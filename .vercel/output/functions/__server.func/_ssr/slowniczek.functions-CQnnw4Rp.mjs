import { c as createServerRpc } from "./createServerRpc-wV0Vk4NU.mjs";
import { c as createServerFn, g as getRequestHeader } from "./index.mjs";
import { c as createLimiter, i as isValidEmail, f as firstForwardedIp, a as createResend, u as upsertContact, e as esc } from "./lead.server-DIcIYY7I.mjs";
import { s as signPayload, v as verifyPayload } from "./signedToken-BcsAERUT.mjs";
import { C as CONSENT_VERSION } from "./pl-CnXJZMxx.mjs";
import { a as toConfirmInput } from "./waitlistInput-D865ftYs.mjs";
import { t as toSuggestInput } from "./suggestInput-DlsVewDv.mjs";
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
const KINDS = ["slowo", "blad", "kategoria"];
const isKind = (v) => KINDS.includes(v);
const PURPOSE = "slowniczek-confirm";
const APPROVE_PURPOSE = "slowniczek-approve";
const SOURCE_TAG = "slowniczek";
const MAX_WORD = 60;
const MAX_CONTEXT = 500;
const MAX_EMAIL = 254;
const WORD_RX = /^[\p{L}\p{N}][\p{L}\p{N} .'+#/()-]*$/u;
const perClient = createLimiter({ windowMs: 10 * 6e4, max: 5 });
const perClientConfirm = createLimiter({ windowMs: 10 * 6e4, max: 20 });
const perClientApprove = createLimiter({ windowMs: 10 * 6e4, max: 30 });
const approvalMailPerEmail = createLimiter({ windowMs: 24 * 60 * 6e4, max: 1 });
const perRecipient = createLimiter({ windowMs: 24 * 60 * 6e4, max: 2 });
const allSuggestions = createLimiter({ windowMs: 60 * 6e4, max: 60, maxKeys: 1 });
const isOn = (v) => v === "on" || v === "true" || v === "1";
function normalizeSuggestion(input) {
  const kind = !input.kind ? "slowo" : isKind(input.kind) ? input.kind : null;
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
const KIND_LABEL = {
  slowo: "nowe słowo",
  blad: "błąd w haśle",
  kategoria: "nowa kategoria"
};
const AWAIT_APPROVAL = "Gdy ta osoba potwierdzi adres, dostaniesz osobny mail z przyciskiem „Dodaj do listy”. Bez Twojego kliknięcia nikogo nie zapisuję.";
function buildNotice(s, at) {
  const who = s.email || "(bez e-maila)";
  const ctx = s.context || "(brak)";
  return {
    subject: `[slowniczek] ${KIND_LABEL[s.kind]}: ${s.word}`,
    text: `Zgłoszenie ze słowniczka (kamiljan.com/slowniczek)

Rodzaj: ${KIND_LABEL[s.kind]}
Słowo: ${s.word}
Kontekst: ${ctx}
E-mail: ${who}${s.email ? " (niepotwierdzony, zgoda zaznaczona)" : ""}
Kiedy: ${at}
` + (s.email ? `
${AWAIT_APPROVAL}
` : ""),
    html: `<h2 style="margin:0 0 12px">Zgłoszenie ze słowniczka: ${esc(KIND_LABEL[s.kind])}</h2><p><b>Słowo:</b> ${esc(s.word)}<br/><b>Kontekst:</b> ${esc(ctx).replace(/\n/g, "<br/>")}<br/><b>E-mail:</b> ${esc(who)}${s.email ? " (niepotwierdzony)" : ""}<br/><b>Kiedy:</b> ${esc(at)}</p>` + (s.email ? `<p>${esc(AWAIT_APPROVAL)}</p>` : "")
  };
}
function buildApprovalEmail(p, link) {
  const kind = KIND_LABEL[p.k];
  return {
    subject: `[slowniczek] Dodać do listy? ${p.e}`,
    text: `${p.e} potwierdził(a) adres po zgłoszeniu w słowniczku.

Rodzaj: ${kind}
Słowo: ${p.w}
Wersja zgody: ${p.v}

Dodaj do listy kontaktów (link działa 7 dni):
${link}

Nie chcesz? Zignoruj ten mail, nic się nie zapisze.
`,
    html: `<p><b>${esc(p.e)}</b> potwierdził(a) adres po zgłoszeniu w słowniczku.</p><p><b>Rodzaj:</b> ${esc(kind)}<br/><b>Słowo:</b> ${esc(p.w)}<br/><b>Wersja zgody:</b> ${esc(p.v)}</p><p><a href="${link}" style="display:inline-block;background:#2a2018;color:#f4ecd8;padding:12px 22px;text-decoration:none;font-weight:bold">Dodaj do listy</a> (link działa 7 dni)</p><p>Nie chcesz? Zignoruj ten mail, nic się nie zapisze.</p>`
  };
}
function buildThanksEmail(link) {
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
    "kamiljan.com/slowniczek"
  ];
  const p = (s) => `<p style="margin:0 0 14px;line-height:1.55">${s}</p>`;
  const html = `<div style="font-family:Georgia,serif;font-size:16px;color:#2a2018;max-width:560px">` + p("Cześć,") + p(lines[2]) + p("Kliknij, żeby potwierdzić, że to Twój adres (link działa 7 dni):") + `<p style="margin:0 0 18px"><a href="${link}" style="display:inline-block;background:#2a2018;color:#f4ecd8;padding:12px 22px;text-decoration:none;font-weight:bold">Potwierdzam</a></p>` + p(lines[7]) + p(lines[9]) + p(lines[11]) + p("Kamil Jan<br/>kamiljan.com/slowniczek") + `</div>`;
  return { subject: "Dziękuję, że współtworzysz Słowniczek EJ AJ", text: lines.join("\n"), html };
}
function isPayload(v) {
  if (!v || typeof v !== "object") return false;
  const o = v;
  return typeof o.e === "string" && isKind(o.k) && typeof o.w === "string" && typeof o.v === "string" && typeof o.t === "number";
}
function contactFor(p, day, segmentId) {
  return {
    email: p.e,
    properties: {
      slownik_zrodlo: SOURCE_TAG,
      slownik_slowo: p.w,
      slownik_rodzaj: p.k,
      slownik_zgoda: day,
      slownik_zgoda_wersja: p.v
    },
    unsubscribed: false,
    // A new contact starts subscribed. An existing one keeps its flag: the confirmation link works for
    // 7 days and more than once, so an old click must not undo an unsubscribe (Resend has one flag per
    // contact, shared with the /kurs list). Re-joining after an unsubscribe = Kamil by hand.
    resubscribe: false,
    segmentId,
    tag: "slowniczek"
  };
}
async function sendEmail(resend, what, msg) {
  try {
    const r = await resend("/emails", "POST", msg);
    if (!r.ok) console.error("[slowniczek] email rejected", { what, status: r.status });
    return r.ok;
  } catch (err) {
    console.error("[slowniczek] email request failed", { what, error: String(err) });
    return false;
  }
}
async function runSuggest(s, d) {
  const noticed = await sendEmail(d.resend, "notice", {
    from: d.from.notice,
    to: [d.to],
    ...s.email ? { reply_to: s.email } : {},
    ...buildNotice(s, new Date(d.now()).toISOString())
  });
  if (!noticed) return { ok: false, error: "send-failed" };
  if (!s.email) return { ok: true, confirmSent: false };
  const token = await signPayload(
    PURPOSE,
    { e: s.email, k: s.kind, w: s.word, v: CONSENT_VERSION, t: d.now() },
    d.secret
  );
  const sent = await sendEmail(d.resend, "thanks", {
    from: d.from.person,
    to: [s.email],
    reply_to: d.to,
    ...buildThanksEmail(`${d.site}/slowniczek/potwierdz?t=${token}`)
  });
  if (!sent) console.error("[slowniczek] thank-you mail failed after the notice was sent");
  return sent ? { ok: true, confirmSent: true } : { ok: true, confirmSent: false, thanksFailed: true };
}
async function runConfirm(token, d) {
  const v = await verifyPayload(PURPOSE, token, d.secret, d.now(), isPayload);
  if (!v.ok) return v;
  const n = normalizeSuggestion({
    kind: v.payload.k,
    word: v.payload.w,
    email: v.payload.e,
    consent: "on"
  });
  if (!n.ok) return { ok: false, error: "invalid" };
  if (d.firstApprovalMail && !d.firstApprovalMail(v.payload.e, d.now())) return { ok: true };
  const approve = { ...v.payload, t: d.now() };
  const token2 = await signPayload(APPROVE_PURPOSE, approve, d.secret);
  const sent = await sendEmail(d.resend, "approval", {
    from: d.from.notice,
    to: [d.to],
    reply_to: approve.e,
    ...buildApprovalEmail(approve, `${d.site}/slowniczek/dodaj?t=${token2}`)
  });
  return sent ? { ok: true } : { ok: false, error: "send-failed" };
}
async function runApprove(token, d) {
  const v = await verifyPayload(APPROVE_PURPOSE, token, d.secret, d.now(), isPayload);
  if (!v.ok) return v;
  const n = normalizeSuggestion({
    kind: v.payload.k,
    word: v.payload.w,
    email: v.payload.e,
    consent: "on"
  });
  if (!n.ok) return { ok: false, error: "invalid" };
  const day = new Date(v.payload.t).toISOString().slice(0, 10);
  const saved = await upsertContact(d.resend, contactFor(v.payload, day, d.segmentId)).catch(
    (err) => {
      console.error("[slowniczek] contact request failed", { error: String(err) });
      return false;
    }
  );
  return saved ? { ok: true } : { ok: false, error: "save-failed" };
}
function deps() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return {
    resend: createResend(apiKey),
    from: {
      notice: process.env.RESEND_FROM || "kamiljan.com (bot) <leads@mountaincar.is>",
      person: process.env.KURS_FROM || "Kamil Jan <leads@mountaincar.is>"
    },
    to: process.env.LEAD_TO || "hello@kamiljan.com",
    // Fixed origin from env, never from the Host header (same as the waitlist).
    site: (process.env.KURS_SITE_URL || "https://kamiljan.com").replace(/\/+$/, ""),
    secret: apiKey,
    segmentId: process.env.SLOWNIK_SEGMENT_ID || void 0,
    now: () => Date.now(),
    firstApprovalMail: (email, now) => approvalMailPerEmail.hit(email.toLowerCase(), now)
  };
}
const clientKey = () => firstForwardedIp(getRequestHeader("x-forwarded-for"));
async function suggestWord(input) {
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
async function confirmSuggestion(token) {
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
async function approveSuggestion(token) {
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
const suggestSlowniczekWord_createServerFn_handler = createServerRpc({
  id: "d11768c725ec829b560535f9410038f1fbba260799d1af1de87b2759147f15dc",
  name: "suggestSlowniczekWord",
  filename: "src/lib/slowniczek.functions.ts"
}, (opts) => suggestSlowniczekWord.__executeServer(opts));
const suggestSlowniczekWord = createServerFn({
  method: "POST"
}).inputValidator(toSuggestInput).handler(suggestSlowniczekWord_createServerFn_handler, async ({
  data
}) => suggestWord(data));
const confirmSlowniczekContact_createServerFn_handler = createServerRpc({
  id: "c3c054e5d3ef05f397e1a076de845c10d93c871b62e5fc47a2402f74264ff48f",
  name: "confirmSlowniczekContact",
  filename: "src/lib/slowniczek.functions.ts"
}, (opts) => confirmSlowniczekContact.__executeServer(opts));
const confirmSlowniczekContact = createServerFn({
  method: "POST"
}).inputValidator(toConfirmInput).handler(confirmSlowniczekContact_createServerFn_handler, async ({
  data
}) => confirmSuggestion(data.t));
const approveSlowniczekContact_createServerFn_handler = createServerRpc({
  id: "b642a133b7bb9762ff02faeb0a8aa33d9505add8880d34571a403391c9b04483",
  name: "approveSlowniczekContact",
  filename: "src/lib/slowniczek.functions.ts"
}, (opts) => approveSlowniczekContact.__executeServer(opts));
const approveSlowniczekContact = createServerFn({
  method: "POST"
}).inputValidator(toConfirmInput).handler(approveSlowniczekContact_createServerFn_handler, async ({
  data
}) => approveSuggestion(data.t));
export {
  approveSlowniczekContact_createServerFn_handler,
  confirmSlowniczekContact_createServerFn_handler,
  suggestSlowniczekWord_createServerFn_handler
};
