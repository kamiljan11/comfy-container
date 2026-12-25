// The waitlist runs in two steps (form -> email with link, click -> contact + notice). runSignup and
// runConfirm are tested against a fake Resend that records calls; joinWaitlist / confirmWaitlist (env,
// request header, rate limit) against a stubbed fetch.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { author } from "../content/kurs/pl";
import { FREE_FILM_PREMIERE, FREE_FILM_URL } from "../lib/freeFilm";
import {
  buildConfirmEmail,
  CLONE_LINE,
  CONFIRM_QUESTION,
  buildWaitlistNotice,
  confirmWaitlist,
  contactBody,
  joinWaitlist,
  normalizeSignup,
  runConfirm,
  runSignup,
  type Signup,
  type SignupDeps,
  WAITLIST_TAG,
} from "./waitlist.server";
import { signToken } from "./waitlistToken";

const header = vi.hoisted(() => ({ value: "203.0.113.1" }));
vi.mock("@tanstack/react-start/server", () => ({ getRequestHeader: () => header.value }));

const anna: Signup = { email: "anna@example.pl", name: "Anna", goal: "firma", level: "czasem" };
const NOW = Date.parse("2026-12-18T08:00:00.000Z");
const SECRET = "test-secret";

describe("normalizeSignup", () => {
  it("lowercases and trims the email and keeps valid categories", () => {
    expect(
      normalizeSignup({
        email: " Anna@Example.PL ",
        name: " Anna ",
        goal: "firma",
        level: "czasem",
      }),
    ).toEqual({ ok: true, signup: anna });
  });

  it("rejects something that is not an email", () => {
    expect(normalizeSignup({ email: "anna", goal: "firma" })).toEqual({
      ok: false,
      error: "bad-email",
    });
  });

  it("rejects a goal outside the list, so the list never gets free text", () => {
    expect(normalizeSignup({ email: "a@b.pl", goal: "<script>" })).toEqual({
      ok: false,
      error: "bad-goal",
    });
    expect(normalizeSignup({ email: "a@b.pl" })).toEqual({ ok: false, error: "bad-goal" });
  });

  it("drops an unknown level instead of failing (the question is optional)", () => {
    const n = normalizeSignup({ email: "a@b.pl", goal: "nauka", level: "expert" });
    expect(n.ok && n.signup.level).toBe("");
  });

  it("keeps real first names, including Polish letters and hyphens", () => {
    for (const name of ["Łukasz", "Anna-Maria", "Jan Paweł", "O'Neil"]) {
      const n = normalizeSignup({ email: "a@b.pl", goal: "nauka", name });
      expect(n.ok && n.signup.name).toBe(name);
    }
  });

  it("drops a name that is a link, an address, markup or a header injection", () => {
    for (const name of [
      'https://evil.example/login"style="x',
      "www.evil.example",
      "a@b.pl",
      "<b>x</b>",
      "A\r\nBcc: x@y.z",
    ]) {
      const n = normalizeSignup({ email: "a@b.pl", goal: "nauka", name });
      expect(n.ok && n.signup.name).toBe("");
    }
  });

  it("bounds the name length", () => {
    const n = normalizeSignup({ email: "a@b.pl", goal: "nauka", name: "x".repeat(500) });
    expect(n.ok && n.signup.name).toHaveLength(60);
  });
});

describe("contactBody", () => {
  it("stores the categories as contact properties and subscribes", () => {
    const b = contactBody(anna);
    expect(b.properties).toEqual({
      kurs_cel: "firma",
      kurs_poziom: "czasem",
      kurs_zrodlo: WAITLIST_TAG,
    });
    expect(b.unsubscribed).toBe(false);
  });

  it("adds the segment only when one is configured", () => {
    expect(contactBody(anna)).not.toHaveProperty("segments");
    expect(contactBody(anna, "seg_1").segments).toEqual([{ id: "seg_1" }]);
  });

  it("marks a missing level explicitly", () => {
    expect(contactBody({ ...anna, level: "" }).properties.kurs_poziom).toBe("brak");
  });
});

