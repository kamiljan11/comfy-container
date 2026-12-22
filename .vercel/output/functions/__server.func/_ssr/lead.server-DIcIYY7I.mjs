import { c as createAnthropic } from "../_libs/ai-sdk__anthropic.mjs";
import { g as generateText } from "../_libs/ai.mjs";
import { g as getRequestHeader } from "./index.mjs";
function createLimiter(opts) {
  const { windowMs, max } = opts;
  const maxKeys = opts.maxKeys ?? 5e3;
  const hits = /* @__PURE__ */ new Map();
  return {
    hit(key, now) {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      const allowed = recent.length < max;
      if (allowed) recent.push(now);
      hits.delete(key);
      hits.set(key, recent);
      if (hits.size > maxKeys) {
        const oldest = hits.keys().next().value;
        if (oldest !== void 0) hits.delete(oldest);
      }
      return allowed;
    },
    size: () => hits.size
  };
}
function firstForwardedIp(header) {
  const first = (header ?? "").split(",")[0]?.trim();
  return first || "unknown";
}
const RESEND = "https://api.resend.com";
const TIMEOUT_MS = 1e4;
const USER_AGENT = "kamiljan.com/1.0";
function createResend(apiKey) {
  return (path, method, body) => fetch(`${RESEND}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": USER_AGENT
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...body === void 0 ? {} : { body: JSON.stringify(body) }
  });
}
function isMissingPropertyError(status, body) {
  return status >= 400 && status < 500 && /propert/i.test(body);
}
function isDuplicateContact(status, body) {
  return status === 409 || status >= 400 && status < 500 && /already exist/i.test(body);
}
function redactBody(text) {
  return text.slice(0, 300).replace(/[^\s@"'<>,;]+@[^\s@"'<>,;]+/g, "[email]");
}
async function ensureProperties(resend, keys) {
  await Promise.all(
    keys.map((key) => resend("/contact-properties", "POST", { key, type: "string" }))
  );
}
async function writeOnce(resend, keys, path, method, body) {
  let r = await resend(path, method, body);
  let text = r.ok ? "" : await r.text();
  if (!r.ok && isMissingPropertyError(r.status, text) && !isDuplicateContact(r.status, text)) {
    await ensureProperties(resend, keys);
    r = await resend(path, method, body);
    text = r.ok ? "" : await r.text();
  }
  return { ok: r.ok, status: r.status, text };
}
async function upsertContact(resend, c) {
  const keys = Object.keys(c.properties);
  const name = c.firstName ? { first_name: c.firstName } : {};
  try {
    let w = await writeOnce(resend, keys, "/contacts", "POST", {
      email: c.email,
      ...name,
      unsubscribed: c.unsubscribed,
      properties: c.properties,
      ...c.segmentId ? { segments: [{ id: c.segmentId }] } : {}
    });
    if (!w.ok && isDuplicateContact(w.status, w.text) && c.createOnly) return true;
    if (!w.ok && isDuplicateContact(w.status, w.text)) {
      const id = encodeURIComponent(c.email);
      w = await writeOnce(resend, keys, `/contacts/${id}`, "PATCH", {
        ...name,
        ...c.resubscribe ? { unsubscribed: c.unsubscribed } : {},
        properties: c.properties
      });
      if (w.ok && c.segmentId) {
        const seg = await resend(`/contacts/${id}/segments/${c.segmentId}`, "POST");
        if (!seg.ok)
          console.warn("[contacts] contact saved, segment add failed", {
            tag: c.tag,
            status: seg.status
          });
      }
    }
    if (!w.ok) {
      console.error("[contacts] contact not saved", {
        tag: c.tag,
        status: w.status,
        body: redactBody(w.text)
      });
    }
    return w.ok;
  } catch (err) {
    console.error("[contacts] contact request failed", { tag: c.tag, error: String(err) });
    return false;
  }
}
const MODEL = "claude-haiku-4-5-20251001";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_TRANSCRIPT_MESSAGES = 20;
const MAX_CONVERSATION_CHARS = 6e3;
const MAX_NAME_CHARS = 120;
const MAX_EMAIL_CHARS = 160;
const MAX_MESSAGE_CHARS = 4e3;
const MIN_MESSAGE_CHARS = 2;
const LEAD_CLIENT_WINDOW_MS = 10 * 6e4;
const perClient = createLimiter({ windowMs: LEAD_CLIENT_WINDOW_MS, max: 5 });
const briefBudget = createLimiter({ windowMs: 60 * 6e4, max: 40 });
const contactBudget = createLimiter({ windowMs: 60 * 6e4, max: 30 });
const CONTACT_DEADLINE_MS = 4e3;
const PAGE_RX = /^\/[a-z0-9/_-]{0,80}$/;
function leadContact(lead, at) {
  const page = lead.source && PAGE_RX.test(lead.source) ? lead.source : "";
  return {
    email: lead.email.toLowerCase(),
    properties: {
      lead_zrodlo: page ? "formularz" : "czat",
      lead_strona: page || "brak",
      lead_imie: lead.name || "brak",
      lead_data: at.toISOString().slice(0, 10)
    },
    unsubscribed: true,
    tag: "lead",
    createOnly: true
  };
}
function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function br(s) {
  return esc(s).replace(/\n/g, "<br/>");
}
function isValidEmail(email) {
  return EMAIL_RE.test(email);
}
async function buildBrief(transcript, message) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    console.warn("[lead] ANTHROPIC_API_KEY missing, sending without an AI brief");
    return "";
  }
  try {
    const gateway = createAnthropic({ apiKey: key });
    const convo = transcript.slice(-MAX_TRANSCRIPT_MESSAGES).map((m) => `${m.role}: ${m.content}`).join("\n").slice(0, MAX_CONVERSATION_CHARS);
    const res = await generateText({
      model: gateway(MODEL),
      system: "You write a 2-3 sentence brief of a website lead for the site owner (Kamil Jan). Cover who they seem to be, what they want, and any urgency or hiring signal. Plain text, no preamble, no markdown.",
      messages: [
        {
          role: "user",
          content: `Visitor message:
${message}

Chat so far:
${convo || "(none)"}`
        }
      ]
    });
    return (res.text || "").trim();
  } catch (err) {
    console.warn("[lead] AI brief failed, sending without it", { error: String(err) });
    return "";
  }
}
async function sendLead(input) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[lead] RESEND_API_KEY missing, lead not sent");
    return { ok: false, error: "unconfigured" };
  }
  if (input.hp && input.hp.trim()) return { ok: true };
  const now = Date.now();
  if (!perClient.hit(firstForwardedIp(getRequestHeader("x-forwarded-for")), now)) {
    console.warn("[lead] rate-limited: too many leads from one client");
    return { ok: false, error: "rate-limited" };
  }
  const name = (input.name || "").replace(/[\r\n]+/g, " ").trim().slice(0, MAX_NAME_CHARS);
  const email = (input.email || "").replace(/\s+/g, "").slice(0, MAX_EMAIL_CHARS);
  const message = (input.message || "").trim().slice(0, MAX_MESSAGE_CHARS);
  const transcript = Array.isArray(input.transcript) ? input.transcript.slice(-MAX_TRANSCRIPT_MESSAGES) : [];
  if (message.length < MIN_MESSAGE_CHARS) return { ok: false, error: "empty" };
  if (!isValidEmail(email)) return { ok: false, error: "bad-email" };
  const summary = briefBudget.hit("all", now) ? await buildBrief(transcript, message) : "";
  const tr = transcript.map((m) => `${m.role === "user" ? "Visitor" : "Bot"}: ${m.content}`).join("\n");
  const from = process.env.RESEND_FROM || "kamiljan.com (bot) <leads@mountaincar.is>";
  const to = process.env.LEAD_TO || "hello@kamiljan.com";
  const html = `<h2 style="margin:0 0 12px">New lead from kamiljan.com</h2><p><b>Name:</b> ${esc(name || "(not given)")}<br/><b>Email:</b> ${esc(email)}</p><p><b>Message:</b><br/>${br(message)}</p>` + (summary ? `<p><b>AI brief:</b><br/>${br(summary)}</p>` : "") + (tr ? `<hr/><p style="color:#888;font-size:13px"><b>Chat transcript:</b><br/>${br(tr)}</p>` : "");
  const text = `New lead from kamiljan.com

Name: ${name || "(not given)"}
Email: ${email}

Message:
${message}

` + (summary ? `AI brief:
${summary}

` : "") + (tr ? `--- transcript ---
${tr}` : "");
  const resend = createResend(apiKey);
  const sent = await deliverLead(resend, {
    from,
    to: [to],
    reply_to: email,
    subject: `New lead from kamiljan.com: ${name || email}`,
    html,
    text
  });
  if (sent.ok)
    await fileLead(resend, leadContact({ name, email, source: input.source }, new Date(now)), now);
  return sent;
}
async function fileLead(resend, c, now) {
  if (!contactBudget.hit("all", now)) {
    console.warn("[lead] contact budget spent this hour, lead emailed but not filed");
    return false;
  }
  let timer;
  const deadline = new Promise((resolve) => {
    timer = setTimeout(() => {
      console.warn("[lead] contact write slower than the deadline, not awaited", {
        deadlineMs: CONTACT_DEADLINE_MS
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
async function deliverLead(resend, msg) {
  try {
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
export {
  createResend as a,
  createLimiter as c,
  esc as e,
  firstForwardedIp as f,
  isValidEmail as i,
  sendLead as s,
  upsertContact as u
};
