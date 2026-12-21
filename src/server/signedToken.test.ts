import { describe, expect, it } from "vitest";
import { signPayload, verifyPayload, type Signed } from "./signedToken";
import { verifyToken } from "./waitlistToken";

type P = Signed & { w: string };
const isP = (v: unknown): v is P =>
  !!v && typeof v === "object" && typeof (v as P).w === "string" && typeof (v as P).t === "number";
const NOW = 1_766_300_000_000;

describe("signedToken", () => {
  it("round-trips a payload for the same purpose", async () => {
    const t = await signPayload("a", { w: "x", t: NOW } as P, "s");
    expect(await verifyPayload("a", t, "s", NOW, isP)).toEqual({
      ok: true,
      payload: { w: "x", t: NOW },
    });
  });

  it("rejects a link issued for another purpose (a dictionary link cannot confirm the waitlist)", async () => {
    const t = await signPayload("slowniczek", { w: "x", t: NOW } as P, "s");
    expect(await verifyPayload("kurs", t, "s", NOW, isP)).toEqual({ ok: false, error: "invalid" });
  });

  it("rejects a payload that fails the guard", async () => {
    const t = await signPayload("a", { t: NOW }, "s");
    expect(await verifyPayload("a", t, "s", NOW, isP)).toEqual({ ok: false, error: "invalid" });
  });

  it("keeps waitlist links signed before the extraction valid (same key prefix)", async () => {
    // made with the pre-ADR-0013 waitlistToken.ts from origin/main 97c5cb3
    const old =
      "eyJlIjoiYUBiLnBsIiwibiI6IkFsYSIsImciOiJwcmFjYSIsImwiOiIiLCJ0IjoxNzY2MzAwMDAwMDAwfQ." +
      "QCr5ts6gNdfAEMM_3JPw2--6Ca6sWdxWG-cP0QD1FrQ";
    const r = await verifyToken(old, "test-secret", NOW + 1000);
    expect(r.ok && r.payload.e).toBe("a@b.pl");
  });
});