describe("messages", () => {
  it("says who leads the lessons, in the words of the page", () => {
    const m = buildConfirmEmail(anna, "https://kamiljan.com/kurs/potwierdz?t=a.b", NOW);
    expect(author.voice.text.startsWith(CLONE_LINE)).toBe(true);
    expect(m.text).toContain(CLONE_LINE);
    expect(m.html).toContain(CLONE_LINE);
  });

  it("puts the category and email in a filterable subject for Kamil", () => {
    expect(buildWaitlistNotice(anna, "x", true).subject).toBe(
      "[kurs] zapis na listę (firma): anna@example.pl",
    );
  });

  it("flags a signup that did not reach the list", () => {
    expect(buildWaitlistNotice(anna, "x", false).text).toContain("NIE zapisany w Resend");
  });

  it("thanks in Polish, carries the link, says Polish-only and names no price", () => {
    const m = buildConfirmEmail(anna, "https://kamiljan.com/kurs/potwierdz?t=abc.def", NOW);
    expect(m.text.startsWith("Cześć Anna,")).toBe(true);
    expect(m.text).toContain("dzięki za zapis");
    expect(m.text).toContain("https://kamiljan.com/kurs/potwierdz?t=abc.def");
    expect(m.html).toContain('href="https://kamiljan.com/kurs/potwierdz?t=abc.def"');
    expect(m.text).toContain("tylko po polsku");
    expect(m.text).not.toMatch(/\d+\s?(zł|PLN)/);
  });

  it.each([
    ["before", FREE_FILM_PREMIERE - 1, false],
    ["at", FREE_FILM_PREMIERE, true],
    ["after", FREE_FILM_PREMIERE + 86_400_000, true],
  ])("%s the premiere: links the free film only when it is public", (_when, now, out) => {
    const m = buildConfirmEmail(anna, "https://kamiljan.com/kurs/potwierdz?t=abc.def", now);
    const soon = "Darmowa część kursu wychodzi na YouTube 29 grudnia o 11:00.";
    expect(m.text.includes(FREE_FILM_URL)).toBe(out);
    expect(m.html.includes(`href="${FREE_FILM_URL}"`)).toBe(out);
    expect(m.text.includes(soon)).toBe(!out);
    expect(m.html.includes(soon)).toBe(!out);
    expect(m.html.match(/<a /g)).toHaveLength(out ? 2 : 1); // the button, then the film
    expect(m.text).not.toContain("@kamiljan11");
  });

  it("asks one question to answer by reply, after the link and before the sign-off", () => {
    const m = buildConfirmEmail(anna, "https://kamiljan.com/kurs/potwierdz?t=abc.def", NOW);
    for (const body of [m.text, m.html]) {
      expect(body.split(CONFIRM_QUESTION)).toHaveLength(2); // exactly once
      expect(body.indexOf(CONFIRM_QUESTION)).toBeGreaterThan(body.indexOf("potwierdz?t=abc.def"));
      expect(body.indexOf(CONFIRM_QUESTION)).toBeLessThan(body.indexOf("Kamil Jan"));
    }
    expect(m.text).toContain("Odpisz na tę wiadomość");
  });

  it("never turns the name into a link", () => {
    const m = buildConfirmEmail(
      { ...anna, name: "Ann" },
      "https://kamiljan.com/kurs/potwierdz?t=a.b",
      FREE_FILM_PREMIERE,
    );
    expect(m.html.match(/<a /g)).toHaveLength(2); // the button and the fixed YouTube link
  });
});

type Call = { path: string; method: string; body?: unknown };
type Fake = SignupDeps["resend"];

function fakeResend(reply: (c: Call, n: number) => [number, string]) {
  const calls: Call[] = [];
  const resend: Fake = async (path, method, body) => {
    const c = { path, method, body };
    calls.push(c);
    const [status, text] = reply(c, calls.length);
    return new Response(text, { status });
  };
  return { calls, resend };
}

const deps = (resend: Fake, segmentId?: string): SignupDeps => ({
  resend,
  from: { notice: "bot <b@x.is>", person: "Kamil <k@x.is>" },
  to: "hello@kamiljan.com",
  site: "https://kamiljan.com",
  secret: SECRET,
  segmentId,
  now: () => NOW,
});

