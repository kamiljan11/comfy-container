import { describe, expect, it } from "vitest";
import { consultErrors, wiring } from "./formFields";

const good = { name: "Anna", email: "anna@example.com", message: "Faktury z maila do arkusza." };

describe("what the consultation form says about its fields", () => {
  it("is silent when all of them hold", () => {
    expect(consultErrors(good, "pl").size).toBe(0);
  });

  it("names each wrong field in page order, so the first one gets the focus", () => {
    const wrong = consultErrors({ name: "  ", email: "anna@", message: "" }, "en");
    expect([...wrong.keys()]).toEqual(["name", "email", "message"]);
  });

  it("tells an empty question from one that is too short", () => {
    const empty = consultErrors({ ...good, message: "   " }, "pl").get("message");
    const short = consultErrors({ ...good, message: "faktury" }, "pl").get("message");
    expect(empty).not.toBe(short);
    expect(consultErrors({ ...good, message: "0123456789" }, "pl").size).toBe(0);
  });
});

describe("wiring", () => {
  const field = { lang: "pl", idPrefix: "k", errors: new Map([["email", "x"]]) } as const;

  it("ties a wrong input to its message and to its hint", () => {
    expect(wiring(field, "email", true)["aria-describedby"]).toBe("k-email-error k-email-hint");
    expect(wiring(field, "email")["aria-invalid"]).toBe(true);
  });

  it("leaves a good input alone", () => {
    expect(wiring(field, "name")).toEqual({
      "aria-invalid": undefined,
      "aria-describedby": undefined,
      "data-wrong": undefined,
    });
  });
});
