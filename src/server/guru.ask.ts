/**
 * One question from its words to a checked answer: find the chapters, read them, answer, check. Used by
 * the site (guru.server.ts) and by the evaluation (scripts/guru/eval.ts), so that both do the same.
 */
import { GURU } from "../lib/guru/settings";
import type { GuruAsk } from "../lib/guru/types";
import { readAnswer, readSoFar, type ReadResult } from "./guru.answer";
import { chapterAt, chaptersWithWords, chapterTexts, type Knowledge } from "./guru.knowledge";
import { askModel, worstOf, type Bill, type Prompt, type Told } from "./guru.model";
import { askText, guruSystem, readWhere, whereText, withChapters } from "./guru.prompt";

export interface Outcome extends ReadResult {
  /** The answer stopped in the middle: it could have lost its caution or its place. */
  cut: boolean;
  /** The provider's own filter stopped it: there is nothing to try again, and maybe somebody to help. */
  filtered: boolean;
  raw: string;
  picked: string[];
  tokens: Told["tokens"];
}

const whereOf = (system: string, question: string): Prompt => ({
  system,
  message: whereText(question),
  maxOutput: GURU.answer.maxWhere,
  think: false,
  timeLimitMs: GURU.answer.whereLimitMs,
});
const answerOf = (system: string, message: string): Prompt => ({
  system,
  message,
  maxOutput: GURU.answer.maxOutput,
  think: true,
  timeLimitMs: GURU.answer.timeLimitMs,
});

let longest = 0;
/** The four longest chapters, with their twins: no question can bring more. */
function longestChapters(k: Knowledge): number {
  longest ||= [...k.chapters.keys()]
    .filter((c) => c.startsWith("F"))
    .map((c) => chapterTexts(k, [c]).length)
    .sort((a, b) => b - a)
    .slice(0, 4)
    .reduce((a, b) => a + b, 0);
  return longest;
}

/** The dearest this question can get, before anything is asked. */
export function worstOfAsk(ask: GuruAsk, k: Knowledge): number {
  const system = guruSystem(k);
  const question = askText(ask, k);
  return worstOf(
    whereOf(system, question),
    whereOf(system, question), // asked again when it hangs
    answerOf(system, question + " ".repeat(longestChapters(k))),
  );
}

export async function answerQuestion(
  ask: GuruAsk,
  k: Knowledge,
  on: { start: () => void; text: (paragraphs: string[]) => void },
  gone: AbortSignal,
  bill: Bill,
): Promise<Outcome> {
  const system = guruSystem(k);
  const question = askText(ask, k);
  const before = ask.earlier.map((turn) => turn.question);
  const silent = { start: () => {}, text: () => {} };
  const findChapters = async () => {
    const told = await askModel(whereOf(system, question), silent, gone, bill);
    // half a line could be half of "crisis"
    if (!["stop", "length", "content-filter"].includes(told.finishReason))
      throw new Error("the first step broke off");
    return told;
  };
  // once in some hundred calls the provider lets a small question hang (seen 24.12.2026: 30 seconds)
  const first = await findChapters().catch((error: unknown) => {
    if (gone.aborted) throw error;
    return findChapters();
  });
  const filtered = (told: Told) => told.finishReason === "content-filter";
  const nothing = (raw: string) => ({
    ...readAnswer(raw, k, ask.question, before),
    cut: false,
    filtered: filtered(first),
    raw,
    picked: [],
    tokens: first.tokens,
  });
  if (filtered(first)) return nothing("KIND: off");
  const where = readWhere(first.text, k);
  if (where === "off" || where === "crisis") return nothing(`KIND: ${where}`);
  const open = ask.spot && chapterAt(k, ask.spot)?.code;
  const extra = [...(open ? [open] : []), ...chaptersWithWords(k, ask.question, where.length > 0)];

  let shown = 0;
  const told = await askModel(
    answerOf(system, withChapters(question, k, where, extra)),
    {
      start: on.start,
      text: (soFar) => {
        const paragraphs = readSoFar(soFar, k, ask.question, before);
        const length = paragraphs.join("").length;
        if (length !== shown) on.text(paragraphs);
        shown = length;
      },
    },
    gone,
    bill,
  );
  const add = (key: keyof Told["tokens"]) => first.tokens[key] + told.tokens[key];
  return {
    ...readAnswer(told.text, k, ask.question, before),
    cut: told.finishReason !== "stop", // the limit, the filter, or a stream that ended early
    filtered: filtered(told),
    raw: told.text,
    picked: [...where, ...extra],
    tokens: { input: add("input"), cached: add("cached"), output: add("output") },
  };
}