const toOf = (c: Call) => (c.body as { to?: string[] } | undefined)?.to?.[0];
const tokenFor = (s: Signup, t = NOW) =>
  signToken({ e: s.email, n: s.name, g: s.goal, l: s.level, t }, SECRET);

describe("runSignup (step 1: the form)", () => {
  it("sends one email to the person with a link to /kurs/potwierdz and stores nothing", async () => {
    const f = fakeResend(() => [200, "{}"]);
    expect(await runSignup(anna, deps(f.resend))).toEqual({ ok: true });
    expect(f.calls).toHaveLength(1);
    expect(f.calls[0].path).toBe("/emails");
    expect(toOf(f.calls[0])).toBe("anna@example.pl");
    expect((f.calls[0].body as { text: string }).text).toMatch(
      /https:\/\/kamiljan\.com\/kurs\/potwierdz\?t=[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/,
    );
  });

  it("takes the time of sending from its clock, so the mail changes by itself at the premiere", async () => {
    for (const now of [FREE_FILM_PREMIERE - 1, FREE_FILM_PREMIERE]) {
      const f = fakeResend(() => [200, "{}"]);
      await runSignup(anna, { ...deps(f.resend), now: () => now });
      const { text } = f.calls[0].body as { text: string };
      expect(text.includes(FREE_FILM_URL)).toBe(now === FREE_FILM_PREMIERE);
    }
  });

  it("asks its one question with the reply going to Kamil, where the answer is read", async () => {
    const f = fakeResend(() => [200, "{}"]);
    await runSignup(anna, deps(f.resend));
    const body = f.calls[0].body as { reply_to: string; text: string };
    expect(body.reply_to).toBe("hello@kamiljan.com");
    expect(body.text).toContain(CONFIRM_QUESTION);
  });

  it("reports send-failed when the email is rejected", async () => {
    const f = fakeResend(() => [500, "down"]);
    expect(await runSignup(anna, deps(f.resend))).toEqual({ ok: false, error: "send-failed" });
  });
});

describe("runConfirm (step 2: the click)", () => {
  it("saves the contact with its categories, then notifies Kamil", async () => {
    const f = fakeResend(() => [200, "{}"]);
    expect(await runConfirm(await tokenFor(anna), deps(f.resend))).toEqual({
      ok: true,
      name: "Anna",
    });
    expect(f.calls[0].path).toBe("/contacts");
    expect((f.calls[0].body as { properties: object }).properties).toMatchObject({
      kurs_cel: "firma",
    });
    expect(toOf(f.calls[1])).toBe("hello@kamiljan.com");
  });

  it("refuses a tampered or expired link without touching Resend", async () => {
    const f = fakeResend(() => [200, "{}"]);
    const good = await tokenFor(anna);
    const forged = good.replace(/^[^.]+/, btoa('{"e":"x@y.pl"}').replace(/=+$/, ""));
    expect(await runConfirm(forged, deps(f.resend))).toEqual({ ok: false, error: "invalid" });
    const old = await tokenFor(anna, NOW - 8 * 24 * 60 * 60 * 1000);
    expect(await runConfirm(old, deps(f.resend))).toEqual({ ok: false, error: "expired" });
    expect(f.calls).toHaveLength(0);
  });

  it("creates missing properties once and retries the contact", async () => {
    const f = fakeResend((c, n) =>
      c.path === "/contacts" && n === 1 ? [422, "Property kurs_cel does not exist"] : [200, "{}"],
    );
    expect((await runConfirm(await tokenFor(anna), deps(f.resend))).ok).toBe(true);
    expect(f.calls.filter((c) => c.path === "/contact-properties")).toHaveLength(3);
    expect(f.calls.filter((c) => c.path === "/contacts")).toHaveLength(2);
  });

  it("re-subscribes an existing contact with name and categories, and adds the segment", async () => {
    const f = fakeResend((c) => (c.path === "/contacts" ? [409, "already exists"] : [200, "{}"]));
    await runConfirm(await tokenFor(anna), deps(f.resend, "seg_1"));
    const patch = f.calls.find((c) => c.method === "PATCH");
    expect(patch?.path).toBe("/contacts/anna%40example.pl");
    expect(patch?.body).toMatchObject({
      first_name: "Anna",
      unsubscribed: false,
      properties: { kurs_cel: "firma" },
    });
    expect(f.calls.map((c) => `${c.method} ${c.path}`)).toContain(
      "POST /contacts/anna%40example.pl/segments/seg_1",
    );
  });

  it("counts the contact as listed even when only the segment add fails", async () => {
    const f = fakeResend((c) =>
      c.path === "/contacts"
        ? [409, "already exists"]
        : c.path.includes("/segments/")
          ? [422, "already in segment"]
          : [200, "{}"],
    );
    await runConfirm(await tokenFor(anna), deps(f.resend, "seg_1"));
    const notice = f.calls.find((c) => toOf(c) === "hello@kamiljan.com");
    expect((notice?.body as { text: string }).text).toContain("zapisany w Resend (kontakty)");
  });

  it("still succeeds when the list fails but Kamil's notice went out, and says so", async () => {
    const f = fakeResend((c) => (c.path === "/contacts" ? [500, "down"] : [200, "{}"]));
    expect((await runConfirm(await tokenFor(anna), deps(f.resend))).ok).toBe(true);
    const notice = f.calls.find((c) => toOf(c) === "hello@kamiljan.com");
    expect((notice?.body as { text: string }).text).toContain("NIE zapisany w Resend");
  });

  it("fails when neither the list nor the notice worked, also on a network error", async () => {
    const f = fakeResend(() => [500, "down"]);
    expect(await runConfirm(await tokenFor(anna), deps(f.resend))).toEqual({
      ok: false,
      error: "save-failed",
    });
    const thrower: Fake = async () => {
      throw new Error("ECONNRESET");
    };
    expect(await runConfirm(await tokenFor(anna), deps(thrower))).toEqual({
      ok: false,
      error: "save-failed",
    });
  });
});

describe("joinWaitlist / confirmWaitlist (env, request, limits)", () => {
  let ip = 0;
  beforeEach(() => {
    ip += 1;
    header.value = `198.51.100.${ip}`; // a fresh client per test, the limiter is module-wide
    vi.stubEnv("RESEND_API_KEY", "test-key");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("sends the confirmation email with the fixed site origin and a User-Agent", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await joinWaitlist({ email: "anna@example.pl", goal: "firma" })).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers["User-Agent"]).toMatch(/kamiljan/);
    expect(JSON.parse(init.body).text).toContain("https://kamiljan.com/kurs/potwierdz?t=");
  });

  it("drops a honeypot hit silently, without sending", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await joinWaitlist({ email: "a@b.pl", goal: "nauka", hp: "x" })).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("says unconfigured when the Resend key is missing", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubGlobal("fetch", vi.fn());
    expect(await joinWaitlist({ email: "a@b.pl", goal: "nauka" })).toEqual({
      ok: false,
      error: "unconfigured",
    });
    expect(await confirmWaitlist("x.y")).toEqual({ ok: false, error: "unconfigured" });
  });

  it("rate-limits the sixth signup from one client within 10 minutes", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));
    for (let i = 0; i < 5; i++) {
      expect((await joinWaitlist({ email: `a${i}@b.pl`, goal: "nauka" })).ok).toBe(true);
    }
    expect(await joinWaitlist({ email: "a6@b.pl", goal: "nauka" })).toEqual({
      ok: false,
      error: "rate-limited",
    });
  });

  it("sends at most two emails to one address a day, whoever asks", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    for (let i = 0; i < 2; i++) {
      header.value = `192.0.2.${i + 1}`;
      expect((await joinWaitlist({ email: "victim@example.pl", goal: "nauka" })).ok).toBe(true);
    }
    header.value = "192.0.2.99";
    expect(await joinWaitlist({ email: "victim@example.pl", goal: "nauka" })).toEqual({
      ok: false,
      error: "rate-limited",
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("confirms a link it issued itself", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await joinWaitlist({ email: "anna@example.pl", name: "Anna", goal: "firma" });
    const link = JSON.parse(fetchMock.mock.calls[0][1].body).text.match(/t=(\S+)/)[1];
    expect(await confirmWaitlist(link)).toEqual({ ok: true, name: "Anna" });
  });
});
