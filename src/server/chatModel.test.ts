import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chosenModel, forgetMisses, PAUSE_MS, withChosenModel } from "./chatModel";
import { STORE_TIME_LIMIT_MS } from "./configStore";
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
  const good = { text: "answer", finishReason: "stop" };
  const refusal = Object.assign(new Error("secret question"), {
    name: "AI_APICallError",
    statusCode: 404,
  });
  const ask = (generate: Parameters<typeof withChosenModel>[2]) => {
    holds(NEWER);
    return withChosenModel("bot", 25_000, generate);
  };

  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    forgetMisses();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("calls the stored model with a shorter limit and one retry, and logs it once", async () => {
    const generate = vi.fn().mockResolvedValue(good);
    expect(await ask(generate)).toEqual({ result: good, model: NEWER, why: "store" });
    expect(generate.mock.calls).toEqual([[NEWER, { timeout: 15_000, maxRetries: 1 }]]);
    expect(log()).toEqual([["[bot] model", { model: NEWER, why: "store" }]]);
  });

  it("answers with the built-in model when the stored one fails, and logs kind and status", async () => {
    const generate = vi.fn().mockRejectedValueOnce(refusal).mockResolvedValue(good);
    expect(await ask(generate)).toEqual({ result: good, model: MODEL, why: "failed" });
    expect(generate.mock.calls[1]).toEqual([MODEL, { timeout: 25_000 }]);
    expect(vi.mocked(console.warn).mock.calls).toEqual([
      ["[bot] stored model failed", { kind: "AI_APICallError", status: 404 }],
    ]);
  });

  it.each([
    ["fails", () => Promise.reject(refusal)],
    ["answers nothing", () => Promise.resolve({ text: " ", finishReason: "stop" })],
    ["is cut off", () => Promise.resolve({ text: "half", finishReason: "length" })],
    [
      "is slow",
      () => {
        vi.advanceTimersByTime(10_001);
        return Promise.resolve(good);
      },
    ],
  ])("leaves the stored model alone for ten minutes after it twice %s", async (_how, miss) => {
    const generate = vi.fn((name: string) => (name === MODEL ? Promise.resolve(good) : miss()));
    const asked = () => generate.mock.calls.filter(([name]) => name === NEWER).length;
    await ask(generate);
    await ask(generate);
    expect(await ask(generate)).toEqual({ result: good, model: MODEL, why: "paused" });
    expect(asked()).toBe(2);
    vi.advanceTimersByTime(PAUSE_MS);
    await ask(generate);
    expect(asked()).toBe(3);
  });

  it.each([
    [25_000, 15_000],
    [15_000, 9_000],
  ])("keeps both tries together within %i ms", async (limit, share) => {
    holds(NEWER);
    const generate = vi.fn((name: string, limits: { timeout: number }) => {
      if (name === MODEL) return Promise.resolve(good);
      vi.advanceTimersByTime(limits.timeout); // the stored model hangs until its limit
      return Promise.reject(refusal);
    });
    await withChosenModel("bot", limit, generate);
    expect(generate.mock.calls.map(([, limits]) => limits.timeout)).toEqual([share, limit - share]);
  });

  it("forgets a single miss after a good answer, and all of them for another name", async () => {
    const generate = vi.fn().mockResolvedValue(good);
    generate.mockRejectedValueOnce(refusal);
    await ask(generate);
    await ask(generate);
    generate.mockRejectedValueOnce(refusal);
    await ask(generate);
    expect((await ask(generate)).why).toBe("store");
    holds("claude-haiku-7");
    expect((await withChosenModel("bot", 25_000, generate)).model).toBe("claude-haiku-7");
  });

  it("calls the built-in model as before when there is no store", async () => {
    vi.stubEnv("GLOBAL_CONFIG", "");
    const generate = vi.fn().mockResolvedValue(good);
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
