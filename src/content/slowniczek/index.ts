import { parseEntries, type Entry } from "../../lib/slowniczek/entry";
import { sortPl } from "../../lib/slowniczek/logic";

/**
 * All /slowniczek entries, read at build time from hasla/*.json (one file per word). To add a
 * word: copy a file, change it, run `npm test` (the schema test names any bad field).
 */
const files = import.meta.glob("./hasla/*.json", { eager: true, import: "default" });

const parsed = parseEntries(files);
for (const p of parsed.problems) {
  console.error("[slowniczek] entry skipped", p);
}

export const ENTRIES: readonly Entry[] = sortPl(parsed.entries);
export const PARSE_PROBLEMS = parsed.problems;

const BY_SLUG = new Map(ENTRIES.map((e) => [e.slug, e]));

export function getEntry(slug: string): Entry | undefined {
  return BY_SLUG.get(slug);
}
