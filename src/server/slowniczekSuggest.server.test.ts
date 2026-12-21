import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  approveSuggestion,
  buildApprovalEmail,
  buildNotice,
  buildThanksEmail,
  confirmSuggestion,
  contactFor,
  normalizeSuggestion,
  runApprove,
  runConfirm,
  runSuggest,
  suggestWord,
  type Deps,
} from "./slowniczekSuggest.server";
import { signPayload } from "./signedToken";
import { CONSENT_VERSION } from "../content/slowniczek/pl";

const header = vi.hoisted(() => ({ value: "203.0.113.1" }));
vi.mock("@tanstack/react-start/server", () => ({ getRequestHeader: () => header.value }));

const NOW = 1_766_300_000_000;

function fakeDeps(ok = true) {
  const calls: { path: string; body: Record<string, unknown> }[] = [];
  const resend = vi.fn(async (path: string, _m: string, body?: unknown) => {
    calls.push({ path, body: body as Record<string, unknown> });
    return new Response(ok ? "{}" : "nope", { status: ok ? 200 : 500 });
  });
  const d: Deps = {
    resend,
    from: { notice: "bot <b@x.is>", person: "Kamil <k@x.is>" },
    to: "hello@kamiljan.com",
    site: "https://kamiljan.com",
    secret: "s3cret",
    now: () => NOW,
  };
  return { d, calls };
}

describe("normalizeSuggestion", () => {
  it("accepts a word with no e-mail and no consent", () => {
    expect(normalizeSuggestion({ word: "  tokenizacja " })).toEqual({
      ok: true,
      s: { kind: "slowo", word: "tokenizacja", context: "", email: "" },
    });
  });
  it("accepts a proposed category as its own kind", () => {
    expect(normalizeSuggestion({ kind: "kategoria", word: "Prawo i AI" })).toEqual({
      ok: true,
      s: { kind: "kategoria", word: "Prawo i AI", context: "", email: "" },
    });
  });
  it("accepts real terms with marks: Next.js, C#, CI/CD", () => {
    for (const w of ["Next.js", "C#", "CI/CD", "few-shot"]) {
      expect(normalizeSuggestion({ word: w }).ok).toBe(true);
    }
  });
  it("rejects markup, links with scheme and over-long words", () => {
    for (const w of ["<b>x</b>", "https://evil.example", "a".repeat(61), "", "  "]) {
      expect(normalizeSuggestion({ word: w })).toEqual({ ok: false, error: "bad-word" });
    }
  });
  it("requires the consent when an e-mail is given", () => {
    expect(normalizeSuggestion({ word: "RAG", email: "a@b.pl" })).toEqual({
      ok: false,
      error: "no-consent",
    });
    expect(normalizeSuggestion({ word: "RAG", email: "a@b.pl", consent: "on" }).ok).toBe(true);
  });
  it("rejects a broken e-mail and an unknown kind", () => {
    expect(normalizeSuggestion({ word: "RAG", email: "a@", consent: "on" })).toEqual({
      ok: false,
      error: "bad-email",
    });
    expect(normalizeSuggestion({ word: "RAG", kind: "spam" })).toEqual({
      ok: false,
      error: "bad-kind",
    });
  });
  it("bounds the context to 500 characters", () => {
    const r = normalizeSuggestion({ word: "RAG", context: "x".repeat(900) });
    expect(r.ok && r.s.context.length).toBe(500);
  });
});

