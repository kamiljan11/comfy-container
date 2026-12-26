// Whether a mail really went out: the alarm of the guru counts on it.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sendEmail } from "./email.server";

const net = vi.fn<typeof fetch>();
const mail = { to: "a@example.com", subject: "s", text: "t" };

beforeEach(() => {
  vi.stubGlobal("fetch", net);
  vi.stubEnv("EMAIL_PROVIDER", "resend");
  vi.stubEnv("RESEND_API_KEY", "test-key");
  net.mockReset();
  for (const how of ["log", "warn", "error"] as const)
    vi.spyOn(console, how).mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("sendEmail", () => {
  it("says yes only when the provider took it", async () => {
    net.mockResolvedValueOnce(Response.json({ id: "1" }));
    expect(await sendEmail(mail)).toBe(true);
    net.mockResolvedValueOnce(new Response("no", { status: 422 }));
    expect(await sendEmail(mail)).toBe(false);
  });

  it.each([
    ["the provider is not chosen", "EMAIL_PROVIDER"],
    ["there is no key", "RESEND_API_KEY"],
  ])("says no when %s and the mail stands only in the log", async (_, name) => {
    vi.stubEnv(name, "");
    expect(await sendEmail(mail)).toBe(false);
    expect(net).not.toHaveBeenCalled();
  });

  it("gives up in time", async () => {
    net.mockImplementation(
      (_url, init) =>
        new Promise((_, reject) =>
          init?.signal?.addEventListener("abort", () => reject(init.signal?.reason)),
        ),
    );
    expect(await sendEmail(mail, 20)).toBe(false);
  });
});
