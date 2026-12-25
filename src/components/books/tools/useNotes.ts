import { useSyncExternalStore } from "react";
import { notesStore, readNotes, type Note } from "../../../lib/reader/notes";
import type { BookKey } from "../../../lib/reader/pages";

/** Bookmarks and marked words of a book, as they are on the device now. */
export function useNotes(book: BookKey): Note[] {
  return useSyncExternalStore(
    notesStore.subscribe,
    () => readNotes(book),
    () => notesStore.none(),
  );
}