describe("mails", () => {
  it("the thanks mail repeats nothing the visitor typed", () => {
    const m = buildThanksEmail("https://kamiljan.com/slowniczek/potwierdz?t=abc.def");
    const s = { kind: "slowo" as const, word: "ZLOSLIWE", context: "KONTEKST", email: "a@b.pl" };
    for (const part of [m.subject, m.text, m.html]) {
      expect(part).not.toContain(s.word);
      expect(part).not.toContain(s.context);
    }
    expect(m.text).toContain("odpisz na tę wiadomość");
    expect(m.subject).toContain("Dziękuję");
  });
  it("the notice to Kamil escapes what the visitor typed", () => {
    const n = buildNotice(
      { kind: "blad", word: "API", context: "<script>x</script>", email: "" },
      "2026-12-21T10:00:00Z",
    );
    expect(n.html).not.toContain("<script>");
    expect(n.subject).toBe("[slowniczek] błąd w haśle: API");
  });
  it("a proposed category reaches Kamil with its own label", () => {
    const n = buildNotice(
      { kind: "kategoria", word: "Prawo i AI", context: "RODO, AI Act", email: "" },
      "2026-12-21T10:00:00Z",
    );
    expect(n.subject).toBe("[slowniczek] nowa kategoria: Prawo i AI");
  });
});

describe("runSuggest", () => {
  it("without an e-mail only Kamil gets a mail", async () => {
    const { d, calls } = fakeDeps();
    const r = await runSuggest({ kind: "slowo", word: "RAG", context: "", email: "" }, d);
    expect(r).toEqual({ ok: true, confirmSent: false });
    expect(calls.map((c) => c.body.to)).toEqual([["hello@kamiljan.com"]]);
  });
  it("with an e-mail the person gets the thanks + link and nothing is stored", async () => {
    const { d, calls } = fakeDeps();
    const r = await runSuggest({ kind: "slowo", word: "RAG", context: "", email: "a@b.pl" }, d);
    expect(r).toEqual({ ok: true, confirmSent: true });
    expect(calls.map((c) => c.path)).toEqual(["/emails", "/emails"]);
    expect(String(calls[1].body.text)).toContain("https://kamiljan.com/slowniczek/potwierdz?t=");
  });
  it("reports success without a retry when Kamil got it but the thank-you mail failed", async () => {
    const { d, calls } = fakeDeps();
    let n = 0;
    d.resend = vi.fn(async (path: string, _m: string, body?: unknown) => {
      calls.push({ path, body: body as Record<string, unknown> });
      n += 1;
      return new Response(n === 1 ? "{}" : "nope", { status: n === 1 ? 200 : 500 });
    });
    const r = await runSuggest({ kind: "slowo", word: "RAG", context: "", email: "a@b.pl" }, d);
    expect(r).toEqual({ ok: true, confirmSent: false, thanksFailed: true });
    expect(calls).toHaveLength(2);
  });
  it("reports send-failed when the mail cannot go out", async () => {
    const { d } = fakeDeps(false);
    expect(await runSuggest({ kind: "slowo", word: "RAG", context: "", email: "" }, d)).toEqual({
      ok: false,
      error: "send-failed",
    });
  });
});

describe("runConfirm (the person's click)", () => {
  const payload = { e: "a@b.pl", k: "slowo" as const, w: "RAG", v: CONSENT_VERSION, t: NOW };

  it("saves nothing and mails Kamil the add-to-list link", async () => {
    const { d, calls } = fakeDeps();
    const t = await signPayload("slowniczek-confirm", payload, d.secret);
    expect(await runConfirm(t, d)).toEqual({ ok: true });
    expect(calls.map((c) => c.path)).toEqual(["/emails"]);
    expect(calls[0].body.to).toEqual(["hello@kamiljan.com"]);
    expect(calls[0].body.reply_to).toBe("a@b.pl");
    expect(String(calls[0].body.text)).toContain("https://kamiljan.com/slowniczek/dodaj?t=");
  });
  it("refuses a waitlist link (other purpose)", async () => {
    const { d, calls } = fakeDeps();
    const t = await signPayload("kurs-waitlist-confirm", payload, d.secret);
    expect(await runConfirm(t, d)).toEqual({ ok: false, error: "invalid" });
    expect(calls).toEqual([]);
  });
  it("cannot be used as Kamil's add link (other purpose)", async () => {
    const { d, calls } = fakeDeps();
    const t = await signPayload("slowniczek-confirm", payload, d.secret);
    expect(await runApprove(t, d)).toEqual({ ok: false, error: "invalid" });
    expect(calls).toEqual([]);
  });
  it("a repeated click the same day mails Kamil only once", async () => {
    const { d, calls } = fakeDeps();
    const seen = new Set<string>();
    d.firstApprovalMail = (email) => !seen.has(email) && Boolean(seen.add(email));
    const t = await signPayload("slowniczek-confirm", payload, d.secret);
    expect(await runConfirm(t, d)).toEqual({ ok: true });
    expect(await runConfirm(t, d)).toEqual({ ok: true });
    expect(calls).toHaveLength(1);
  });
  it("reports send-failed when the mail to Kamil cannot go out", async () => {
    const { d } = fakeDeps(false);
    const t = await signPayload("slowniczek-confirm", payload, d.secret);
    expect(await runConfirm(t, d)).toEqual({ ok: false, error: "send-failed" });
  });
});

