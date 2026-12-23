/**
 * The Claude model behind the chat bot and the lead brief, and its settings. The only place in the
 * code that names it; how to change it and how to go back: docs/RUNBOOK.md, why: ADR 0002.
 */
export const MODEL = "claude-haiku-5-5";

/**
 * Spread into every generateText call. `maxOutputTokens` covers the model's thinking too, so it is
 * far above the length of an answer. No temperature, topP or topK: this model refuses them.
 */
export const MODEL_SETTINGS = {
  maxOutputTokens: 4000,
  providerOptions: { anthropic: { effort: "low" } },
};

/** The answer stopped before its end: the output limit, or the model's safety filter. */
export const isCut = (finishReason: string | undefined): boolean =>
  finishReason === "length" || finishReason === "content-filter";
