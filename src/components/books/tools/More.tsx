import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { Lang } from "../../../i18n";
import type { ReaderCopy } from "../../../lib/reader/copy";
import type { BookInfo } from "../../../lib/reader/reader.functions";
import { pickVoice } from "../../../lib/reader/speech";
import type { Turn } from "../../../lib/reader/turn";
import type { ToolsCopy } from "../../../lib/reader/toolsCopy";
import { BookApp } from "../app/BookApp";
import { Files } from "../BookPage";

/** What does not fit into the bar, by name. Loaded when "More" is opened for the first time. */
export function MorePanel({
  book,
  t,
  w,
  lang,
  leftBook,
  notes,
  turn,
  onNotes,
  onAloud,
}: {
  book: BookInfo;
  t: ReaderCopy;
  w: ToolsCopy;
  lang: Lang;
  /** Time to the end of the book, in words. */
  leftBook: string;
  /** How many bookmarks and marked words there are. */
  notes: number;
  turn: Turn;
  onNotes: () => void;
  onAloud: () => void;
}) {
  const voice = useVoice();
  return (
    <div className="rd-sheet-scroll rd-more">
      <p className="rd-more-left">{w.leftBook(leftBook)}</p>
      <ul role="list">
        <li>
          <button type="button" onClick={onNotes}>
            {w.notes} {notes > 0 && <small>{notes}</small>}
          </button>
        </li>
        {voice && (
          <li>
            <button type="button" onClick={onAloud}>
              {w.aloud}
            </button>
          </li>
        )}
        <FullScreen w={w} />
        <li>
          <Link to="/ksiazki/$book" params={{ book: book.key }} activeOptions={{ exact: true }}>
            {t.contentsOf(book.edition)}
          </Link>
        </li>
      </ul>
      <BookApp lang={lang} look="more" />
      <h3>{t.files}</h3>
      <Files book={book.key} />
      <div className="rd-keys">
        <h3>{w.keys.title}</h3>
        <dl>
          {w.keys[turn].map(([key, does]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{does}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/** Whether the device has an English voice of its own. The list of voices comes late in some browsers. */
function useVoice(): boolean {
  const [voice, setVoice] = useState(false);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const read = () => setVoice(pickVoice(synth.getVoices()) !== null);
    read();
    synth.addEventListener("voiceschanged", read);
    return () => synth.removeEventListener("voiceschanged", read);
  }, []);
  return voice;
}

/** Only where the browser can do it (not on an iPhone). */
function FullScreen({ w }: { w: ToolsCopy }) {
  const [on, setOn] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const read = () => setOn(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", read);
    return () => document.removeEventListener("fullscreenchange", read);
  }, []);
  if (!document.fullscreenEnabled) return null;
  const change = () => {
    const done = on ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    done.catch((err: unknown) => console.warn("[reader] no full screen", err));
  };
  return (
    <li>
      <button type="button" onClick={change}>
        {on ? w.fullEnd : w.full}
      </button>
    </li>
  );
}
