import type { Asked, Passage } from "./talk";

/** What the reader is about to ask: the words in the field and the passage they are about. Pure. */
export interface Draft {
  text: string;
  passage: Passage | null;
}

/** A stopped question comes back with its passage, but never over something the reader has begun since:
 *  then null, and it stays in the talk, where it can be asked again. */
export const afterStop = (draft: Draft, stopped: Asked): Draft | null =>
  draft.text.trim() || draft.passage
    ? null
    : { text: stopped.question, passage: stopped.passage ?? null };
