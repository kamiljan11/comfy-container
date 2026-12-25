// Pure helpers, plus sendLead() against a stubbed fetch (Resend) with no ANTHROPIC_API_KEY, so no AI
// brief is requested. See docs/ARCHITECTURE.md for the full lead-capture flow.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BRIEF_TIME_LIMIT_MS, br, esc, isValidEmail, leadContact, sendLead } from "./lead.server";
import { MODEL, MODEL_SETTINGS } from "./model";

const header = { value: "" };
vi.mock("@tanstack/react-start/server", () => ({ getRequestHeader: () => header.value }));

describe("esc", () => {
  it("escapes the characters that would break the lead email's HTML", () => {
    expect(esc("<script>alert('x')</script>")).toBe("&lt;script&gt;alert('x')&lt;/script&gt;");
  });

  it("escapes a bare ampersand", () => {
    expect(esc("Q&A")).toBe("Q&amp;A");
  });

  it("leaves plain text untouched", () => {
    expect(esc("hello world")).toBe("hello world");
  });
});

describe("br", () => {
  it("turns newlines into <br/> after escaping", () => {
    expect(br("line one\nline <two>")).toBe("line one<br/>line &lt;two&gt;");
  });

  it("returns escaped text unchanged when there is no newline", () => {
    expect(br("no breaks here")).toBe("no breaks here");
  });
});

describe("isValidEmail", () => {
  it("accepts a normal address", () => {
    expect(isValidEmail("visitor@example.com")).toBe(true);
  });

  it("rejects a missing @", () => {
    expect(isValidEmail("visitor.example.com")).toBe(false);
  });

  it("rejects a missing domain", () => {
    expect(isValidEmail("visitor@")).toBe(false);
  });

  it("rejects a one-character TLD", () => {
    expect(isValidEmail("visitor@example.c")).toBe(false);
  });

  it("rejects embedded whitespace", () => {
    expect(isValidEmail("visitor @example.com")).toBe(false);
  });
});

describe("leadContact", () => {
  const at = new Date("2026-12-18T11:30:00Z");

  it("files a chat lead as an UNSUBSCRIBED contact, name in a property, not first_name", () => {
    expect(leadContact({ name: "Jan Nowak", email: "Jan@Example.pl", source: "chat" }, at)).toEqual(
      {
        email: "jan@example.pl",
        properties: {
          lead_zrodlo: "czat",
          lead_strona: "brak",
          lead_imie: "Jan Nowak",
          lead_data: "2026-12-18",
        },
        unsubscribed: true,
        tag: "lead",
        createOnly: true,
      },
    );
  });

  it("files a consultation form lead with the page it came from", () => {
    const c = leadContact({ name: "", email: "a@b.pl", source: "/uslugi/automatyzacja" }, at);
    expect(c.properties).toMatchObject({
      lead_zrodlo: "formularz",
      lead_strona: "/uslugi/automatyzacja",
      lead_imie: "brak",
    });
  });

  it("stores no page that is not a plain site path", () => {
    for (const source of ["https://evil.example", "/x?y=1", "/A", `/${"a".repeat(81)}`, ""]) {
      expect(leadContact({ name: "", email: "a@b.pl", source }, at).properties).toMatchObject({
        lead_zrodlo: "czat",
        lead_strona: "brak",
      });
    }
  });
});

