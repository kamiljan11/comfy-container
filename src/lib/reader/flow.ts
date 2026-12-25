import type { ReaderCopy } from "./copy";
import { bookShare, type PageInfo } from "./pages";
import { placeHash, type Place } from "./storage";

/** Reading a book as one whole (ADR 0022): which chapters stand on the page together, which of them is
 *  being read, and where "continue" leads. Pure; the page itself is src/components/books/useFlow.ts. */

/** The chapters on the page, as places in the list of pages: `from` to `to`, both included. */
export interface Span {
  from: number;
  to: number;
}

/** A chapter becomes the one being read when its top has passed this share of the window from below... */
const ENTERS = 0.4;
/** ...and stops being it only when its top is under this one, so the address does not flicker. */
const LEAVES = 0.6;

/** Which of the chapters on the page is being read; `tops` are their upper edges in the window. */
export function chapterAt(tops: number[], height: number, current: number): number {
  let i = Math.min(Math.max(current, 0), tops.length - 1);
  while (i + 1 < tops.length && tops[i + 1] <= height * ENTERS) i++;
  while (i > 0 && tops[i] > height * LEAVES) i--;
  return i;
}

/** The same page by page: the chapter whose page begins at the top (`line`) of the window. */
export function chapterFrom(tops: number[], line: number): number {
  let i = 0;
  while (i + 1 < tops.length && tops[i + 1] <= line) i++;
  return i;
}

/** Page by page one goes both ways at once: the chapters on both sides are wanted. */
export const pagedSpan = (at: number, last: number): Span => ({
  from: Math.max(0, at - 1),
  to: Math.min(last, at + 1),
});

/** Chapters that may stay, once the text rests: one before the one being read (never above the page the
 *  reader opened, `origin`), and at most two after it. */
export function restingSpan(span: Span, at: number, origin: number): Span {
  return { from: Math.min(at, Math.max(origin, at - 1)), to: Math.min(span.to, at + 2) };
}

/** Words that may still be missing when a page counts as read: the last line may touch the bar. */
const LAST_WORDS = 20;

export function readToEnd(pages: PageInfo[], place: Pick<Place, "id" | "share">): boolean {
  const total = pages.reduce((sum, p) => sum + p.words, 0);
  // a share beyond the chapter comes from another version of the text: the paragraph counts then
  return Math.abs(bookShare(pages, place.id, 1) - place.share) * total <= LAST_WORDS;
}

export interface Resume {
  page: PageInfo;
  /** The paragraph; without it the page opens at its start. */
  hash?: string;
  /** The whole book is read: this is its beginning. */
  again?: true;
}

/** Where "continue" leads: to the paragraph, or, when the page was read to its end, to the next one. */
export function resumeAt(pages: PageInfo[], place: Place | null): Resume | null {
  const at = place ? pages.findIndex((p) => p.id === place.id) : -1;
  // a chapter renamed since then is no place to go back to
  if (!place || at < 0) return null;
  if (!readToEnd(pages, place)) {
    const hash = placeHash(place);
    return { page: pages[at], ...(hash ? { hash } : {}) };
  }
  return pages[at + 1] ? { page: pages[at + 1] } : { page: pages[0], again: true };
}

/** Chapters with a number, as the book counts them. */
export const chapterCount = (pages: Pick<PageInfo, "number">[]): number =>
  pages.filter((p) => p.number !== null).length;

/** "chapter 3 of 18", or the name of a page without a number. */
export function placeName(page: PageInfo, count: number, t: ReaderCopy): string {
  if (page.number !== null) return t.chapterOf(page.number, count);
  if (page.kind === "chapter") return page.title;
  return page.kind === "front" ? t.toFront : t.toBack;
}

/** The same at the beginning of a line. */
export const sentenceCase = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** The label of "continue": it says where it leads. */
export const resumeLabel = (to: Resume, count: number, t: ReaderCopy): string =>
  to.again ? t.again : t.goOnTo(placeName(to.page, count, t));

/** The same for the narrow bar: "chapter 3", without the count. */
export const nameInBar = (page: PageInfo, t: ReaderCopy): string =>
  page.number !== null ? t.chapter(page.number).toLowerCase() : placeName(page, 0, t);
