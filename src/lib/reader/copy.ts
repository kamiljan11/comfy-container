import type { Lang } from "../../i18n";
import type { BookKey, PageInfo } from "./pages";

/** Words of the reader's own interface. The book itself is English and never passes through here. */
export interface ReaderCopy {
  shelf: string;
  skip: string;
  bar: string;
  contents: string;
  contentsOf: (book: string) => string;
  look: string;
  close: string;
  chapter: (n: number) => string;
  part: (n: number) => string;
  front: string;
  /** Name of the last page: what is there. */
  back: string;
  /** Above that name, where a chapter has its number. */
  endMark: string;
  /** The panel on top of the last page. Ours, not the author's: no "I", no selling. */
  endTitle: string;
  endLead: string;
  /** Name and one line for each next step; the other book by the key of that book. */
  endOther: Record<BookKey, [string, string]>;
  endExercises: [string, string];
  endShare: [string, string];
  minutes: (n: number) => string;
  left: (n: number) => string;
  ofBook: (percent: number) => string;
  about: (n: number) => string;
  end: string;
  previous: string;
  start: string;
  goOn: string;
  again: string;
  /** "Continue" with the place it leads to (flow.ts, placeName). */
  goOnTo: (place: string) => string;
  chapterOf: (n: number, count: number) => string;
  /** Pages without a number, in the middle of a line. */
  toFront: string;
  toBack: string;
  /** In the bar, at the end of a chapter. */
  nextUp: (place: string) => string;
  /** Before the first click: nothing is a sample. `time` is `about(...)`. */
  whole: (chapters: number, time: string) => string;
  stopped: string;
  /** On the title page of a book, before the text. */
  noAdvice: string;
  disclaimer: string;
  here: string;
  /** In the contents, at a chapter that was read to its end. */
  readDone: string;
  read: string;
  size: string;
  smaller: string;
  larger: string;
  sizeNow: (percent: number, end?: "first" | "last") => string;
  spacing: string;
  spacings: { tight: string; normal: string; loose: string };
  face: string;
  faces: { serif: string; plain: string };
  theme: string;
  themes: { auto: string; day: string; sepia: string; night: string };
  /** What "like the device" does, under the colours. */
  themeAuto: string;
  reset: string;
  language: string;
  files: string;
  epub: string;
  epubFor: string;
  pdf: string;
  pdfFor: string;
  /** Which file is for which device; the same words as on the shelf (src/routes/ksiazki.tsx). */
  devices: string;
  search: string;
  searchFor: string;
  found: (n: number) => string;
  searching: string;
  searchFailed: string;
  /** One letter was typed: why nothing comes. */
  searchShort: string;
  /** Beside the chapter's name, when the words stand with its drawing at the head of the chapter. */
  atHead: string;
  /** The answer to a tap the net could not serve. */
  noNet: string;
  opening: string;
  /** "Aa" was tapped before the page could answer. */
  early: string;
  trouble: string;
  troubleNet: string;
  troubleOther: string;
  retry: string;
}

const PARTS_EN = ["one", "two", "three", "four", "five", "six"];
const PARTS_PL = ["pierwsza", "druga", "trzecia", "czwarta", "piąta", "szósta"];

/** "1 godz. 15 min" / "1 h 15 min": from an hour up in quarters, a guess to the minute is no use. */
function long(n: number, h: string): string {
  // no-break spaces: a number does not leave its unit at the end of a line
  if (n < 55) return `${n}\u00a0min`;
  const quarters = Math.round(n / 15) * 15;
  const rest = quarters % 60;
  return `${Math.floor(quarters / 60)}\u00a0${h}${rest ? ` ${rest}\u00a0min` : ""}`;
}

