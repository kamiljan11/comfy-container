import { describe, expect, it } from "vitest";
import { confirm, signup } from "../../content/kurs/pl";
import { confirmErrorText, waitlistErrorText } from "./waitlistErrors";

describe("waitlistErrorText", () => {
  it("tells the visitor to fix a bad email", () => {
    expect(waitlistErrorText("bad-email")).toBe(signup.errors["bad-email"]);
  });
  it("asks to wait when rate-limited", () => {
    expect(waitlistErrorText("rate-limited")).toBe(signup.errors["rate-limited"]);
  });
  it("falls back to a message with the contact address for server-side failures", () => {
    for (const c of ["unconfigured", "send-failed", "anything"]) {
      expect(waitlistErrorText(c)).toContain("hello@kamiljan.com");
    }
  });
});

describe("confirmErrorText", () => {
  it("explains a broken and an expired link differently", () => {
    expect(confirmErrorText("invalid")).toBe(confirm.errors.invalid);
    expect(confirmErrorText("expired")).toBe(confirm.errors.expired);
  });
  it("asks to wait when rate-limited", () => {
    expect(confirmErrorText("rate-limited")).toBe(confirm.errors["rate-limited"]);
  });
  it("falls back to the contact address for server-side failures", () => {
    for (const c of ["unconfigured", "save-failed", "anything"]) {
      expect(confirmErrorText(c)).toContain("hello@kamiljan.com");
    }
  });
});
