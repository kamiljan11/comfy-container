import { useSyncExternalStore } from "react";
import type { GuruAnswer, GuruReply, GuruTurn, Quota, Spot } from "./types";

/**
 * The talk with the guru. It lives in the memory of the open page: it survives a click to another
 * chapter and is gone after a reload. Nothing is written to the browser's storage, because questions
 * about faith and health are nobody's business (ADR 0020).
 */
export type Outcome =
  | { state: "waiting" }
  /** Checked sentences so far; the places and quotations come with the whole answer. */
  | { state: "answering"; paragraphs: string[] }
  | { state: "answered"; answer: GuruAnswer }
  | { state: "crisis" }
  | { state: "pause"; who: "talk" | "answers" | "visitor" | "day" }
  /** Stopped by the reader, who was already writing something else. */
  | { state: "stopped" }
  | { state: "failed" };

export interface Passage extends Spot {
  /** What the page shows of it. */
  shown: string;
  /** Set when the reader marked words, not a whole paragraph. */
  words?: string;
}

export interface Asked {
  question: string;
  passage?: Passage;
  /** The chapter that was open: "this chapter" means that one, also when it is asked again. */
  spot?: Spot;
  /** Offered by the window and understood without the talk before it, which stays at home: only so can the
   *  ready answer be given, which costs nothing and is there when the answers of the day are not. */
  alone?: boolean;
}

export interface Exchange extends Asked {
  id: number;
  outcome: Outcome;
}

export const isOpen = (o: Outcome): boolean => o.state === "waiting" || o.state === "answering";

export const outcomeOf = (reply: GuruReply | null): Outcome => {
  if (!reply?.ok) return { state: "failed" };
  if ("crisis" in reply) return { state: "crisis" };
  if ("pause" in reply) return { state: "pause", who: reply.pause };
  return { state: "answered", answer: reply.answer };
};

/** What the server gets of the talk before question `id`: real answers only. A question that sounded
 *  like a crisis was answered on the page and is never sent on. */
export const earlierTurns = (all: Exchange[], id: number): GuruTurn[] =>
  all.flatMap((e) =>
    e.id < id && e.outcome.state === "answered" && e.outcome.answer.paragraphs.length
      ? [{ question: e.question, answer: e.outcome.answer.paragraphs.join("\n") }]
      : [],
  );

/** Cautions that have not stood under an earlier answer: said once, clearly, not every time. */
export function newCautions(all: Exchange[], id: number): string[] {
  const of = (e: Exchange) => (e.outcome.state === "answered" ? e.outcome.answer.cautions : []);
  const before = new Set(all.filter((e) => e.id < id).flatMap(of));
  return all
    .filter((e) => e.id === id)
    .flatMap(of)
    .filter((c) => !before.has(c));
}

const NOTHING: Exchange[] = [];
let talk: Exchange[] = NOTHING;
let nextId = 1;
const listeners = new Set<() => void>();

function change(next: Exchange[]) {
  talk = next;
  listeners.forEach((tell) => tell());
}

export const currentTalk = (): Exchange[] => talk;

export function addQuestion(asked: Asked): number {
  const id = nextId++;
  change([...talk, { ...asked, id, outcome: { state: "waiting" } }]);
  return id;
}

export const settle = (id: number, outcome: Outcome): void =>
  change(talk.map((e) => (e.id === id ? { ...e, outcome } : e)));

export const dropQuestion = (id: number): void => change(talk.filter((e) => e.id !== id));

export const clearTalk = (): void => change(NOTHING);

export const useTalk = (): Exchange[] =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      return () => listeners.delete(tell);
    },
    currentTalk,
    () => NOTHING,
  );

/** What is left of today's answers, as the server said last; null until it said anything. */
let quota: Quota | null = null;
export const currentQuota = (): Quota | null => quota;
export function setQuota(next: Quota | null): void {
  quota = next;
  listeners.forEach((tell) => tell());
}
/** A stopped answer of which something could be read counts too, but its last word never arrives. */
export const countStopped = (): void =>
  setQuota(quota && { ...quota, left: Math.max(0, quota.left - 1) });

export const useQuota = (): Quota | null =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      return () => listeners.delete(tell);
    },
    currentQuota,
    () => null,
  );
