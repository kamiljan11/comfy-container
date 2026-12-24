import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chosenModel, STORE_TIME_LIMIT_MS, withChosenModel } from "./chatModel";
import { MODEL } from "./model";

const STORE = "https://global-config.vercel.com/ecfg_test?token=read-token";
const NEWER = "claude-haiku-9-9";
const store = vi.fn<typeof fetch>();
const holds = (value: unknown, status = 200) =>
  store.mockResolvedValueOnce(Response.json(value, { status }));

beforeEach(() => {
  vi.stubGlobal("fetch", store);
  vi.stubEnv("GLOBAL_CONFIG", STORE);
  vi.stubEnv("EDGE_CONFIG", "");
  store.mockReset();
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("chosenModel", () => {
  it("takes the stored name, asking for exactly that one item", async () => {
    holds(NEWER);
    expect(await chosenModel()).toEqual({ model: NEWER, why: "store" });
    expect(String(store.mock.calls[0][0])).toBe(
      "https://global-config.vercel.com/ecfg_test/item/chatModel?token=read-token",
    );
  });

  it("also reads the older variable name", async () => {
    vi.stubEnv("GLOBAL_CONFIG", "");
    vi.stubEnv("EDGE_CONFIG", STORE);
    holds("claude-haiku-4-5-20251001");
    expect(await chosenModel()).toEqual({ model: "claude-haiku-4-5-20251001", why: "store" });
  });

  it("is the built-in one without a store, and nothing is asked", async () => {
    vi.stubEnv("GLOBAL_CONFIG", "");
    expect(await chosenModel()).toEqual({ model: MODEL, why: "no-store" });
    expect(store).not.toHaveBeenCalled();
  });

  it.each([
    ["empty", null, 200],
    ["empty", "", 200],
    ["empty", { error: "missing" }, 404],
    ["unreachable", {}, 500],
    ["strange", "claude-opus-5-6", 200],
    ["strange", "claude-haiku-6-preview", 200],
    ["strange", "claude-haiku-5-5 ", 200],
    ["strange", "gpt-5", 200],
    ["strange", { model: NEWER }, 200],
  ])("is the built-in one when the store is %s: %j (%i)", async (why, value, status) => {
    holds(value, status);
    expect(await chosenModel()).toEqual({ model: MODEL, why });
  });

  it("does not wait for a slow store", async () => {
    store.mockImplementationOnce(
      (_url, init) =>
        new Promise((_done, fail) =>
          init!.signal!.addEventListener("abort", () => fail(init!.signal!.reason)),
        ),
    );
    const started = Date.now();
    expect(await chosenModel()).toEqual({ model: MODEL, why: "slow" });
    expect(Date.now() - started).toBeLessThan(STORE_TIME_LIMIT_MS + 1000);
  });

  it("survives a broken address and a broken body", async () => {
    vi.stubEnv("GLOBAL_CONFIG", "not an address");
    expect(await chosenModel()).toEqual({ model: MODEL, why: "unreachable" });
    vi.stubEnv("GLOBAL_CONFIG", STORE);
    store.mockResolvedValueOnce(new Response("<html>"));
    expect(await chosenModel()).toEqual({ model: MODEL, why: "unreachable" });
  });
});

describe("withChosenModel", () => {
  const log = () => vi.mocked(console.info).mock.calls;

  it("calls the stored model with a shorter limit and one retry, and logs it once", async () => {
    holds(NEWER);
    const generate = vi.fn().mockResolvedValue("answer");
    expect(await withChosenModel("bot", 25_000, generate)).toEqual({
      result: "answer",
      model: NEWER,
      why: "store",
    });
    expect(generate.mock.calls).toEqual([[NEWER, { timeout: 15_000, maxRetries: 1 }]]);
    expect(log()).toEqual([["[bot] model", { model: NEWER, why: "store" }]]);
  });

  it("answers with the built-in model when the stored one fails", async () => {
    holds(NEWER);
    const generate = vi.fn().mockRejectedValueOnce(new Error("404")).mockResolvedValue("answer");
    expect(await withChosenModel("lead", 15_000, generate)).toEqual({
      result: "answer",
      model: MODEL,
      why: "failed",
    });
    expect(generate.mock.calls[1]).toEqual([MODEL, { timeout: 15_000 }]);
    expect(log()).toEqual([["[lead] model", { model: MODEL, why: "failed" }]]);
  });

  it("calls the built-in model as before when there is no store", async () => {
    vi.stubEnv("GLOBAL_CONFIG", "");
    const generate = vi.fn().mockResolvedValue("answer");
    await withChosenModel("bot", 25_000, generate);
    expect(generate.mock.calls).toEqual([[MODEL, { timeout: 25_000 }]]);
  });

  it("does not ask the built-in model twice, its error goes to the caller", async () => {
    holds(MODEL);
    const generate = vi.fn().mockRejectedValue(new Error("overloaded"));
    await expect(withChosenModel("bot", 25_000, generate)).rejects.toThrow("overloaded");
    expect(generate).toHaveBeenCalledTimes(1);
  });
});
