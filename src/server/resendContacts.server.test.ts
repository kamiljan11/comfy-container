// upsertContact against a fake Resend that records calls; createResend against a stubbed fetch.
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createResend,
  isDuplicateContact,
  isMissingPropertyError,
  redactBody,
  upsertContact,
  type ContactWrite,
  type Resend,
} from "./resendContacts.server";

type Call = { path: string; method: string; body: unknown };

function fakeResend(reply: (c: Call, n: number) => [number, string]) {
  const calls: Call[] = [];
  const resend: Resend = async (path, method, body) => {
    const c = { path, method, body };
    calls.push(c);
    const [status, text] = reply(c, calls.length);
    return new Response(text, { status });
  };
  return { calls, resend };
}

const lead: ContactWrite = {
  email: "jan@example.pl",
  properties: { lead_zrodlo: "czat", lead_data: "2026-12-18" },
  unsubscribed: true,
  tag: "lead",
};

describe("Resend error checks", () => {
  it("recognises a missing contact property", () => {
    expect(isMissingPropertyError(422, '{"message":"Property kurs_cel does not exist"}')).toBe(
      true,
    );
    expect(isMissingPropertyError(500, "property")).toBe(false);
    expect(isMissingPropertyError(422, "bad email")).toBe(false);
  });

  it("recognises a duplicate contact", () => {
    expect(isDuplicateContact(409, "")).toBe(true);
    expect(isDuplicateContact(422, '{"message":"Contact already exists"}')).toBe(true);
    expect(isDuplicateContact(422, "something else")).toBe(false);
    expect(isDuplicateContact(500, "already exists")).toBe(false);
  });
});

