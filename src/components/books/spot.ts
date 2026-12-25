import type { ParsedLocation } from "@tanstack/react-router";

/** Where the reader stood when an entry of the browser's history was left (a reload, "back"). Pixels are
 *  of no use here: chapters may have stood above the text then that are not there now (useFlow.ts). It is
 *  a paragraph and the share of it above the line being read, for this tab only. */
export interface Spot {
  chapter: string;
  /** Place among the paragraphs; 0 = the opener of the chapter. */
  block: number;
  share: number;
}

const KEY = "kj-reader-spots";
/** The line of the window the reading is measured at, as in useReading.ts. */
const LINE = 96;
/** Entries kept; nobody goes back further than that. */
const MAX = 30;

type Spots = [entry: string, spot: Spot][];

function load(): Spots {
  try {
    const kept: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(kept) ? (kept as Spots) : [];
  } catch {
    return []; // blocked or damaged: a reload opens the chapter at its start
  }
}

const entryOf = (at: Pick<ParsedLocation, "state">): string | undefined => at.state.__TSR_key;

const elementOf = (chapter: Element, block: number): Element | undefined =>
  block > 0 ? chapter.querySelector(".rd-body")?.children[block - 1] : chapter;

export function keepSpot(at: Pick<ParsedLocation, "state">, root: HTMLElement): void {
  const entry = entryOf(at);
  const chapter = root.querySelector<HTMLElement>("[data-here]");
  const blocks = chapter?.querySelector(".rd-body")?.children;
  if (!entry || !chapter || !blocks) return;
  let block = 0;
  while (block < blocks.length && blocks[block].getBoundingClientRect().top <= LINE) block++;
  const r = elementOf(chapter, block)!.getBoundingClientRect();
  const spot: Spot = {
    chapter: chapter.dataset.chapter ?? "",
    block,
    share: (LINE - r.top) / Math.max(1, r.height),
  };
  const rest = load().filter(([key]) => key !== entry);
  try {
    sessionStorage.setItem(KEY, JSON.stringify([...rest, [entry, spot]].slice(-MAX)));
  } catch {
    // no room or a private window: a reload opens the chapter at its start
  }
}

/** How to go back to the spot of this entry; null when there is none in the chapter on the page. */
export function wayToSpot(
  at: Pick<ParsedLocation, "state">,
  root: HTMLElement,
): (() => void) | null {
  const entry = entryOf(at);
  const spot = entry && load().find(([key]) => key === entry)?.[1];
  const chapter = root.querySelector<HTMLElement>("[data-here]");
  if (!spot || !chapter || chapter.dataset.chapter !== spot.chapter) return null;
  const el = elementOf(chapter, spot.block);
  if (!el) return null;
  return () => {
    const r = el.getBoundingClientRect();
    window.scrollBy({ top: r.top + spot.share * r.height - LINE, behavior: "instant" });
  };
}
