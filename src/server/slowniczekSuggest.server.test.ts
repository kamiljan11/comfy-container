import { describe, expect, it, vi } from "vitest";
import {
  buildNotice,
  buildThanksEmail,
  contactFor,
  normalizeSuggestion,
  runConfirm,
  runSuggest,
  type Deps,
} from "./slowniczekSuggest.server";
import { signPayload } from "./signedToken";
import { CONSENT_VERSION } from "../content/slowniczek/pl";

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
  it("reports send-failed when the mail cannot go out", async () => {
    const { d } = fakeDeps(false);
    expect(await runSuggest({ kind: "slowo", word: "RAG", context: "", email: "" }, d)).toEqual({
      ok: false,
      error: "send-failed",
    });
  });
});

describe("runConfirm", () => {
  const payload = { e: "a@b.pl", k: "slowo" as const, w: "RAG", v: CONSENT_VERSION, t: NOW };

  it("saves a subscribed contact with consent date and version", async () => {
    const { d, calls } = fakeDeps();
    const t = await signPayload("slowniczek-confirm", payload, d.secret);
    expect(await runConfirm(t, d)).toEqual({ ok: true });
    expect(calls[0].path).toBe("/contacts");
    expect(calls[0].body).toMatchObject({
      email: "a@b.pl",
      unsubscribed: false,
      properties: {
        slownik_zrodlo: "slowniczek",
        slownik_slowo: "RAG",
        slownik_zgoda: "2025-12-21",
        slownik_zgoda_wersja: CONSENT_VERSION,
      },
    });
  });
  it("refuses a waitlist link (other purpose)", async () => {
    const { d, calls } = fakeDeps();
    const t = await signPayload("kurs-waitlist-confirm", payload, d.secret);
    expect(await runConfirm(t, d)).toEqual({ ok: false, error: "invalid" });
    expect(calls).toEqual([]);
  });
  it("reports save-failed when Resend refuses", async () => {
    const { d } = fakeDeps(false);
    const t = await signPayload("slowniczek-confirm", payload, d.secret);
    expect(await runConfirm(t, d)).toEqual({ ok: false, error: "save-failed" });
  });
  it("contactFor resubscribes (fresh explicit opt-in)", () => {
    expect(contactFor(payload, "2026-12-21").resubscribe).toBe(true);
  });
});
