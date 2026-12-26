// What a paid call is written down for. Only the network is replaced: the package, its retries, the price
// list and the bill are the real ones.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { askModel, Bill, worstOf, type Prompt } from "./guru.model";
import { costOf, worstCost } from "./guru.price";
import { MODEL } from "./model";

/** 900 tokens of a question that the provider confirmed, and an answer as long as it may be. */
const HALF = costOf(MODEL, { input: 900, cacheRead: 0, cacheWrite: 0, output: 100 });

const net = vi.fn<typeof fetch>();
const prompt: Prompt = {
  system: "s".repeat(2_700),
  message: "m".repeat(270),
  maxOutput: 100,
  think: false,
  timeLimitMs: 2_000,
};
/** 1 100 tokens at most, 100 to write. */
const WORST = worstCost(MODEL, 1_100, 100);

const event = (type: string, data: object = {}) =>
  `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;
const start = (usage: object) =>
  event("message_start", {
    message: {
      id: "msg_1",
      type: "message",
      role: "assistant",
      model: MODEL,
      content: [],
      stop_reason: null,
      stop_sequence: null,
      usage,
    },
  });
const words = (text: string) =>
  event("content_block_start", { index: 0, content_block: { type: "text", text: "" } }) +
  event("content_block_delta", { index: 0, delta: { type: "text_delta", text } });
const end = (output: number, reason = "end_turn") =>
  event("content_block_stop", { index: 0 }) +
  event("message_delta", {
    delta: { stop_reason: reason, stop_sequence: null },
    usage: { output_tokens: output },
  }) +
  event("message_stop");
const streamed = (body: BodyInit) =>
  new Response(body, { headers: { "content-type": "text/event-stream" } });
const refused = (status: number) =>
  Response.json(
    { type: "error", error: { type: "api_error", message: "no" } },
    { status, headers: { "retry-after-ms": "1" } },
  );
/** Says something and then breaks off, or goes on for ever. */
const halfAnswer = (how: "breaks" | "hangs", signal?: AbortSignal | null) =>
  new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(start({ input_tokens: 900 }) + words("Half")));
      if (how === "breaks") setTimeout(() => controller.error(new TypeError("terminated")), 5);
      signal?.addEventListener("abort", () => controller.error(signal.reason));
    },
  });

const ask = async (gone = new AbortController().signal, onText = (_: string) => {}) => {
  const bill = new Bill();
  const told = await askModel(prompt, { start: () => {}, text: onText }, gone, bill).catch(
    (error: unknown) => error as Error,
  );
  return { told, spent: bill.total };
};

beforeEach(() => {
  vi.stubGlobal("fetch", net);
  vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
  vi.stubEnv("ANTHROPIC_BASE_URL", "https://model.example/v1");
  vi.stubEnv("GLOBAL_CONFIG", "");
  vi.stubEnv("EDGE_CONFIG", "");
  net.mockReset();
  for (const how of ["info", "warn", "error"] as const)
    vi.spyOn(console, how).mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("the bill of a paid call", () => {
  it("is what the provider counted, with the cache at its own prices", async () => {
    const usage = {
      input_tokens: 90,
      cache_creation_input_tokens: 200,
      cache_read_input_tokens: 700,
      output_tokens: 1,
    };
    net.mockResolvedValueOnce(streamed(start(usage) + words("PICK: F1") + end(12)));
    const { told, spent } = await ask();
    expect(told).toMatchObject({
      text: "PICK: F1",
      tokens: { input: 990, cached: 700, output: 12 },
    });
    expect(spent).toBe(costOf(MODEL, { input: 990, cacheRead: 700, cacheWrite: 200, output: 12 }));
    expect(spent).toBeLessThan(WORST);
  });

  it("is nothing when the provider refused, also after its one retry", async () => {
    net.mockImplementation(async () => refused(400));
    expect((await ask()).spent).toBe(0);
    expect(net).toHaveBeenCalledTimes(1);
    net.mockClear().mockImplementation(async () => refused(529));
    expect((await ask()).spent).toBe(0);
    expect(net).toHaveBeenCalledTimes(2);
  });

  it("is one real price when the first try was refused and the second answered", async () => {
    net.mockResolvedValueOnce(refused(529));
    net.mockResolvedValueOnce(streamed(start({ input_tokens: 1_000 }) + words("Yes.") + end(5)));
    const { spent } = await ask();
    expect(spent).toBe(costOf(MODEL, { input: 1_000, cacheRead: 0, cacheWrite: 0, output: 5 }));
  });

  it("is the known question and the longest answer when the answer broke off", async () => {
    net.mockImplementation(async () => streamed(halfAnswer("breaks")));
    const { told, spent } = await ask();
    expect(told).toBeInstanceOf(Error);
    expect(spent).toBe(HALF);
    expect(spent).toBeLessThan(WORST);
  });

  it.each([
    ["without a word of its end", ""],
    [
      "before its last event",
      event("message_delta", {
        delta: { stop_reason: "end_turn", stop_sequence: null },
        usage: { output_tokens: 3 },
      }),
    ],
  ])("is the same when the stream just ends, %s", async (_, rest) => {
    net.mockImplementation(async () =>
      streamed(start({ input_tokens: 900 }) + words("Half") + rest),
    );
    const { told, spent } = await ask();
    expect(spent).toBe(HALF);
    if (!(told instanceof Error)) expect(told.finishReason).not.toBe("stop");
  });

  it("is no more than that, once, when the reader leaves, and the model is not asked again", async () => {
    // a model named in the store must not bring a second call either
    vi.stubEnv("GLOBAL_CONFIG", "https://config.example/x?token=t");
    const gone = new AbortController();
    net.mockImplementation(async (url, init) =>
      String(url).includes("/item/")
        ? Response.json(`${MODEL}-20261101`)
        : streamed(halfAnswer("hangs", init?.signal)),
    );
    const { told, spent } = await ask(gone.signal, () => gone.abort());
    expect(told).toBeInstanceOf(Error);
    expect(spent).toBe(HALF);
    expect(net.mock.calls.filter(([url]) => String(url).includes("/messages"))).toHaveLength(1);
  });

  it("stays the worst one when the provider never said a word", async () => {
    net.mockImplementation(async () => {
      throw new TypeError("fetch failed");
    });
    expect((await ask()).spent).toBe(WORST);
  });
});

describe("what is set aside before a call", () => {
  it("covers every call that can follow", async () => {
    net.mockImplementation(async () => streamed(halfAnswer("breaks")));
    expect(worstOf(prompt)).toBeGreaterThanOrEqual((await ask()).spent);
    expect(worstOf(prompt, prompt)).toBe(2 * worstOf(prompt));
  });

  it("counts letters of other scripts as whole tokens and more", () => {
    const foreign = { ...prompt, message: "苦".repeat(270) };
    expect(worstOf(foreign)).toBeGreaterThanOrEqual(
      worstCost(MODEL, 1_000 + 2 * 270, prompt.maxOutput),
    );
  });
});
