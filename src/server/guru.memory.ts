/**
 * Answers that need no paid call. Two kinds: the ready answers to the questions the page offers, written
 * by the model once, read by a person and kept in src/data/guru/ready.json; and answers to a question
 * somebody asked before, kept in the memory of this server for a day under a keyed hash of the question.
 * The question itself is not kept, nor who asked it. Only a first question without a passage counts:
 * anything later depends on the talk.
 */
import ready from "../data/guru/ready.json";
import { GURU } from "../lib/guru/settings";
import type { GuruAnswer, GuruAsk } from "../lib/guru/types";
import { plainWords } from "../lib/guru/words";
import { readAnswer } from "./guru.answer";
import type { Knowledge } from "./guru.knowledge";

interface ReadyAnswer {
  questions: string[];
  /** Exactly what the model wrote. */
  raw: string;
}

/** Two spellings of one question are one question: no case, accents, punctuation. */
const sameQuestion = (q: string): string =>
  plainWords(q)
    .replace(/[^\p{L}\p{N} ]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Latin letters, digits and everyday punctuation. The key drops the punctuation and the accents; whatever
 *  else it would drop could say something to the model that the next asker does not see. */
const KEY_KEEPS_IT = /^(?:(?=\p{L})\p{Script=Latin}|[\p{Nd}\s.,;:?!'"„”“‘’…–—()/%-])*$/u;

const canRemember = (ask: GuruAsk): boolean =>
  !ask.earlier.length &&
  !ask.spot?.block &&
  ask.question.length <= GURU.memory.maxChars &&
  KEY_KEEPS_IT.test(ask.question.normalize("NFC"));

let written: Map<string, string> | undefined;

/** The ready answer goes through the same checks as a fresh one, against the book as it is today. */
export function readyAnswer(ask: GuruAsk, k: Knowledge): GuruAnswer | null {
  if (!canRemember(ask)) return null;
  written ??= new Map(
    (ready.answers as ReadyAnswer[]).flatMap((a) =>
      a.questions.map((q) => [sameQuestion(q), a.raw] as const),
    ),
  );
  const raw = written.get(sameQuestion(ask.question));
  return raw === undefined ? null : readAnswer(raw, k, ask.question).answer;
}

const kept = new Map<string, { answer: GuruAnswer; until: number }>();

async function keyOf(ask: GuruAsk, secret: string): Promise<string> {
  // the chapter counts: "explain this chapter" is another question in every one
  const text = `${secret}:${ask.lang}:${ask.spot?.book ?? ""}:${ask.spot?.id ?? ""}:${sameQuestion(ask.question)}`;
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return String.fromCharCode(...new Uint8Array(hash));
}

export async function recall(
  ask: GuruAsk,
  secret: string,
  now: number,
): Promise<GuruAnswer | null> {
  if (!canRemember(ask)) return null;
  const found = kept.get(await keyOf(ask, secret));
  return found && found.until > now ? found.answer : null;
}

/** Keeps answers that name their place; a "care" answer may speak to one person, so it is left out. */
export async function remember(
  ask: GuruAsk,
  answer: GuruAnswer,
  secret: string,
  now: number,
): Promise<void> {
  if (!canRemember(ask) || !["book", "beside", "both"].includes(answer.kind)) return;
  for (const [key, { until }] of kept) if (until <= now) kept.delete(key);
  if (kept.size >= GURU.memory.answers) {
    const oldest = kept.keys().next().value;
    if (oldest !== undefined) kept.delete(oldest);
  }
  kept.set(await keyOf(ask, secret), { answer, until: now + GURU.memory.hours * 3_600_000 });
}

export const forgetAnswers = (): void => kept.clear();