describe("sendLead (env, request, Resend)", () => {
  let ip = 0;
  const lead = {
    name: "Jan",
    email: "jan@example.pl",
    message: "Potrzebuję pomocy",
    source: "/kontakt",
  };
  const ok = () => new Response("{}", { status: 200 });
  const pathOf = (call: unknown[]) => new URL(call[0] as string).pathname;

  beforeEach(() => {
    ip += 1;
    header.value = `203.0.113.${ip}`; // a fresh client per test, the limiter is module-wide
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("emails Kamil and saves the lead as a contact", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => ok());
    vi.stubGlobal("fetch", fetchMock);
    expect(await sendLead(lead)).toEqual({ ok: true });
    expect(fetchMock.mock.calls.map(pathOf).sort()).toEqual(["/contacts", "/emails"]);
    const contact = fetchMock.mock.calls.find((c) => pathOf(c) === "/contacts");
    const body = JSON.parse((contact?.[1] as RequestInit).body as string);
    expect(body).toMatchObject({
      email: "jan@example.pl",
      unsubscribed: true,
      properties: { lead_zrodlo: "formularz", lead_strona: "/kontakt" },
    });
    expect(body).not.toHaveProperty("first_name");
    const email = fetchMock.mock.calls.find((c) => pathOf(c) === "/emails");
    expect(JSON.parse((email?.[1] as RequestInit).body as string)).toMatchObject({
      to: ["hello@kamiljan.com"],
      reply_to: "jan@example.pl",
      subject: "New lead from kamiljan.com: Jan",
    });
  });

  const training = {
    name: "Jan",
    email: "jan@example.pl",
    message: "to be ignored",
    source: "/kontakt",
    form: {
      slug: "szkolenia-ai-dla-firm",
      lang: "pl" as const,
      company: "Firma <b>",
      answers: {
        place: "onsite",
        town: "Rzeszów",
        people: "6-15",
        today: ["chatgpt"],
        goal: "Odpisywać na reklamacje",
      },
    },
  };

  it("mails a service form as text, with the service in the subject and its page as the source", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => ok());
    vi.stubGlobal("fetch", fetchMock);
    expect(await sendLead(training)).toEqual({ ok: true });
    const [mail, contact] = fetchMock.mock.calls.map((c) =>
      JSON.parse((c[1] as RequestInit).body as string),
    );
    expect(mail.subject).toBe("New lead from kamiljan.com, Szkolenia z AI: Jan");
    expect(mail.text).toContain("Formularz usługi: Szkolenia z AI (/uslugi/szkolenia-ai-dla-firm)");
    expect(mail.text).toContain("Miejscowość: Rzeszów");
    expect(mail.text).toContain("Odpisywać na reklamacje");
    expect(mail.text).not.toContain("to be ignored");
    expect(mail.html).toContain("Firma: Firma &lt;b&gt;");
    expect(contact.properties.lead_strona).toBe("/uslugi/szkolenia-ai-dla-firm");
  });

  it("refuses a service form whose answers do not hold, whatever the browser let through", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => ok());
    vi.stubGlobal("fetch", fetchMock);
    const { form } = training;
    for (const bad of [
      { ...form, slug: "" },
      { ...form, answers: {} },
      { ...form, answers: { ...form.answers, people: "a million" } },
      { ...form, answers: { ...form.answers, town: " " } },
    ])
      expect(await sendLead({ ...training, form: bad })).toEqual({
        ok: false,
        error: "bad-answers",
      });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("still reports delivered when only the contact write fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockImplementation(async (url: string) =>
          url.endsWith("/contacts") ? new Response("down", { status: 500 }) : ok(),
        ),
    );
    expect(await sendLead(lead)).toEqual({ ok: true });
  });

  it("reports send-failed when the email is refused or the request throws", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const refused = vi
      .fn()
      .mockImplementation(async (url: string) =>
        url.endsWith("/emails") ? new Response("no", { status: 403 }) : ok(),
      );
    vi.stubGlobal("fetch", refused);
    expect(await sendLead(lead)).toEqual({ ok: false, error: "send-failed" });
    // nothing is filed for a lead that did not reach Kamil
    expect(refused.mock.calls.map(pathOf)).toEqual(["/emails"]);
    header.value = "203.0.113.250";
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("ECONNRESET")));
    expect(await sendLead(lead)).toEqual({ ok: false, error: "send-failed" });
  });

  it("writes nothing for a honeypot, a bad address, an empty message or a missing key", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => ok());
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendLead({ ...lead, hp: "bot" })).toEqual({ ok: true });
    expect(await sendLead({ ...lead, email: "nope" })).toEqual({ ok: false, error: "bad-email" });
    expect(await sendLead({ ...lead, message: " " })).toEqual({ ok: false, error: "empty" });
    vi.stubEnv("RESEND_API_KEY", "");
    expect(await sendLead(lead)).toEqual({ ok: false, error: "unconfigured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers within the deadline when the contact write hangs, the email decides", async () => {
    vi.useFakeTimers();
    try {
      vi.stubGlobal(
        "fetch",
        vi
          .fn()
          .mockImplementation((url: string) =>
            url.endsWith("/contacts") ? new Promise<Response>(() => {}) : Promise.resolve(ok()),
          ),
      );
      const result = sendLead(lead);
      await vi.advanceTimersByTimeAsync(4_000);
      expect(await result).toEqual({ ok: true });
      expect(console.warn).toHaveBeenCalledWith(
        "[lead] contact write slower than the deadline, not awaited",
        { deadlineMs: 4_000 },
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it("refuses a sixth lead from one client within ten minutes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async () => ok()),
    );
    for (let i = 0; i < 5; i += 1) expect((await sendLead(lead)).ok).toBe(true);
    expect(await sendLead(lead)).toEqual({ ok: false, error: "rate-limited" });
  });

  it("sends the email before it writes the contact, so the two never compete for Resend's rate limit", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => ok());
    vi.stubGlobal("fetch", fetchMock);
    expect(await sendLead(lead)).toEqual({ ok: true });
    expect(fetchMock.mock.calls.map(pathOf)).toEqual(["/emails", "/contacts"]);
  });

  it("keeps the delivered result when Resend answers the contact write with 429", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockImplementation(async (url: string) =>
          url.endsWith("/contacts") ? new Response("rate_limit_exceeded", { status: 429 }) : ok(),
        ),
    );
    expect(await sendLead(lead)).toEqual({ ok: true });
  });

  it("stops filing contacts past the hourly budget but still emails every lead", async () => {
    // a fresh module, so the budget starts full and the count below is exact
    vi.resetModules();
    const fresh = await import("./lead.server");
    const fetchMock = vi.fn().mockImplementation(async () => ok());
    vi.stubGlobal("fetch", fetchMock);
    for (let i = 0; i < 31; i += 1) {
      header.value = `192.0.2.${i}`; // distinct clients, so only the global budget applies
      expect(await fresh.sendLead(lead)).toEqual({ ok: true });
    }
    const paths = fetchMock.mock.calls.map(pathOf);
    expect(paths.filter((p) => p === "/emails")).toHaveLength(31);
    expect(paths.filter((p) => p === "/contacts")).toHaveLength(30);
    expect(console.warn).toHaveBeenCalledWith(
      "[lead] contact budget spent this hour, lead emailed but not filed",
    );
  });
});

