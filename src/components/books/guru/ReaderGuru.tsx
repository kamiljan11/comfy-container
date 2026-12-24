import { useEffect, useState, type RefObject } from "react";
import type { Lang } from "../../../i18n";
import { GURU_COPY } from "../../../lib/guru/copy";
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

/** The guru in the reader: a tool in the bar, and an offer when somebody marks words of the book. */
export function ReaderGuru({
  book,
  chapter,
  body,
  lang,
}: {
  book: BookKey;
  chapter: string;
  body: RefObject<HTMLElement | null>;
  lang: Lang;
}) {
  const on = useGuruIsOn();
  const [open, setOpen] = useState(false);
  const [marked, setMarked] = useState<Passage | null>(null);
  const [passage, setPassage] = useState<Passage | null>(null);

  useEffect(() => {
    if (!on) return;
    let timer = 0;
    const read = () => {
      const selection = window.getSelection();
      const text = selection?.toString().trim() ?? "";
      const from = selection?.rangeCount ? selection.getRangeAt(0).startContainer : null;
      const block = (from instanceof Element ? from : from?.parentElement)?.closest(".rd-b");
      if (text.length < 3 || !block || !body.current?.contains(block)) return setMarked(null);
      setMarked({
        book,
        id: chapter,
        block: Number(block.id.slice(1)),
        shown: shorten(text),
        words: text.slice(0, WORDS),
      });
    };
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
  }, [on, body, book, chapter]);

  if (!on) return null;
  const t = GURU_COPY[lang];
  const nearby = (): Passage | null => {
    const el = body.current;
    const at = el ? el.children[Math.max(0, currentBlock(el) - 1)] : null;
    return at
      ? { book, id: chapter, block: Number(at.id.slice(1)), shown: shorten(at.textContent ?? "") }
      : null;
  };

  return (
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
      </button>
      {marked && !open && (
        <button
          type="button"
          className="guru-marked"
          onClick={() => {
            setPassage(marked);
            setMarked(null);
            setOpen(true);
          }}
        >
          <GuruMark /> {t.askAboutThis}
        </button>
      )}
      <GuruWindow
        open={open}
        onClose={() => setOpen(false)}
        lang={lang}
        spot={{ book, id: chapter, block: 0 }}
        passage={passage}
        onPassage={setPassage}
        nearby={nearby}
      />
    </>
  );
}
