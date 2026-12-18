import { describe, expect, it } from "vitest";
import { MAX_TOKEN_CHARS, toConfirmInput, toWaitlistInput } from "./waitlistInput";

describe("toWaitlistInput", () => {
  it("keeps string fields as they are", () => {
    const d = { email: "a@b.pl", name: "Ala", goal: "firma", level: "nie", hp: "" };
    expect(toWaitlistInput(d)).toEqual(d);
  });

  it("turns missing or non-string fields into empty strings", () => {
    expect(toWaitlistInput({ email: 5, name: null, goal: ["x"], level: {}, hp: true })).toEqual({
      email: "",
      name: "",
      goal: "",
      level: "",
      hp: "",
    });
  });

  it("accepts a body that is not an object at all", () => {
    for (const d of [null, undefined, "x", 3]) {
      expect(toWaitlistInput(d)).toEqual({ email: "", name: "", goal: "", level: "", hp: "" });
    }
  });

  it("passes the honeypot through so the server can drop the bot", () => {
    expect(toWaitlistInput({ hp: "bot" }).hp).toBe("bot");
  });
});

describe("toConfirmInput", () => {
  it("keeps a token and bounds its length", () => {
    expect(toConfirmInput({ t: "abc.def" })).toEqual({ t: "abc.def" });
    expect(toConfirmInput({ t: "x".repeat(MAX_TOKEN_CHARS + 50) }).t).toHaveLength(MAX_TOKEN_CHARS);
  });

  it("returns an empty token for anything else", () => {
    for (const d of [null, {}, { t: 1 }, "t"]) expect(toConfirmInput(d)).toEqual({ t: "" });
  });
});
