import { useCallback, useEffect, useMemo, useState, type RefObject } from "react";
import {
  blockTexts,
  findAgain,
  firstWords,
  newId,
  readNotes,
  writeNotes,
  type Bookmark,
  type Note,
} from "../../../lib/reader/notes";
import type { BookKey, ReaderPage } from "../../../lib/reader/pages";
import type { ToolsCopy } from "../../../lib/reader/toolsCopy";
import { useBrowserLayoutEffect } from "../arrival";
import { edgeOf } from "../pages/usePages";
import { blockElement, paragraphAt } from "./paragraph";
import type { Notice } from "./useNotice";
import { useNotes } from "./useNotes";

/** Where the eye rests: about a third of the window from above. */
const EYE = 0.3;
const paged = (root: HTMLElement) => root.dataset.paged !== undefined;
/** On a short page the eye rests higher. */
const eyeOf = (root: HTMLElement) =>
  Math.min(window.innerHeight * EYE, edgeOf(root) - (paged(root) ? 12 : 0));
/** A bookmarked paragraph counts as "on the screen" between these shares of the window. */
const ZONE = [0.05, 0.65] as const;

const RESTS_MS = 150;

/** Bookmarks of the reader: one tap keeps the paragraph on the screen, the next one takes it away. */
export function useBookmarks({
  root,
  book,
  open,
  w,
  say,
  onList,
}: {
  root: RefObject<HTMLElement | null>;
  book: BookKey;
  /** The chapters on the page. */
  open: ReaderPage[];
  w: ToolsCopy;
  say: (n: Notice) => void;
  /** Shows the list of all of them. */
  onList: () => void;
}) {
  const notes = useNotes(book);
  /** The bookmarks of the chapters on the page, at the paragraph their words stand in today. */
  const placed = useMemo(
    () =>
      open.flatMap((page) => {
        const mine = notes.filter(
          (n): n is Bookmark => n.kind === "bookmark" && n.chapter === page.id,
        );
        if (!mine.length) return [];
        const texts = blockTexts(page);
        return mine.map((note) => ({ note, chapter: page.id, block: findAgain(texts, note) }));
      }),
    [notes, open],
  );
  /** The bookmark that is on the screen now. */
  const [here, setHere] = useState<string | null>(null);

  const find = useCallback((): string | null => {
    const el = root.current;
    if (!el) return null;
    const from = ZONE[0] * window.innerHeight;
    const to = paged(el) ? edgeOf(el) - 8 : ZONE[1] * window.innerHeight;
    const seen = placed.find((p) => {
      const r = blockElement(el, p)?.getBoundingClientRect();
      return !!r && r.bottom > from && r.top < to;
    });
    return seen?.note.id ?? null;
  }, [root, placed]);

  // a mark at the edge of the paragraph; React does not know this attribute and leaves it alone
  useBrowserLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const marked = placed.flatMap((p) => blockElement(el, p) ?? []);
    for (const b of marked) b.dataset.kept = "";
    return () => marked.forEach((b) => delete b.dataset.kept);
  }, [root, placed]);

  useEffect(() => {
    let timer = 0;
    const read = () => {
      timer = 0;
      setHere(find());
    };
    const later = () => {
      timer ||= window.setTimeout(read, RESTS_MS);
    };
    later();
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", later);
      window.removeEventListener("resize", later);
    };
  }, [find]);

  const toggle = () => {
    const id = find();
    const gone = id && notes.find((n) => n.id === id);
    if (gone) {
      writeNotes(
        book,
        notes.filter((n) => n.id !== id),
      );
      setHere(null);
      say({
        text: w.unkept,
        action: { label: w.undo, run: () => void writeNotes(book, [...readNotes(book), gone]) },
      });
      return;
    }
    const at = root.current && paragraphAt(root.current, eyeOf(root.current));
    const page = at && open.find((p) => p.id === at.chapter);
    if (!page) return;
    const words = firstWords(blockTexts(page)[at.block - 1] ?? "");
    const note: Bookmark = {
      kind: "bookmark",
      id: newId(),
      at: new Date().toISOString(),
      ...at,
      words,
    };
    const saved = writeNotes(book, [...notes, note]);
    setHere(note.id);
    say({
      text: saved ? w.kept : w.notSaved,
      action: { label: w.showList, run: onList },
    });
  };
  return { notes, here: here !== null, toggle };
}
