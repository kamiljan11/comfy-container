import { hkdfSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { guruSecret } from "./guru.secret";

const API = "the-key-of-the-provider";

describe("what the guru signs with", () => {
  it("is its own secret when there is one", async () => {
    expect(await guruSecret({ GURU_SECRET: "own", ANTHROPIC_API_KEY: API })).toBe("own");
  });
  it("is derived from the key of the provider, never that key itself", async () => {
    const key = await guruSecret({ ANTHROPIC_API_KEY: API });
    const label = "kamiljan.com guru: page tokens and hidden addresses, v1";
    const wanted = hkdfSync("sha256", API, Buffer.alloc(32), label, 32);
    expect(key).toBe(Buffer.from(wanted).toString("hex"));
    expect(key).not.toContain(API);
    expect(await guruSecret({ ANTHROPIC_API_KEY: API, GURU_SECRET: "" })).toBe(key);
    expect(await guruSecret({ ANTHROPIC_API_KEY: "another" })).not.toBe(key);
  });
  it("is empty without either", async () => {
    expect(await guruSecret({})).toBe("");
  });
});
