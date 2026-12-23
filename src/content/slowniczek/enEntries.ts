import { localizeAll } from "../../lib/slowniczek/entryEn";
import { sortPl } from "../../lib/slowniczek/logic";
import { ENTRIES } from "./index";

/**
 * The English version of all entries (hasla-en/*.json). A module of its own, loaded only when a
 * reader switches to English (components/slowniczek/useDict.ts), so Polish readers do not pay for it.
 */
const files = import.meta.glob("./hasla-en/*.json", { eager: true, import: "default" });

const localized = localizeAll(ENTRIES, files);
for (const p of localized.problems) {
  console.error("[slowniczek] English entry skipped", p);
}

export const EN_ENTRIES = sortPl(localized.entries);
export const EN_PROBLEMS = localized.problems;
