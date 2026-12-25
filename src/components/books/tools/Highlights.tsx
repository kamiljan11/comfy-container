import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { Lang } from "../../../i18n";
import {
  COLOURS,
  findQuote,
  firstWords,
  MAX_NOTE,
  MAX_QUOTE,
  newId,
  readNotes,
  writeNotes,
  type Colour,
  type Highlight as Marked,
} from "../../../lib/reader/notes";
import type { BookKey, ReaderPage } from "../../../lib/reader/pages";
import type { ToolsCopy } from "../../../lib/reader/toolsCopy";
import type { Notice } from "./useNotice";
import { mapText, paint, rangeOf } from "./textRanges";
import { useNotes } from "./useNotes";

const COPY: Record<
  Lang,
  {
    name: string;
    colours: Record<Colour, string>;
    note: string;
    noteLabel: string;
    save: string;
    copy: string;
    copied: string;
    copyFailed: string;
    remove: string;
    close: string;
  }
> = {
  pl: {
    name: "Zaznaczony tekst",
    colours: {
      gold: "Zaznacz na złoto",
      teal: "Zaznacz na turkusowo",
      rose: "Zaznacz na różowo",
    },
    note: "Notatka",
    noteLabel: "Twoja notatka do tych słów",
    save: "Zapisz",
    copy: "Kopiuj",
    copied: "Skopiowane.",
    copyFailed: "Przeglądarka nie pozwoliła skopiować tekstu.",
    remove: "Usuń",
    close: "Zamknij",
  },
  en: {
    name: "Marked words",
    colours: { gold: "Mark in gold", teal: "Mark in teal", rose: "Mark in rose" },
    note: "Note",
    noteLabel: "Your note to these words",
    save: "Save",
    copy: "Copy",
    copied: "Copied.",
    copyFailed: "The browser did not allow the text to be copied.",
    remove: "Remove",
    close: "Close",
  },
};

/** Words picked just now, or an entry that was tapped. */
interface Picked {
  chapter: string;
  block: number;
  words: string;
  quote: string;
  start: number;
  /** Set when the words are marked already. */
  id?: string;
}

const PAINT = (c: Colour) => `rd-${c}`;
/** The menu must live a moment longer than the selection: a touch on it takes the selection away first. */
const LATER_MS = 250;

const bodyOf = (chapter: Element) => chapter.querySelector<HTMLElement>(".rd-body");

/** What is selected in the text of one chapter; a selection that runs into the next one ends at its end. */
function readSelection(root: HTMLElement): Picked | null {
  const selection = window.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) return null;
  const range = selection.getRangeAt(0);
  const from = range.startContainer;
  const block = (from instanceof Element ? from : from.parentElement)?.closest(".rd-b");
  const chapter = block?.closest<HTMLElement>(".rd-chapter");
  const body = chapter && bodyOf(chapter);
  if (!block || !body || !root.contains(body) || !chapter.dataset.chapter) return null;
  const inside = range.cloneRange();
  if (!body.contains(range.endContainer)) inside.setEnd(body, body.childNodes.length);
  const before = document.createRange();
  before.setStart(body, 0);
  before.setEnd(inside.startContainer, inside.startOffset);
  const raw = inside.toString();
  const quote = raw.trim().slice(0, MAX_QUOTE);
  if (quote.length < 2) return null;
  return {
    chapter: chapter.dataset.chapter,
    block: [...body.children].indexOf(block) + 1,
    words: firstWords(block.textContent ?? ""),
    quote,
    start: before.toString().length + (raw.length - raw.trimStart().length),
  };
}