describe("upsertContact", () => {
  it("creates a new contact with its subscription state and properties", async () => {
    const f = fakeResend(() => [200, "{}"]);
    expect(await upsertContact(f.resend, { ...lead, firstName: "Jan" })).toBe(true);
    expect(f.calls).toEqual([
      {
        path: "/contacts",
        method: "POST",
        body: {
          email: "jan@example.pl",
          first_name: "Jan",
          unsubscribed: true,
          properties: lead.properties,
        },
      },
    ]);
  });

  it("creates missing properties once, then retries the write", async () => {
    const f = fakeResend((c, n) =>
      c.path === "/contacts" && n === 1
        ? [422, "Property lead_zrodlo does not exist"]
        : [200, "{}"],
    );
    expect(await upsertContact(f.resend, lead)).toBe(true);
    const props = f.calls.filter((c) => c.path === "/contact-properties");
    expect(props.map((c) => c.body)).toEqual([
      { key: "lead_zrodlo", type: "string" },
      { key: "lead_data", type: "string" },
    ]);
    expect(f.calls.filter((c) => c.path === "/contacts")).toHaveLength(2);
  });

  it("updates an existing contact WITHOUT touching its subscription", async () => {
    const f = fakeResend((c) => (c.path === "/contacts" ? [409, "already exists"] : [200, "{}"]));
    expect(await upsertContact(f.resend, lead)).toBe(true);
    const patch = f.calls[1];
    expect(patch.path).toBe("/contacts/jan%40example.pl");
    expect(patch.method).toBe("PATCH");
    expect(patch.body).toEqual({ properties: lead.properties });
  });

  it("leaves an existing contact untouched on a create-only write, and counts it as saved", async () => {
    const f = fakeResend((c) => (c.path === "/contacts" ? [409, "already exists"] : [200, "{}"]));
    expect(await upsertContact(f.resend, { ...lead, createOnly: true, segmentId: "seg" })).toBe(
      true,
    );
    expect(f.calls.map((c) => `${c.method} ${c.path}`)).toEqual(["POST /contacts"]);
  });

  it("still reports a refused create-only write that is not a duplicate", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const f = fakeResend(() => [422, "invalid"]);
    expect(await upsertContact(f.resend, { ...lead, createOnly: true })).toBe(false);
    expect(err).toHaveBeenCalledWith("[contacts] contact not saved", {
      tag: "lead",
      status: 422,
      body: "invalid",
    });
    err.mockRestore();
  });

  it("resubscribes an existing contact only when asked to", async () => {
    const f = fakeResend((c) => (c.path === "/contacts" ? [409, "already exists"] : [200, "{}"]));
    const fresh = { ...lead, unsubscribed: false, resubscribe: true, firstName: "Jan" };
    expect(await upsertContact(f.resend, fresh)).toBe(true);
    expect(f.calls[1].body).toEqual({
      first_name: "Jan",
      unsubscribed: false,
      properties: lead.properties,
    });
  });

  it("adds the segment on create, and separately after an update", async () => {
    const created = fakeResend(() => [200, "{}"]);
    await upsertContact(created.resend, { ...lead, segmentId: "seg_1" });
    expect((created.calls[0].body as { segments: unknown }).segments).toEqual([{ id: "seg_1" }]);

    const updated = fakeResend((c) =>
      c.path === "/contacts" ? [409, "already exists"] : [200, "{}"],
    );
    await upsertContact(updated.resend, { ...lead, segmentId: "seg_1" });
    expect(updated.calls.map((c) => `${c.method} ${c.path}`)).toEqual([
      "POST /contacts",
      "PATCH /contacts/jan%40example.pl",
      "POST /contacts/jan%40example.pl/segments/seg_1",
    ]);
  });

  it("still counts as saved when only the segment add fails", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const f = fakeResend((c) =>
      c.path === "/contacts"
        ? [409, "already exists"]
        : c.path.includes("/segments/")
          ? [500, "down"]
          : [200, "{}"],
    );
    expect(await upsertContact(f.resend, { ...lead, segmentId: "seg_1" })).toBe(true);
    expect(warn).toHaveBeenCalledWith("[contacts] contact saved, segment add failed", {
      tag: "lead",
      status: 500,
    });
    warn.mockRestore();
  });

  it("returns false and logs on a refused write or a network error, never throws", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const refused = fakeResend(() => [500, "down"]);
    expect(await upsertContact(refused.resend, lead)).toBe(false);
    expect(err).toHaveBeenCalledWith("[contacts] contact not saved", {
      tag: "lead",
      status: 500,
      body: "down",
    });

    const thrower: Resend = async () => {
      throw new Error("ECONNRESET");
    };
    expect(await upsertContact(thrower, lead)).toBe(false);
    expect(err).toHaveBeenCalledWith("[contacts] contact request failed", {
      tag: "lead",
      error: "Error: ECONNRESET",
    });
    err.mockRestore();
  });
});

describe("redactBody", () => {
  it("masks email addresses in a Resend error body", () => {
    expect(redactBody('{"message":"jan.nowak+x@example.pl is invalid"}')).toBe(
      '{"message":"[email] is invalid"}',
    );
    expect(redactBody("a@b.pl, c@d.com")).toBe("[email], [email]");
  });

  it("leaves text without an address as it is, cut to 300 characters", () => {
    expect(redactBody("down")).toBe("down");
    expect(redactBody("x".repeat(400))).toHaveLength(300);
  });
});

describe("createResend", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("calls the Resend API with the key, JSON body, User-Agent and a timeout", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await createResend("k1")("/contacts", "POST", { a: 1 });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/contacts");
    expect(init.method).toBe("POST");
    expect(init.body).toBe('{"a":1}');
    expect(init.signal).toBeInstanceOf(AbortSignal);
    const h = init.headers as Record<string, string>;
    expect(h.Authorization).toBe("Bearer k1");
    expect(h["Content-Type"]).toBe("application/json");
    expect(h["User-Agent"]).toBe("kamiljan.com/1.0");
  });

  it("sends no body when there is none", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await createResend("k1")("/contacts/x/segments/s", "POST");
    expect((fetchMock.mock.calls[0] as [string, RequestInit])[1]).not.toHaveProperty("body");
  });
});
