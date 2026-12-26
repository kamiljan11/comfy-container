import { useEffect, useState, type ReactNode, type RefObject } from "react";
import type { Lang } from "../../../i18n";
import { GURU_COPY } from "../../../lib/guru/copy";
import { setDraft } from "../../../lib/guru/draft";
import type { Passage } from "../../../lib/guru/talk";
import type { BookKey } from "../../../lib/reader/pages";
import { currentBlock } from "../useReading";
import { GuruMark } from "./GuruMark";
import { GuruStyles, GuruWindow } from "./GuruWindow";
import { useGuruIsOn } from "./useGuru";

const SHOWN = 110;
/** What the server compares with the book. */
const WORDS = 300;

const shorten = (s: string): string => {
  const text = s.replace(/\s+/g, " ").trim();
  return text.length <= SHOWN ? text : `${text.slice(0, text.lastIndexOf(" ", SHOWN))}…`;
};

/** What is selected in the book. Several chapters stand on the page while somebody reads on, and only the
 *  one being read has ids (Chapter.tsx), so the place is read from the text itself. */
function markedNow(book: BookKey, root: HTMLElement | null): Passage | null {
  const selection = window.getSelection();
  const text = selection?.toString().trim() ?? "";
  const from = selection?.rangeCount ? selection.getRangeAt(0).startContainer : null;
  const block = (from instanceof Element ? from : from?.parentElement)?.closest(".rd-b");
  const chapter = block?.closest<HTMLElement>(".rd-chapter")?.dataset.chapter;
  if (text.length < 3 || !block?.parentElement || !chapter || !root?.contains(block)) return null;
  return {
    book,
    id: chapter,
    block: [...block.parentElement.children].indexOf(block) + 1,
    shown: shorten(text),
    words: text.slice(0, WORDS),
  };
}

/** The guru in the reader: `tool` for the bar, with the window behind it, and `offer` while words of the
 *  book are selected. The offer stands in the menu of the marked words (Highlights.tsx); `alone` is the same
 *  one for a browser that has no such menu. */
export function useReaderGuru({
  book,
  chapter,
  root,
  body,
  lang,
}: {
  book: BookKey;
  chapter: string;
  root: RefObject<HTMLElement | null>;
  body: RefObject<HTMLElement | null>;
  lang: Lang;
}): { tool: ReactNode; offer: ReactNode; alone: ReactNode } {
  const on = useGuruIsOn();
  const [open, setOpen] = useState(false);
  const [marked, setMarked] = useState<Passage | null>(null);

  useEffect(() => {
    if (!on) return;
    let timer = 0;
    const read = () => setMarked(markedNow(book, root.current));
    // a touch on the offer takes the marking away first; the offer has to live a moment longer
    const later = () => {
      clearTimeout(timer);
      timer = window.setTimeout(read, 250);
    };
    document.addEventListener("selectionchange", later);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("selectionchange", later);
    };
  }, [on, root, book]);

  if (!on) return { tool: null, offer: null, alone: null };
  const t = GURU_COPY[lang];
  const nearby = (): Passage | null => {
    const el = body.current;
    const at = el ? el.children[Math.max(0, currentBlock(el) - 1)] : null;
    return at
      ? { book, id: chapter, block: Number(at.id.slice(1)), shown: shorten(at.textContent ?? "") }
      : null;
  };

  const askAboutIt = () => {
    setDraft({ passage: marked });
    setMarked(null);
    // the menu of the marked words goes with the selection; behind the window nothing waits
    window.getSelection()?.removeAllRanges();
    setOpen(true);
  };
  const offer = marked && !open && (
    <button type="button" className="guru-offer" onClick={askAboutIt}>
      <GuruMark /> {t.askAboutThis}
    </button>
  );
  const tool = (
    <>
      <GuruStyles />
      <button
        type="button"
        className="rd-tool rd-tool-guru"
        aria-haspopup="dialog"
        aria-label={t.ask}
        onClick={() => setOpen(true)}
      >
        <GuruMark />
        <span className="rd-word">Guru</span>
      </button>
      <GuruWindow
        open={open}
        onClose={() => setOpen(false)}
        lang={lang}
        spot={{ book, id: chapter, block: 0 }}
        nearby={nearby}
      />
    </>
  );
  return { tool, offer, alone: offer && <div className="rd-strip">{offer}</div> };
}
