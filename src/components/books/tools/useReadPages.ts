import { useEffect, useState, useSyncExternalStore } from "react";
import type { BookKey } from "../../../lib/reader/pages";
import { readPages, readStore } from "../../../lib/reader/readPages";

/** The pages of a book this reader has read to their end. */
export const useReadPages = (book: BookKey): ReadonlySet<string> =>
  useSyncExternalStore(
    readStore.subscribe,
    () => readPages(book),
    () => readStore.none(),
  );

/** Room for the contents beside the text; the same width as in reader.css, which keeps the room free
 *  from the first paint on. */
export function useWide(): boolean {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1100px)");
    const read = () => setWide(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);
  return wide;
}