describe("runApprove (Kamil's click)", () => {
  // t = when the person confirmed: stored as the consent date
  const confirmed = { e: "a@b.pl", k: "slowo" as const, w: "RAG", v: CONSENT_VERSION, t: NOW };

  it("saves a subscribed contact with the person's confirmation date and consent version", async () => {
    const { d, calls } = fakeDeps();
    d.now = () => NOW + 3 * 86_400_000; // Kamil clicks three days later
    const t = await signPayload("slowniczek-approve", confirmed, d.secret);
    expect(await runApprove(t, d)).toEqual({ ok: true });
    expect(calls[0].path).toBe("/contacts");
    expect(calls[0].body).toMatchObject({
      email: "a@b.pl",
      unsubscribed: false,
      properties: {
        slownik_zrodlo: "slowniczek",
        slownik_slowo: "RAG",
        slownik_rodzaj: "slowo",
        slownik_zgoda: "2025-12-21",
        slownik_zgoda_wersja: CONSENT_VERSION,
      },
    });
  });
  it("the full path: the link mailed to Kamil adds the contact", async () => {
    const { d, calls } = fakeDeps();
    const t1 = await signPayload("slowniczek-confirm", confirmed, d.secret);
    await runConfirm(t1, d);
    const link = String(calls[0].body.text).match(/dodaj\?t=([A-Za-z0-9_.-]+)/);
    expect(link).not.toBeNull();
    expect(await runApprove(link![1], d)).toEqual({ ok: true });
    expect(calls[1].path).toBe("/contacts");
  });
  it("reports save-failed when Resend refuses", async () => {
    const { d } = fakeDeps(false);
    const t = await signPayload("slowniczek-approve", confirmed, d.secret);
    expect(await runApprove(t, d)).toEqual({ ok: false, error: "save-failed" });
  });
  it("contactFor never undoes an unsubscribe (old links can be clicked again)", () => {
    expect(contactFor(confirmed, "2026-12-21").resubscribe).toBe(false);
    expect(contactFor(confirmed, "2026-12-21").unsubscribed).toBe(false);
  });
  it("buildApprovalEmail escapes the word and names the address", () => {
    const m = buildApprovalEmail(
      { ...confirmed, w: "<b>x</b>" },
      "https://kamiljan.com/slowniczek/dodaj?t=a.b",
    );
    expect(m.subject).toBe("[slowniczek] Dodać do listy? a@b.pl");
    expect(m.html).not.toContain("<b>x</b>");
    expect(m.html).toContain("&lt;b&gt;x&lt;/b&gt;");
  });
});

