import { describe, expect, it } from "vitest";
import { signToken, TOKEN_MAX_AGE_MS, verifyToken, type ConfirmPayload } from "./waitlistToken";

const p: ConfirmPayload = { e: "zofia@example.pl", n: "Zofia", g: "praca", l: "", t: 1_000_000 };

describe("waitlist confirmation token", () => {
  it("round-trips a payload, Polish letters included", async () => {
    const tok = await signToken(p, "k");
    expect(tok).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
    expect(await verifyToken(tok, "k", p.t + 1000)).toEqual({ ok: true, payload: p });
  });

  it("rejects another key, a changed payload, a changed signature and garbage", async () => {
    const tok = await signToken(p, "k");
    expect(await verifyToken(tok, "other", p.t)).toEqual({ ok: false, error: "invalid" });
    const [body, sig] = tok.split(".");
    const other = (await signToken({ ...p, e: "x@y.pl" }, "k")).split(".")[0];
    expect(await verifyToken(`${other}.${sig}`, "k", p.t)).toEqual({ ok: false, error: "invalid" });
    const flipped = sig.slice(0, -1) + (sig.endsWith("A") ? "B" : "A");
    expect(await verifyToken(`${body}.${flipped}`, "k", p.t)).toEqual({
      ok: false,
      error: "invalid",
    });
    // a signature cut to 21 chars (1 mod 4) is not decodable base64: still "invalid", never a throw
    expect(await verifyToken(`${body}.${sig.slice(0, 21)}`, "k", p.t)).toEqual({
      ok: false,
      error: "invalid",
    });
    for (const junk of ["", "abc", "a.b", "<script>.x", `${body}`]) {
      expect(await verifyToken(junk, "k", p.t)).toEqual({ ok: false, error: "invalid" });
    }
  });

  it("expires after 7 days and refuses links from the future", async () => {
    const tok = await signToken(p, "k");
    expect((await verifyToken(tok, "k", p.t + TOKEN_MAX_AGE_MS - 1)).ok).toBe(true);
    expect(await verifyToken(tok, "k", p.t + TOKEN_MAX_AGE_MS + 1)).toEqual({
      ok: false,
      error: "expired",
    });
    expect(await verifyToken(tok, "k", p.t - 10 * 60_000)).toEqual({
      ok: false,
      error: "expired",
    });
  });
});
