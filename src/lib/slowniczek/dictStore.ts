import type { Texts } from "../../content/slowniczek/texts";
import type { ShownEntry } from "./entryEn";

/** One language of the dictionary, ready to show: its texts and its entries. */
export type Dict = {
  t: Texts;
  entries: readonly ShownEntry[];
  get: (slug: string) => ShownEntry | undefined;
};

export function makeDict(t: Texts, entries: readonly ShownEntry[]): Dict {
  const bySlug = new Map(entries.map((e) => [e.slug, e]));
  return { t, entries, get: (slug) => bySlug.get(slug) };
}

export type EnState = { en: Dict | null; failed: boolean };

/**
 * Holds the English version, which arrives later than the page (its entries are a separate file).
 * `load` starts the download once; after a failure it can be called again. The page shows Polish
 * until `en` is there, so texts and entries never mix languages. No DOM: the loader comes in.
 */
export function createEnStore(loadEn: () => Promise<Dict>) {
  let state: EnState = { en: null, failed: false };
  let pending = false;
  const listeners = new Set<() => void>();
  const set = (next: EnState) => {
    state = next;
    listeners.forEach((l) => l());
  };
  return {
    state: () => state,
    subscribe(l: () => void) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    load() {
      if (state.en || pending) return;
      pending = true;
      loadEn()
        .then(
          (en) => set({ en, failed: false }),
          (err: unknown) => {
            console.warn("[slowniczek] English version not loaded", err);
            set({ en: null, failed: true });
          },
        )
        .finally(() => {
          pending = false;
        });
    },
  };
}

/** The dictionary a reader sees: English once it has arrived and was asked for, Polish otherwise. */
export function pickDict(lang: "pl" | "en", state: EnState, pl: Dict): Dict {
  return lang === "en" && state.en ? state.en : pl;
}
