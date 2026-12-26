import { BOOK_KEYS, toFile } from "./backup";
import { readNotes } from "./notes";
import { loadPlace, loadPrefs } from "./storage";

/** Something a file could carry to another device. */
export const hasOwnThings = (): boolean =>
  BOOK_KEYS.some((key) => loadPlace(key) !== null || readNotes(key).length > 0);

/** Hands the reader a file with the bookmarks, notes and places of both books (backup.ts). */
export function saveBackup(name: string): void {
  const now = new Date();
  const one = (key: (typeof BOOK_KEYS)[number]) => ({
    place: loadPlace(key),
    notes: readNotes(key),
  });
  const data = toFile(
    { look: loadPrefs(), books: { short: one("short"), full: one("full") } },
    now,
  );
  const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}-${now.toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
