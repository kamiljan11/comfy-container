// What really goes over the wire: the real SDK with a stubbed fetch, so an SDK update that drops
// or adds a setting turns this red.
import { createAnthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";
import { describe, expect, it } from "vitest";
import { isCut, MODEL, MODEL_SETTINGS } from "./model";

async function send(stopReason: string) {
  const bodies: Record<string, unknown>[] = [];
  const anthropic = createAnthropic({
    apiKey: "test-key",
    fetch: async (_url, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return Response.json({
        type: "message",
        id: "msg_1",
        model: MODEL,
        role: "assistant",
        content: [{ type: "text", text: "half an ans" }],
        stop_reason: stopReason,
        usage: { input_tokens: 1, output_tokens: 1 },
      });
    },
  });
  const res = await generateText({ model: anthropic(MODEL), prompt: "hi", ...MODEL_SETTINGS });
  return { body: bodies[0], res };
}

describe("the model call", () => {
  it("names the model, its effort and output limit, and sends no sampling parameters", async () => {
    const { body, res } = await send("end_turn");
    expect(body).toMatchObject({
      model: "claude-haiku-5-5",
      max_tokens: 4000,
      output_config: { effort: "low" },
    });
    for (const key of ["temperature", "top_p", "top_k"]) expect(body).not.toHaveProperty(key);
    expect(isCut(res.finishReason)).toBe(false);
  });

  it.each(["max_tokens", "refusal"])("sees an answer that stopped with %s as cut", async (why) => {
    expect(isCut((await send(why)).res.finishReason)).toBe(true);
  });
});