/** The place in the text under a finger. */
function placeAt(x: number, y: number): { node: Node; offset: number } | null {
  if ("caretPositionFromPoint" in document) {
    const p = document.caretPositionFromPoint(x, y);
    return p && { node: p.offsetNode, offset: p.offset };
  }
  const old = document as Document & {
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  const r = old.caretRangeFromPoint?.(x, y);
  return r ? { node: r.startContainer, offset: r.startOffset } : null;
}

/** Marked words in three colours, with a note. One menu stands above the bar while words are selected;
 *  `children` is room in it for another offer about the same words (the guru, ADR 0020). */
export default function Highlights({
  root,
  book,
  open,
  lang,
  w,
  say,
  children,
}: {
  root: RefObject<HTMLElement | null>;
  book: BookKey;
  open: ReaderPage[];
  lang: Lang;
  w: ToolsCopy;
  say: (n: Notice) => void;
  children?: ReactNode;
}) {
  const c = COPY[lang];
  const notes = useNotes(book);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [writing, setWriting] = useState(false);
  /** What is painted now, to know what a tap means. */
  const painted = useRef<{ id: string; range: Range }[]>([]);
  const area = useRef<HTMLTextAreaElement>(null);
  const busy = useRef(false);
  useEffect(() => {
    busy.current = writing;
    if (writing) area.current?.focus();
  }, [writing]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ranges: Record<Colour, Range[]> = { gold: [], teal: [], rose: [] };
    painted.current = [];
    for (const chapter of el.querySelectorAll<HTMLElement>(".rd-chapter")) {
      const mine = notes.filter(
        (n): n is Marked => n.kind === "highlight" && n.chapter === chapter.dataset.chapter,
      );
      const body = mine.length ? bodyOf(chapter) : null;
      if (!body) continue;
      const map = mapText(body);
      for (const n of mine) {
        const from = findQuote(map.text, n);
        // words that are no longer in the book stay in the list, with nothing to paint
        const range = from < 0 ? null : rangeOf(map, from, from + n.quote.length);
        if (!range) continue;
        ranges[n.colour].push(range);
        painted.current.push({ id: n.id, range });
      }
    }
    for (const colour of COLOURS) paint(PAINT(colour), ranges[colour]);
  }, [root, notes, open]);
  useEffect(() => () => COLOURS.forEach((colour) => paint(PAINT(colour), [])), []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let timer = 0;
    const read = () => {
      if (busy.current) return;
      const next = readSelection(el);
      // an entry that was tapped has no selection; it goes at the next tap
      setPicked((was) => next ?? (was?.id ? was : null));
    };
    const later = () => {
      clearTimeout(timer);
      timer = window.setTimeout(read, LATER_MS);
    };
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || e.target.closest("a, button, .rd-strip")) return;
      if (busy.current || window.getSelection()?.toString()) return;
      const at = placeAt(e.clientX, e.clientY);
      const hit =
        at &&
        [...painted.current].reverse().find((p) => p.range.isPointInRange(at.node, at.offset));
      const note = hit && readNotes(book).find((n) => n.id === hit.id);
      if (note?.kind !== "highlight") return setPicked(null);
      e.preventDefault(); // this tap turns no page and hides no bar
      setPicked(note);
    };
    later(); // the selection that made this part load
    document.addEventListener("selectionchange", later);
    el.addEventListener("click", onClick, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("selectionchange", later);
      el.removeEventListener("click", onClick, true);
    };
  }, [root, book]);

  const close = useCallback(() => {
    setWriting(false);
    setPicked(null);
  }, []);
  useEffect(() => {
    if (!picked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picked, close]);

  if (!picked) return null;
  const old = notes.find((n): n is Marked => n.kind === "highlight" && n.id === picked.id);

  const keep = (more: Partial<Marked>) => {
    // the same words marked again only change their colour
    const same =
      old ??
      notes.find(
        (n): n is Marked =>
          n.kind === "highlight" &&
          n.chapter === picked.chapter &&
          n.start === picked.start &&
          n.quote === picked.quote,
      );
    const { chapter, block, words, quote, start } = picked;
    const next: Marked = {
      kind: "highlight",
      id: newId(),
      at: new Date().toISOString(),
      colour: "gold",
      ...{ chapter, block, words, quote, start },
      ...same,
      ...more,
    };
    const saved = writeNotes(book, [...notes.filter((n) => n.id !== next.id), next]);
    if (!saved) say({ text: w.notSaved });
    window.getSelection()?.removeAllRanges();
    close();
  };
  const remove = (gone: Marked) => {
    writeNotes(
      book,
      notes.filter((n) => n.id !== gone.id),
    );
    say({
      text: w.unmarked,
      action: { label: w.undo, run: () => void writeNotes(book, [...readNotes(book), gone]) },
    });
    close();
  };
  const copy = () => {
    navigator.clipboard.writeText(picked.quote).then(
      () => say({ text: c.copied }),
      () => say({ text: c.copyFailed }),
    );
    close();
  };

  if (writing)
    return (
      <form
        className="rd-strip rd-strip-note"
        onSubmit={(e) => {
          e.preventDefault();
          keep({ note: area.current?.value.trim() || undefined });
        }}
      >
        <label htmlFor="rd-own-note">{c.noteLabel}</label>
        <textarea
          id="rd-own-note"
          ref={area}
          rows={3}
          maxLength={MAX_NOTE}
          defaultValue={old?.note}
        />
        <button type="submit" className="rd-strip-main">
          {c.save}
        </button>
        <button type="button" onClick={close}>
          {c.close}
        </button>
      </form>
    );
  return (
    <div className="rd-strip rd-strip-marked" role="group" aria-label={c.name}>
      {old?.note && <p className="rd-note-own">{old.note}</p>}
      {COLOURS.map((colour) => (
        <button
          key={colour}
          type="button"
          className="rd-swatch"
          data-colour={colour}
          aria-label={c.colours[colour]}
          aria-pressed={old?.colour === colour}
          onClick={() => keep({ colour })}
        />
      ))}
      <button type="button" onClick={() => setWriting(true)}>
        {c.note}
      </button>
      {old ? (
        <button type="button" onClick={() => remove(old)}>
          {c.remove}
        </button>
      ) : (
        <button type="button" onClick={copy}>
          {c.copy}
        </button>
      )}
      {children}
    </div>
  );
}
