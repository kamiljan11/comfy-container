import { CATEGORY_IDS, type CategoryId, type Entry, type Level } from "./entry";

/**
 * Pure logic of /slowniczek: search, Polish A-Z, word of the day, random pick. No DOM, no clock:
 * the date and the random number come in as arguments, so every rule is unit-tested.
 */

const COLLATOR = new Intl.Collator("pl", { sensitivity: "base" });

/** Lower case without Polish marks: "Dług" -> "dlug", "źródło" -> "zrodlo". */
export function fold(s: string): string {
  return s.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/\p{M}/gu, "").trim();
}

/** Polish alphabetical order (ł after l, ś after s), by the headword. */
export function sortPl(entries: readonly Entry[]): Entry[] {
  return [...entries].sort((a, b) => COLLATOR.compare(a.haslo, b.haslo));
}

/** First letter of the headword, upper case, Polish letters kept ("Ł" is its own group). */
export function letterOf(e: Entry): string {
  return e.haslo.charAt(0).toLocaleUpperCase("pl");
}

/** Entries grouped under their first letter, groups and entries in Polish order. */
export function groupAZ(entries: readonly Entry[]): { letter: string; entries: Entry[] }[] {
  const groups = new Map<string, Entry[]>();
  for (const e of sortPl(entries)) {
    const l = letterOf(e);
    groups.set(l, [...(groups.get(l) ?? []), e]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => COLLATOR.compare(a, b))
    .map(([letter, list]) => ({ letter, entries: list }));
}

export type Filter = { q: string; category: CategoryId | "all"; level: Level | "all" };

/**
 * What the index lists (Kamil 2026-12-21: 300 words on one scroll is too long). Nothing is listed,
 * only the category tiles, until a query is typed or a category is opened; a typed query searches
 * every category, so a word is found wherever it sits. Returns null for "show the tiles".
 */
export function listFilter(f: Filter): Filter | null {
  if (f.q.trim() !== "") return { ...f, category: "all" };
  if (f.category !== "all") return f;
  return null;
}

/** How many entries each category holds at the chosen level: the numbers on the category tiles. */
export function countByCategory(
  entries: readonly Entry[],
  level: Level | "all",
): Record<CategoryId, number> {
  const counts = Object.fromEntries(CATEGORY_IDS.map((c) => [c, 0])) as Record<CategoryId, number>;
  for (const e of entries) if (level === "all" || e.poziom === level) counts[e.kategoria] += 1;
  return counts;
}

/**
 * Filters by category and level, then by the query. Ranking: headword or another name (`inaczej`)
 * starts with the query, then one of them or the English name contains it, then the definitions do.
 * Marks are ignored both ways.
 */
export function searchEntries(entries: readonly Entry[], f: Filter): Entry[] {
  const pool = sortPl(entries).filter(
    (e) =>
      (f.category === "all" || e.kategoria === f.category) &&
      (f.level === "all" || e.poziom === f.level),
  );
  const q = fold(f.q);
  if (!q) return pool;
  const rank = (e: Entry): number => {
    const names = [e.haslo, ...(e.inaczej ?? [])].map(fold);
    if (names.some((n) => n.startsWith(q))) return 0;
    if (names.some((n) => n.includes(q)) || fold(e.en ?? "").includes(q)) return 1;
    if (fold(`${e.krotko} ${e.dluzej}`).includes(q)) return 2;
    return -1;
  };
  return pool
    .map((e) => ({ e, r: rank(e) }))
    .filter((x) => x.r >= 0)
    .sort((a, b) => a.r - b.r)
    .map((x) => x.e);
}

/** "YYYY-MM-DD" of `now` in Poland, the same on the server and in any visitor's browser. */
export function dayKey(now: Date, timeZone = "Europe/Warsaw"): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * The word of the day: the same for everybody on a given day, offline too. Days walk the list
 * with a prime step, so neighbours in the alphabet do not follow each other.
 */
export function wordOfDay(entries: readonly Entry[], key: string): Entry | undefined {
  const list = [...entries].sort((a, b) => a.slug.localeCompare(b.slug));
  if (list.length === 0) return undefined;
  const [y, m, d] = key.split("-").map(Number);
  const day = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
  const step = list.length % 7 === 0 ? 1 : 7;
  return list[(((day * step) % list.length) + list.length) % list.length];
}

/** A random entry other than `currentSlug` (when there is another). `rnd` in [0, 1). */
export function pickRandom(
  entries: readonly Entry[],
  currentSlug: string | undefined,
  rnd: number,
): Entry | undefined {
  const others = entries.filter((e) => e.slug !== currentSlug);
  const pool = others.length > 0 ? others : entries;
  if (pool.length === 0) return undefined;
  return pool[Math.min(pool.length - 1, Math.floor(rnd * pool.length))];
}

/** A piece of entry text: plain, or a mention of another entry that becomes a link. */
export type Piece = string | { slug: string; text: string };

/** A run of letters/digits, or a run of anything else; the text is the two, alternating. */
type Tok = { s: string; word: boolean; at: number };
const TOKEN = /[\p{L}\p{N}]+|[^\p{L}\p{N}]+/gu;

function tokens(text: string): Tok[] {
  return [...text.matchAll(TOKEN)].map((m) => ({
    s: m[0],
    word: /^[\p{L}\p{N}]/u.test(m[0]),
    at: m.index ?? 0,
  }));
}

/** One word of a term. Lowercase Polish words of 5+ letters also take a case ending of up to 3
 *  letters ("kolejka" -> "kolejki", "kolejkę"); lowercase English ones of 4+ letters take a plural
 *  ("token" -> "tokens", "batch" -> "batches"); short words, abbreviations and names match as written. */
type TermWord = { stem: string; maxExtra: number; endings?: readonly string[] };
export type MentionRule = "pl" | "en";
const EN_PLURAL = ["s", "es"] as const;
type TermTok = { word: true; w: TermWord } | { word: false; sep: string };

function termWord(word: string, rule: MentionRule): TermWord {
  const stem = word.toLowerCase();
  if (rule === "en")
    return /^\p{Ll}{4,}$/u.test(word)
      ? { stem, maxExtra: 2, endings: EN_PLURAL }
      : { stem, maxExtra: 0 };
  return /^\p{Ll}{5,}$/u.test(word)
    ? { stem: stem.slice(0, -1), maxExtra: 3 }
    : { stem, maxExtra: 0 };
}

function termTokens(term: string, rule: MentionRule): TermTok[] {
  return tokens(term.trim()).map((t) =>
    t.word ? { word: true as const, w: termWord(t.s, rule) } : { word: false as const, sep: t.s },
  );
}

const isSpace = (s: string) => /^\s+$/u.test(s);

function wordMatches(text: string, w: TermWord): boolean {
  const t = text.toLowerCase();
  if (!t.startsWith(w.stem)) return false;
  const rest = t.slice(w.stem.length);
  if (rest === "") return true;
  if (w.endings) return w.endings.includes(rest);
  return rest.length <= w.maxExtra && /^\p{L}+$/u.test(rest);
}

/** Where `term` first occurs in `toks` as whole words: [start, end) in the text, or null. Pure. */
function findTerm(toks: readonly Tok[], term: readonly TermTok[]): [number, number] | null {
  if (!term.length || !term[0].word) return null;
  for (let i = 0; i < toks.length; i++) {
    let k = 0;
    let j = i;
    for (; k < term.length && j < toks.length; k++, j++) {
      const tt = term[k];
      const tk = toks[j];
      if (tt.word) {
        if (!tk.word || !wordMatches(tk.s, tt.w)) break;
      } else if (tk.word || !(tk.s === tt.sep || (isSpace(tk.s) && isSpace(tt.sep)))) {
        break;
      }
    }
    if (k === term.length) {
      const last = toks[j - 1];
      return [toks[i].at, last.at + last.s.length];
    }
  }
  return null;
}

/**
 * Entries whose headword is also an everyday word with another meaning: never auto-linked.
 * "funkcja" is a piece of code, but "funkcje aplikacji" in entry text means features.
 */
const NO_AUTO_LINK = new Set(["funkcja"]);

type LinkIndex = { slug: string; term: TermTok[] }[];
const linkIndex = new WeakMap<readonly Entry[], Partial<Record<MentionRule, LinkIndex>>>();

function indexFor(entries: readonly Entry[], rule: MentionRule) {
  const byRule = linkIndex.get(entries) ?? {};
  let idx = byRule[rule];
  if (!idx) {
    const terms = entries
      .filter((e) => !NO_AUTO_LINK.has(e.slug))
      .flatMap((e) =>
        // of the other names only multi-word ones link: a short one ("bot", "testy") is too often
        // an ordinary word in the sentence
        [e.haslo, e.en, ...(e.inaczej ?? []).filter((a) => a.includes(" "))]
          .filter((t): t is string => !!t && t.trim().length >= 3)
          .map((t) => ({ slug: e.slug, t })),
      );
    terms.sort((a, b) => b.t.length - a.t.length); // "model AI" before "AI"
    idx = terms.map(({ slug, t }) => ({ slug, term: termTokens(t, rule) }));
    linkIndex.set(entries, { ...byRule, [rule]: idx });
  }
  return idx;
}

/**
 * Splits `text` so that the first mention of every other entry becomes a link. The entry itself
 * (`selfSlug`) and overlapping mentions are skipped; longer terms win. `rule` is the language of
 * `entries`. Pure.
 */
export function linkMentions(
  text: string,
  entries: readonly Entry[],
  selfSlug: string,
  rule: MentionRule = "pl",
): Piece[] {
  const hits: { start: number; end: number; slug: string }[] = [];
  const seen = new Set<string>([selfSlug]);
  const toks = tokens(text);
  for (const { slug, term } of indexFor(entries, rule)) {
    if (seen.has(slug)) continue;
    const m = findTerm(toks, term);
    if (!m) continue;
    const [start, end] = m;
    if (hits.some((h) => start < h.end && end > h.start)) continue;
    hits.push({ start, end, slug });
    seen.add(slug);
  }
  hits.sort((a, b) => a.start - b.start);
  const out: Piece[] = [];
  let at = 0;
  for (const h of hits) {
    if (h.start > at) out.push(text.slice(at, h.start));
    out.push({ slug: h.slug, text: text.slice(h.start, h.end) });
    at = h.end;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}
