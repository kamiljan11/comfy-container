import { useSyncExternalStore } from "react";
import type { Asked, Passage } from "./talk";

/**
 * What the reader is about to ask: the words in the field, the passage they are about, and a question that waits
 * for the consent. In the memory of the open page like the talk, so it is still there after a look at the
 * privacy policy or at another chapter, and gone after a reload.
 */
export interface Draft {
  text: string;
  passage: Passage | null;
  /** `fromField`: it stands in the field too, which becomes empty when it is sent. */
  held: { asked: Asked; fromField: boolean } | null;
}

const EMPTY: Draft = { text: "", passage: null, held: null };
let draft = EMPTY;
const listeners = new Set<() => void>();

export const currentDraft = (): Draft => draft;
export function setDraft(change: Partial<Draft>): void {
  draft = { ...draft, ...change };
  listeners.forEach((tell) => tell());
}

/** A question that got no answer comes back with its passage, but never over something the reader has begun
 *  since: then false, and it stays in the talk, where it can be asked again. */
export function putBack({ question, passage }: Asked): boolean {
  if (draft.text.trim() || draft.passage) return false;
  setDraft({ text: question, passage: passage ?? null });
  return true;
}

export const useDraft = (): Draft =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      return () => listeners.delete(tell);
    },
    currentDraft,
    () => EMPTY,
  );
