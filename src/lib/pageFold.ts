/**
 * /claude on a phone: the article stands folded, a title and one line per section. The rules of the
 * folds live here (what counts as a phone, what the one line says, how a link opens its section), apart
 * from the components, so they run in the node test environment.
 */
import type { FigureKey, Item, Section } from "../components/claude/types";

/** A phone, also one held sideways: turning it must not unfold sixty screens. Same query as in site.css. */
export const FOLD_QUERY = "(max-width: 768px), (max-height: 500px) and (pointer: coarse)";

/** Figures that are wide drawings and have a second shape for a phone (components/claude/phoneFigures.tsx). */
export const COLUMN_FIGURES: ReadonlySet<FigureKey> = new Set<FigureKey>([
  "arch",
  "mind",
  "pipe",
  "review",
  "rounds",
  "loop",
  "vault",
  "calib",
]);

/** Shorter than this a first sentence ("Version 1.8.0.") says nothing yet, so the next one joins it. */
const GIST_MIN = 40;

/** The first sentence, or the first few when it is very short. A full stop inside "1.7.0" ends nothing. */
export function firstSentence(text: string): string {
  const ends = text.matchAll(/[.!?…]["”]?(?=\s+["“„(]?\p{Lu})/gu);
  for (const m of ends) {
    const end = m.index + m[0].length;
    if (end >= GIST_MIN) return text.slice(0, end);
  }
  return text;
}

const withoutColon = (label: string) => label.replace(/[:.]$/, "");

/** The line under a folded title: always the author's own words, taken from the section itself. */
export function gistOf(s: Section, caption?: string): string {
  const prose = s.lead ?? s.paragraphs?.[0];
  if (prose) return firstSentence(prose);
  if (s.faq) return s.faq.map((q) => q.label).join(" ");
  if (s.items && s.items.length > 1) return s.items.map((i) => withoutColon(i.label)).join(" · ");
  return caption ?? "";
}

/** Four points or more fold once again on a phone: their bold lines, each with its text one tap away. */
export const isLongList = (items: Item[]): boolean => items.length > 3;

export const asQuestions = (items: Item[]): Item[] =>
  items.map((i) => ({ label: withoutColon(i.label), body: i.body }));

/** Index of the last of `tops` (top edges, in reading order) that is above `line`; -1 before the first. */
export function lastAbove(tops: number[], line: number): number {
  let last = -1;
  tops.forEach((top, i) => {
    if (top <= line) last = i;
  });
  return last;
}

/**
 * Opens the folds around the element with this id and puts it at the top of the screen. An id without a
 * fold is left to the browser. `focus` moves the keyboard and the screen reader there as well.
 */
export function revealId(
  id: string,
  doc: Pick<Document, "getElementById">,
  { focus = false } = {},
): boolean {
  const el = id ? doc.getElementById(id) : null;
  const own = el?.closest("details");
  if (!el || !own) return false;
  for (let d: HTMLDetailsElement | null | undefined = own; d;) {
    d.open = true;
    d = d.parentElement?.closest("details");
  }
  const summary = el.closest("summary");
  // instant: the page is long, and a smooth ride through it would take seconds
  (summary ?? el).scrollIntoView({ behavior: "instant", block: "start" });
  if (focus) summary?.focus({ preventScroll: true });
  return true;
}

/** Height of the site's fixed header on a phone, with a little air (--header-h in site.css). */
export const HEADER = 72;

/** Closes a fold from inside it: its title comes back first, so the reader does not land further down. */
export function closeFold(fold: HTMLDetailsElement): void {
  const summary = fold.querySelector("summary");
  if (summary && summary.getBoundingClientRect().top < HEADER) {
    summary.scrollIntoView({ behavior: "instant", block: "start" });
  }
  fold.open = false;
  summary?.focus({ preventScroll: true });
}