describe("suggestWord / confirmSuggestion (env, request, limits)", () => {
  let ip = 0;
  const ok = () => vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
  beforeEach(() => {
    ip += 1;
    header.value = `198.51.100.${ip}`; // a fresh client per test, the limiters are module-wide
    vi.stubEnv("RESEND_API_KEY", "test-key");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("drops a honeypot hit silently, without sending", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await suggestWord({ word: "RAG", hp: "http://spam" })).toEqual({
      ok: true,
      confirmSent: false,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses an e-mail without consent before any mail goes out", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await suggestWord({ word: "RAG", email: "a@b.pl" })).toEqual({
      ok: false,
      error: "no-consent",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("says unconfigured when the Resend key is missing", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubGlobal("fetch", vi.fn());
    expect(await suggestWord({ word: "RAG" })).toEqual({ ok: false, error: "unconfigured" });
    expect(await confirmSuggestion("x.y")).toEqual({ ok: false, error: "unconfigured" });
    expect(await approveSuggestion("x.y")).toEqual({ ok: false, error: "unconfigured" });
  });

  it("sends the notice and the thanks with the fixed site origin", async () => {
    const fetchMock = ok();
    vi.stubGlobal("fetch", fetchMock);
    expect(await suggestWord({ word: "RAG", email: "anna@example.pl", consent: "on" })).toEqual({
      ok: true,
      confirmSent: true,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const thanks = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(thanks.to).toEqual(["anna@example.pl"]);
    expect(thanks.text).toContain("https://kamiljan.com/slowniczek/potwierdz?t=");
  });

  it("reports send-failed when Resend cannot be reached (network error or timeout)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("timeout")));
    expect(await suggestWord({ word: "RAG" })).toEqual({ ok: false, error: "send-failed" });
  });

  it("rate-limits the sixth suggestion from one client within 10 minutes", async () => {
    vi.stubGlobal("fetch", ok());
    for (let i = 0; i < 5; i++) {
      expect((await suggestWord({ word: `slowo${i}` })).ok).toBe(true);
    }
    expect(await suggestWord({ word: "slowo6" })).toEqual({ ok: false, error: "rate-limited" });
  });

  it("sends at most two thank-you mails to one address a day, whoever asks", async () => {
    const fetchMock = ok();
    vi.stubGlobal("fetch", fetchMock);
    for (let i = 0; i < 2; i++) {
      header.value = `192.0.2.${i + 1}`;
      const r = await suggestWord({ word: "RAG", email: "victim@example.pl", consent: "on" });
      expect(r.ok).toBe(true);
    }
    header.value = "192.0.2.99";
    expect(await suggestWord({ word: "RAG", email: "victim@example.pl", consent: "on" })).toEqual({
      ok: false,
      error: "rate-limited",
    });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("confirms a link it issued itself and rejects a forged one", async () => {
    const fetchMock = ok();
    vi.stubGlobal("fetch", fetchMock);
    const token = await signPayload(
      "slowniczek-confirm",
      { e: "anna@example.pl", k: "slowo", w: "RAG", v: CONSENT_VERSION, t: Date.now() },
      "test-key",
    );
    expect(await confirmSuggestion(token)).toEqual({ ok: true });
    // the person's click saves nothing: one mail, to Kamil
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.resend.com/emails");
    // clicked again: still confirmed, no second mail (one per address per day)
    expect(await confirmSuggestion(token)).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const forged = await signPayload(
      "slowniczek-confirm",
      { e: "anna@example.pl", k: "slowo", w: "RAG", v: CONSENT_VERSION, t: Date.now() },
      "other-key",
    );
    expect((await confirmSuggestion(forged)).ok).toBe(false);
  });
});

describe("approveSuggestion (env)", () => {
  beforeEach(() => {
    header.value = "198.51.100.250";
    vi.stubEnv("RESEND_API_KEY", "test-key");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
  it("saves the contact from Kamil's link and rejects a forged one", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const p = {
      e: "anna@example.pl",
      k: "slowo" as const,
      w: "RAG",
      v: CONSENT_VERSION,
      t: Date.now(),
    };
    expect(await approveSuggestion(await signPayload("slowniczek-approve", p, "test-key"))).toEqual(
      {
        ok: true,
      },
    );
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.resend.com/contacts");
    const forged = await signPayload("slowniczek-approve", p, "other-key");
    expect((await approveSuggestion(forged)).ok).toBe(false);
  });
});
