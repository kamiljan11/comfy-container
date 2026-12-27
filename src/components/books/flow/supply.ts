import type { useRouter } from "@tanstack/react-router";
import { holdBook } from "../../../lib/reader/held";
import type { BookKey, PageInfo, ReaderPage } from "../../../lib/reader/pages";
import { savesData } from "../useKeptBook";

/** A chapter that did not come is not asked for again with every move of the text. */
const AGAIN_MS = 4000;

export interface Supply {
  /** Asks for one chapter. */
  one: (id: string) => Promise<void>;
  /** Asks for some of the rest of the book: it comes as one piece in any case (useKeptBook.ts). */
  some: (wanted: PageInfo[]) => Promise<void>;
  /** The net is back, or somebody asks once more: what did not come may be asked for at once. */
  again: () => void;
  stop: () => void;
}

/** Fetches chapters into `seen`, and tells of each whether it came. */
export function supply({
  router,
  book,
  seen,
  came,
  lost,
}: {
  router: ReturnType<typeof useRouter>;
  book: BookKey;
  seen: Map<string, ReaderPage>;
  came: () => void;
  lost: (id: string) => void;
}): Supply {
  let gone = false;
  const fetching = new Set<string>();
  /** The ones that did not come, and when. */
  const missed = new Map<string, number>();
  const one = async (id: string) => {
    if (fetching.has(id) || seen.has(id)) return;
    if (Date.now() - (missed.get(id) ?? -Infinity) < AGAIN_MS) return;
    fetching.add(id);
    try {
      const matches = await router.preloadRoute({
        to: "/ksiazki/$book/$chapter",
        params: { book, chapter: id },
      });
      const match = matches?.find((m) => m.routeId === "/ksiazki_/$book/$chapter");
      const data = match?.status === "success" ? match.loaderData : undefined;
      if (data) seen.set(id, data.page);
    } catch (err) {
      // without the net the text simply ends here; "Next" and the button below it say so when tapped
      console.warn("[reader] the next chapter did not come", err);
    }
    fetching.delete(id);
    if (gone) return;
    if (seen.has(id)) return came();
    missed.set(id, Date.now());
    lost(id);
  };
  return {
    one,
    some: async (wanted) => {
      if (!savesData()) await holdBook(book);
      for (const p of wanted) void one(p.id);
    },
    again: () => missed.clear(),
    stop: () => {
      gone = true;
    },
  };
}
