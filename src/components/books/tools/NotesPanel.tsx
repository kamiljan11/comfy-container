import { Link } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import type { Lang } from "../../../i18n";
import {
  asText,
  BOOK_KEYS,
  fromFile,
  furtherPlace,
  MAX_FILE,
  mergeNotes,
  toFile,
} from "../../../lib/reader/backup";
import { pageName, type ReaderCopy } from "../../../lib/reader/copy";
import { heldPage } from "../../../lib/reader/held";
import {
  blockTexts,
  editNotes,
  findAgain,
  inOrder,
  MAX_NOTE,
  readNotes,
  type Highlight,
  type Note,
} from "../../../lib/reader/notes";
import type { ReaderPage } from "../../../lib/reader/pages";
import type { BookInfo } from "../../../lib/reader/reader.functions";
import {
  forgetLoadedPlace,
  loadedPlace,
  loadPlace,
  loadPrefs,
  placeHash,
  saveLoadedPlace,
  savePlace,
  type Prefs,
} from "../../../lib/reader/storage";
import type { ToolsCopy } from "../../../lib/reader/toolsCopy";
import { NoticeLine } from "./Notice";
import type { Notice } from "./useNotice";
import { Sign } from "./Tool";
import { useNotes } from "./useNotes";

const COPY = {
  pl: {
    empty:
      "Nie masz jeszcze żadnej zakładki. Dotknij znaku zakładki na dolnym pasku, a zapamiętam akapit, który masz na ekranie.",
    remove: "Usuń",
    edit: "Notatka",
    note: "Twoja notatka",
    save: "Zapisz",
    copy: "Kopiuj wszystko jako tekst",
    copied: "Skopiowane. Możesz wkleić to do wiadomości albo dokumentu.",
    copyFailed: "Przeglądarka nie pozwoliła skopiować tekstu.",
    other: "Na innym urządzeniu",
    otherLead:
      "Zakładki, notatki i miejsce czytania są tylko w tej przeglądarce. Żeby mieć je gdzie indziej, zapisz plik tutaj i wczytaj go tam. Plik obejmuje obie książki. Wczytanie niczego nie usuwa, ale wróci też to, co usunięto po zapisaniu pliku.",
    toFile: "Zapisz do pliku",
    fromFile: "Wczytaj z pliku",
    loaded: (n: number) =>
      n ? `Wczytane. Nowych pozycji: ${n}.` : "Wczytane. Wszystko z tego pliku już tu było.",
    notKept:
      "Przeglądarka nie pozwala nic zapisać, więc to, co wczytane, zniknie po zamknięciu strony.",
    goTo: "Przejdź do wczytanego miejsca",
    notOurs: "To nie jest plik z tej strony. Wybierz plik, który powstał po „Zapisz do pliku”.",
    file: "ksiazki-kamiljan",
    words: { bookmark: "Zakładka", note: "Notatka" },
    changed: "Tekst w tym miejscu się zmienił",
  },
  en: {
    empty:
      "There is no bookmark yet. Tap the bookmark sign in the bar below, and the paragraph on your screen is kept.",
    remove: "Remove",
    edit: "Note",
    note: "Your note",
    save: "Save",
    copy: "Copy all as text",
    copied: "Copied. You can paste it into a message or a document.",
    copyFailed: "The browser did not allow the text to be copied.",
    other: "On another device",
    otherLead:
      "Bookmarks, notes and the place where you stopped are only in this browser. To have them elsewhere, save a file here and load it there. The file holds both books. Loading removes nothing, but what was deleted after the file was saved comes back too.",
    toFile: "Save to a file",
    fromFile: "Load from a file",
    loaded: (n: number) =>
      n ? `Loaded. New entries: ${n}.` : "Loaded. Everything in this file was here already.",
    notKept:
      "The browser does not allow anything to be saved, so what was loaded is gone when the page closes.",
    goTo: "Go to the loaded place",
    notOurs: "This is not a file from this site. Choose one made by “Save to a file”.",
    file: "books-kamiljan",
    words: { bookmark: "Bookmark", note: "Note" },
    changed: "The text here has changed",
  },
} satisfies Record<Lang, unknown>;