export const READER_COPY: Record<Lang, ReaderCopy> = {
  en: {
    shelf: "Books",
    skip: "Skip to the text",
    bar: "Reading tools",
    contents: "Contents",
    contentsOf: (b) => `Contents: ${b}`,
    look: "Text and colours",
    close: "Close",
    chapter: (n) => `Chapter ${n}`,
    part: (n) => `Part ${PARTS_EN[n - 1] ?? n}`,
    front: "Opening pages",
    back: "Exercises, sources, about this edition",
    endMark: "End of the book",
    endTitle: "What next?",
    endLead: "Nothing more is needed. If you feel like it, here are four quiet steps.",
    endOther: {
      full: [
        "The complete guidebook",
        "the same subjects in depth, with more exercises and examples",
      ],
      short: ["The short version", "the main ideas in about an hour, good for coming back to them"],
    },
    endExercises: ["The list of exercises", "pick one and begin tomorrow"],
    endShare: ["The page of both books", "the address to pass on: kamiljan.com/ksiazki"],
    minutes: (n) => `${n} min`,
    left: (n) => `${n} min left in this chapter`,
    ofBook: (p) => `${p}% of the book`,
    about: (n) => `about ${long(n, "h")} of reading`,
    end: "End of the chapter",
    previous: "Previous",
    start: "Start reading",
    goOn: "Continue reading",
    again: "Read again from the start",
    goOnTo: (place) => `Continue reading: ${place}`,
    chapterOf: (n, count) => `chapter ${n} of ${count}`,
    toFront: "the opening pages",
    toBack: "the end of the book",
    nextUp: (place) => `Next: ${place}`,
    whole: (n, time) => `The whole book is on this site: ${n} chapters, ${time}.`,
    stopped: "You stopped here",
    noAdvice: "This book is not medical or psychological advice.",
    disclaimer: "Disclaimer",
    here: "You are here",
    readDone: "read",
    read: "Read",
    size: "Text size",
    smaller: "Smaller text",
    larger: "Larger text",
    sizeNow: (p, end) => `${p}%${end ? (end === "last" ? ", the largest" : ", the smallest") : ""}`,
    spacing: "Line spacing",
    spacings: { tight: "Tight", normal: "Normal", loose: "Loose" },
    face: "Typeface",
    faces: { serif: "Book", plain: "Plain" },
    theme: "Colours",
    themes: { auto: "Like the device", day: "Day", sepia: "Sepia", night: "Night" },
    themeAuto: "“Like the device”: light or dark, as your phone or computer is set.",
    reset: "Back to the defaults",
    language: "Język: polski",
    files: "Take the book with you",
    epub: "EPUB",
    epubFor: "for a phone or an e-reader",
    pdf: "PDF",
    pdfFor: "for a computer and print",
    devices:
      "The EPUB opens on phones and on PocketBook and Kobo readers; for a Kindle, use Amazon’s Send to Kindle. The PDF is for a computer and for print.",
    search: "Search",
    searchFor: "Find a word in the book",
    searching: "Searching…",
    searchFailed: "The search did not answer. Try again in a moment.",
    searchShort: "Type at least two letters.",
    atHead: "at the head of the chapter",
    noNet:
      "No connection. Nothing is lost: read on here, or wait, and the page opens when the net is back.",
    opening: "Opening…",
    early: "One moment, the page is still loading.",
    trouble: "This page did not open",
    troubleNet:
      "There is no connection. Your place in the book is kept, and the page opens by itself when the net is back.",
    troubleOther: "Your place in the book is kept. Try again in a moment.",
    retry: "Try again",
    found: (n) =>
      n === 0
        ? "Nothing found. Try one word, or only its beginning."
        : n === 1
          ? "1 place"
          : `${n} places`,
  },
  pl: {
    shelf: "Książki",
    skip: "Przejdź do tekstu",
    bar: "Narzędzia czytania",
    contents: "Spis treści",
    contentsOf: (b) => `Spis treści: ${b}`,
    look: "Tekst i kolory",
    close: "Zamknij",
    chapter: (n) => `Rozdział ${n}`,
    part: (n) => `Część ${PARTS_PL[n - 1] ?? n}`,
    front: "Strony początkowe",
    back: "Ćwiczenia, źródła, o wydaniu",
    endMark: "Koniec książki",
    endTitle: "Co dalej?",
    endLead: "Nic więcej nie trzeba. Jeśli masz ochotę, tu są cztery spokojne kroki.",
    endOther: {
      full: ["Pełny przewodnik", "te same tematy szerzej, z większą liczbą ćwiczeń i przykładów"],
      short: ["Wersja skrócona", "najważniejsze myśli w około godzinę, dobra, żeby do nich wracać"],
    },
    endExercises: ["Lista ćwiczeń", "wybierz jedno i zacznij jutro"],
    endShare: ["Strona obu książek", "adres, który można podać dalej: kamiljan.com/ksiazki"],
    minutes: (n) => `${n} min`,
    left: (n) => `${n} min do końca rozdziału`,
    ofBook: (p) => `${p}% książki`,
    about: (n) => `około ${long(n, "godz.")} czytania`,
    end: "Koniec rozdziału",
    previous: "Poprzedni",
    start: "Zacznij czytać",
    goOn: "Czytaj dalej",
    again: "Czytaj jeszcze raz od początku",
    goOnTo: (place) => `Czytaj dalej: ${place}`,
    chapterOf: (n, count) => `rozdział ${n} z ${count}`,
    toFront: "strony początkowe",
    toBack: "koniec książki",
    nextUp: (place) => `Dalej: ${place}`,
    whole: (n, time) => `Cała książka jest na tej stronie: ${n} rozdziałów, ${time}.`,
    stopped: "Ostatnio tutaj",
    noAdvice: "Ta książka nie jest poradą medyczną ani psychologiczną.",
    disclaimer: "Zastrzeżenie (po angielsku)",
    here: "Jesteś tutaj",
    readDone: "przeczytane",
    read: "Czytaj",
    size: "Wielkość tekstu",
    smaller: "Mniejszy tekst",
    larger: "Większy tekst",
    sizeNow: (p, end) => `${p}%${end ? (end === "last" ? ", największy" : ", najmniejszy") : ""}`,
    spacing: "Odstępy między wierszami",
    spacings: { tight: "Ciasno", normal: "Zwykle", loose: "Luźno" },
    face: "Krój pisma",
    faces: { serif: "Książkowy", plain: "Prosty" },
    theme: "Kolory",
    themes: { auto: "Jak w urządzeniu", day: "Dzień", sepia: "Sepia", night: "Noc" },
    themeAuto:
      "„Jak w urządzeniu”: jasno albo ciemno, tak jak masz ustawione w telefonie lub komputerze.",
    reset: "Wróć do ustawień domyślnych",
    language: "Language: English",
    files: "Zabierz książkę ze sobą",
    epub: "EPUB",
    epubFor: "na telefon albo czytnik",
    pdf: "PDF",
    pdfFor: "na komputer i do druku",
    devices:
      "EPUB otworzysz w telefonie i na czytnikach PocketBook i Kobo, a na Kindle wyślesz go przez Send to Kindle. PDF jest na komputer i do druku.",
    search: "Szukaj",
    searchFor: "Znajdź słowo w książce (po angielsku)",
    searching: "Szukam…",
    searchFailed: "Wyszukiwanie nie odpowiedziało. Spróbuj za chwilę.",
    searchShort: "Wpisz co najmniej dwie litery.",
    atHead: "na początku rozdziału",
    noNet:
      "Brak internetu. Nic nie zginęło: czytaj dalej tutaj albo poczekaj, a strona otworzy się, gdy sieć wróci.",
    opening: "Otwieram…",
    early: "Chwileczkę, strona jeszcze się wczytuje.",
    trouble: "Ta strona się nie otworzyła",
    troubleNet:
      "Nie ma internetu. Miejsce w książce jest zapamiętane, a strona otworzy się sama, gdy sieć wróci.",
    troubleOther: "Miejsce w książce jest zapamiętane. Spróbuj za chwilę.",
    retry: "Spróbuj jeszcze raz",
    found: (n) =>
      n === 0
        ? "Nic nie znaleziono. Spróbuj jednego słowa albo jego początku."
        : `Znalezione miejsca: ${n}`,
  },
};

export const FILES = {
  short: {
    pdf: "/books/Simplified-Practical-Spirituality-Short.pdf",
    epub: "/books/Simplified-Practical-Spirituality-Short.epub",
  },
  full: {
    pdf: "/books/Simplified-Practical-Spirituality.pdf",
    epub: "/books/Simplified-Practical-Spirituality.epub",
  },
} as const;

/** Name of an address: the author's title, or our word for front and back matter. */
export function pageName(page: Pick<PageInfo, "kind" | "title">, t: ReaderCopy): string {
  if (page.kind === "front") return t.front;
  return page.kind === "back" ? t.back : page.title;
}

/** The two faces of the books (scripts/books/tokens.css), from Google Fonts like the site's own. */
export const readerFonts = [
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Literata:ital,opsz,wght@0,7..72,400..700;1,7..72,400..700&display=swap",
  },
];