describe("sendLead: the AI brief", () => {
  const lead = {
    name: "Ann",
    email: "ann@example.com",
    message: "We need quotes automated",
    transcript: [{ role: "user" as const, content: "Do you do quoting?" }],
  };
  /** Sends one lead; returns what went to the model and the text of the mail to Kamil. */
  async function send(reply: () => Response) {
    let asked: Record<string, unknown> = {};
    let mail = "";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async (url: string, init: RequestInit) => {
        if (url.includes("anthropic")) {
          asked = JSON.parse(String(init.body));
          return reply();
        }
        if (url.endsWith("/emails")) mail = JSON.parse(String(init.body)).text;
        return new Response("{}", { status: 200 });
      }),
    );
    expect(await sendLead(lead)).toEqual({ ok: true });
    return { asked, mail };
  }
  const answer = (stop_reason: string) => () =>
    Response.json({
      type: "message",
      id: "msg_1",
      model: MODEL,
      role: "assistant",
      content: [{ type: "text", text: "A small firm that wants quoting." }],
      stop_reason,
      usage: { input_tokens: 1, output_tokens: 1 },
    });

  let ip = 0;
  beforeEach(() => {
    ip += 1;
    header.value = `198.51.100.${ip}`;
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("asks the model about the message and the chat, and puts the brief into the mail", async () => {
    const { asked, mail } = await send(answer("end_turn"));
    expect(asked).toMatchObject({
      model: MODEL,
      max_tokens: MODEL_SETTINGS.maxOutputTokens,
      output_config: { effort: "low" },
    });
    expect(asked).not.toHaveProperty("temperature");
    expect(JSON.stringify(asked.messages)).toContain("We need quotes automated");
    expect(JSON.stringify(asked.messages)).toContain("user: Do you do quoting?");
    expect(mail).toContain("AI brief:\nA small firm that wants quoting.\n\n");
  });

  it.each(["max_tokens", "refusal"])("leaves out a brief that stopped with %s", async (why) => {
    const { mail } = await send(answer(why));
    expect(mail).not.toContain("AI brief");
    expect(mail).toContain("We need quotes automated");
    expect(console.warn).toHaveBeenCalledWith(
      "[lead] AI brief cut, sending without it",
      expect.anything(),
    );
  });

  it("sends the lead without a brief when the model does not answer in time", async () => {
    vi.useFakeTimers();
    // the SDK limits a call with AbortSignal.timeout, a clock that fake timers do not move
    vi.spyOn(AbortSignal, "timeout").mockImplementation((ms) => {
      const limit = new AbortController();
      setTimeout(() => limit.abort(new DOMException("too slow", "TimeoutError")), ms);
      return limit.signal;
    });
    try {
      let mail = "";
      vi.stubGlobal(
        "fetch",
        vi.fn().mockImplementation((url: string, init: RequestInit) => {
          if (url.includes("anthropic"))
            return new Promise<Response>((_, reject) => {
              init.signal?.addEventListener("abort", () => reject(init.signal?.reason));
            });
          if (url.endsWith("/emails")) mail = JSON.parse(String(init.body)).text;
          return Promise.resolve(new Response("{}", { status: 200 }));
        }),
      );
      const result = sendLead(lead);
      await vi.advanceTimersByTimeAsync(BRIEF_TIME_LIMIT_MS - 1);
      expect(mail).toBe("");
      await vi.advanceTimersByTimeAsync(1);
      expect(await result).toEqual({ ok: true });
      expect(mail).toContain("We need quotes automated");
      expect(mail).not.toContain("AI brief");
    } finally {
      vi.useRealTimers();
    }
  });

  it("sends the lead without a brief when the model call fails", async () => {
    const { mail } = await send(() => new Response("gone", { status: 404 }));
    expect(mail).not.toContain("AI brief");
    expect(mail).toContain("We need quotes automated");
  });
});