/** Bookmarks and marked words of one book, in its order, with everything one can do with them. */
export function NotesPanel({
  book,
  open,
  t,
  w,
  lang,
  onPick,
  onPrefs,
}: {
  book: BookInfo;
  /** Chapters that are on the page: their text is here even when the book itself did not come. */
  open: ReaderPage[];
  t: ReaderCopy;
  w: ToolsCopy;
  lang: Lang;
  onPick: () => void;
  onPrefs: (next: Prefs) => void;
}) {
  const c = COPY[lang];
  const notes = useNotes(book.key);
  /** What the last tap did. In the panel: the line above the bar would lie behind it. */
  const [said, setSaid] = useState<Notice | null>(null);
  const setMessage = (text: string) => setSaid({ text });
  const [loaded, setLoaded] = useState(() => loadedPlace(book.key));
  const file = useRef<HTMLInputElement>(null);
  const ids = book.pages.map((p) => p.id);
  const nameOf = (id: string): string => {
    const page = book.pages.find((p) => p.id === id);
    if (!page) return id;
    return page.number !== null ? `${t.chapter(page.number)}. ${page.title}` : pageName(page, t);
  };
  const groups: { chapter: string; notes: Note[] }[] = [];
  for (const n of inOrder(notes, ids)) {
    const last = groups.at(-1);
    if (last?.chapter === n.chapter) last.notes.push(n);
    else groups.push({ chapter: n.chapter, notes: [n] });
  }

  const remove = (gone: Note) => {
    editNotes(book.key, { drop: [gone.id] });
    setSaid({
      text: gone.kind === "bookmark" ? w.unkept : w.unmarked,
      action: {
        label: w.undo,
        run: () => void editNotes(book.key, { put: [gone] }),
      },
    });
  };
  const change = (next: Highlight): boolean => {
    const saved = editNotes(book.key, { put: [next] });
    setSaid(saved ? null : { text: w.notSaved.note });
    return saved;
  };
  const copy = () => {
    const text = asText(`${book.title}, ${book.edition}`, notes, book.pages, nameOf, c.words);
    navigator.clipboard.writeText(text).then(
      () => setMessage(c.copied),
      () => setMessage(c.copyFailed),
    );
  };
  const save = () => {
    const now = new Date();
    const one = (key: (typeof BOOK_KEYS)[number]) => ({
      place: loadPlace(key),
      notes: readNotes(key),
    });
    const data = toFile(
      { look: loadPrefs(), books: { short: one("short"), full: one("full") } },
      now,
    );
    const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${c.file}-${now.toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };
  const load = async (chosen: File | undefined) => {
    if (!chosen) return;
    const data = chosen.size > MAX_FILE ? null : fromFile(await chosen.text());
    if (!data) return setMessage(c.notOurs);
    let added = 0;
    let kept = true;
    for (const key of BOOK_KEYS) {
      const mine = readNotes(key);
      const all = mergeNotes(mine, data.books[key].notes);
      added += all.length - mine.length;
      const put = all.filter((n) => !mine.includes(n));
      if (put.length && !editNotes(key, { put })) kept = false;
      const here = loadPlace(key);
      const place = furtherPlace(here, data.books[key].place);
      if (!place || place === here) continue;
      if (!savePlace(key, place)) kept = false;
      // the next page turned here would write over it
      if (key === book.key) saveLoadedPlace(key, place);
      if (key === book.key) setLoaded(place);
    }
    if (data.look) onPrefs(data.look);
    setMessage(kept ? c.loaded(added) : c.notKept);
  };

  return (
    <div className="rd-sheet-scroll rd-notes">
      {groups.length === 0 && <p className="rd-notes-lead">{c.empty}</p>}
      {groups.map((g) => {
        const page =
          open.find((p) => p.id === g.chapter) ?? heldPage(book.key, g.chapter)?.page ?? null;
        const texts = page && blockTexts(page);
        return (
          <section key={g.chapter}>
            <h3 lang={/^(opening|after)$/.test(g.chapter) ? undefined : "en"}>
              {nameOf(g.chapter)}
            </h3>
            <ul role="list">
              {g.notes.map((n) => (
                <Entry
                  key={n.id}
                  note={n}
                  block={texts ? findAgain(texts, n) : n.block}
                  book={book}
                  lang={lang}
                  onPick={onPick}
                  onRemove={() => remove(n)}
                  onChange={change}
                />
              ))}
            </ul>
          </section>
        );
      })}
      {notes.length > 0 && (
        <p className="rd-notes-do">
          <button type="button" onClick={copy}>
            {c.copy}
          </button>
        </p>
      )}
      <section>
        <h3>{c.other}</h3>
        <p className="rd-notes-lead">{c.otherLead}</p>
        <p className="rd-notes-do">
          <button type="button" onClick={save}>
            {c.toFile}
          </button>
          <button type="button" onClick={() => file.current?.click()}>
            {c.fromFile}
          </button>
          <input
            ref={file}
            type="file"
            accept=".json,application/json"
            hidden
            aria-label={c.fromFile}
            onChange={(e) => {
              void load(e.target.files?.[0]);
              e.target.value = ""; // the same file can be chosen again
            }}
          />
        </p>
      </section>
      {loaded && ids.includes(loaded.id) && (
        <p className="rd-notes-do">
          <Link
            className="rd-to-loaded"
            to="/ksiazki/$book/$chapter"
            params={{ book: book.key, chapter: loaded.id }}
            hash={placeHash(loaded)}
            onClick={() => {
              forgetLoadedPlace(book.key);
              onPick();
            }}
          >
            {c.goTo} <small>{nameOf(loaded.id)}</small>
          </Link>
        </p>
      )}
      <NoticeLine notice={said} say={setSaid} />
    </div>
  );
}

function Entry({
  note,
  block,
  book,
  lang,
  onPick,
  onRemove,
  onChange,
}: {
  note: Note;
  block: number;
  book: BookInfo;
  lang: Lang;
  onPick: () => void;
  onRemove: () => void;
  /** False when it could not be kept: the form stays. */
  onChange: (next: Highlight) => boolean;
}) {
  const c = COPY[lang];
  const [editing, setEditing] = useState(false);
  const field = useId();
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (editing) area.current?.focus();
  }, [editing]);
  const day = new Date(note.at).toLocaleDateString(lang === "pl" ? "pl-PL" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const words = note.kind === "highlight" ? note.quote : note.words;
  return (
    <li className="rd-note-entry" data-colour={note.kind === "highlight" ? note.colour : undefined}>
      <Link
        to="/ksiazki/$book/$chapter"
        params={{ book: book.key, chapter: note.chapter }}
        hash={`b${block}`}
        onClick={onPick}
      >
        {note.kind === "bookmark" && <Sign name="bookmark" />}
        <span>
          <span lang="en">{words.length > 200 ? `${words.slice(0, 200)}…` : words}</span>
          <small>{day}</small>
        </span>
      </Link>
      {note.kind === "highlight" && note.note && !editing && (
        <p className="rd-note-own">{note.note}</p>
      )}
      {editing && note.kind === "highlight" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            // no name on the field: the browser itself never sends a note anywhere (forms.test.ts)
            const text = (area.current?.value ?? "").trim();
            if (onChange({ ...note, note: text || undefined })) setEditing(false);
          }}
        >
          <label htmlFor={field}>{c.note}</label>
          <textarea id={field} ref={area} rows={3} maxLength={MAX_NOTE} defaultValue={note.note} />
          <button type="submit">{c.save}</button>
        </form>
      ) : (
        <div className="rd-notes-do">
          {note.kind === "highlight" && (
            <button type="button" onClick={() => setEditing(true)}>
              {c.edit}
            </button>
          )}
          <button type="button" onClick={onRemove}>
            {c.remove}
          </button>
        </div>
      )}
    </li>
  );
}
