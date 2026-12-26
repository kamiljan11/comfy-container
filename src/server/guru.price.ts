/**
 * What a call costs, in millionths of a dollar. Prices per million tokens, read on 2026-12-24 at
 * https://platform.claude.com/docs/en/about-claude/pricing. Pure.
 */
interface Price {
  input: number;
  cacheWrite: number;
  cacheRead: number;
  output: number;
}

/** Claude Haiku 5.5 costs five times as much when the whole prompt is over 100 000 tokens. */
export const LONG_PROMPT = 100_000;
const HAIKU_5_5: Price = { input: 0.1, cacheWrite: 0.125, cacheRead: 0.01, output: 0.5 };
const HAIKU_5_5_LONG: Price = { input: 0.5, cacheWrite: 0.625, cacheRead: 0.05, output: 2.5 };

/** A model without a price here is not asked by the guru, so the ceilings in money always hold. */
export const hasPrice = (model: string): boolean => /^claude-haiku-5-5(-\d{8})?$/.test(model);

export interface Usage {
  /** All tokens of the prompt, cached ones included. */
  input: number;
  cacheRead: number;
  cacheWrite: number;
  output: number;
}

export function costOf(model: string, u: Usage): number {
  if (!hasPrice(model)) throw new Error(`no price for ${model}`);
  const p = u.input > LONG_PROMPT ? HAIKU_5_5_LONG : HAIKU_5_5;
  const fresh = Math.max(0, u.input - u.cacheRead - u.cacheWrite);
  return Math.ceil(
    fresh * p.input + u.cacheRead * p.cacheRead + u.cacheWrite * p.cacheWrite + u.output * p.output,
  );
}

/** The dearest a call can get: nothing in the cache, the longest answer. */
export const worstCost = (model: string, promptTokens: number, maxOutput: number): number =>
  costOf(model, { input: promptTokens, cacheRead: 0, cacheWrite: promptTokens, output: maxOutput });

export const dollars = (millionths: number): number => millionths / 1_000_000;
export const millionths = (usd: number): number => Math.round(usd * 1_000_000);
