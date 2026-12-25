import { GURU } from "./settings";
import type { GuruAsk, GuruTurn, Spot } from "./types";

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const words = (v: unknown, max: number): string => (typeof v === "string" ? v.slice(0, max) : "");

function toSpot(v: unknown): Spot | undefined {
  if (!isRecord(v) || (v.book !== "short" && v.book !== "full")) return undefined;
  if (typeof v.id !== "string" || !/^[a-z0-9-]{1,120}$/.test(v.id)) return undefined;
  const block = Number.isInteger(v.block) && Number(v.block) > 0 ? Number(v.block) : 0;
  return { book: v.book, id: v.id, block };
}

/** Whatever was posted, as a question the server can work with; an unusable one has no words. */
export function toGuruAsk(raw: unknown): GuruAsk {
  const v = isRecord(raw) ? raw : {};
  const earlier: GuruTurn[] = (Array.isArray(v.earlier) ? v.earlier : [])
    .filter(isRecord)
    .slice(-GURU.talk.earlierTurns)
    .map((t) => ({
      question: words(t.question, GURU.question.max),
      answer: words(t.answer, GURU.talk.earlierChars),
    }));
  const spot = toSpot(v.spot);
  const marked = words(v.words, 400);
  const page = isRecord(v.page) ? v.page : {};
  return {
    question: words(v.question, GURU.question.max),
    lang: v.lang === "en" ? "en" : "pl",
    earlier,
    page: { token: words(page.token, 400), work: Number(page.work) },
    agreed: v.agreed === true,
    ...(spot ? { spot } : {}),
    ...(spot && marked ? { words: marked } : {}),
  };
}
