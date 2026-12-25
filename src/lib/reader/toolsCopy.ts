import type { Lang } from "../../i18n";

/** Words of the reading tools (ADR 0023) that are on the page from the start; the panels that load when they
 *  are asked for bring their own. `word` stands under the sign on a computer, `name` is what a screen
 *  reader says and has to contain the word. */
export interface ToolsCopy {
  contents: string;
  find: { word: string; name: string };
  look: string;
  smaller: string;
  larger: string;
  sizeSaid: (step: number, of: number) => string;
  more: { word: string; name: string };
  /** Shown once, above the bar. */
  hint: string;
  /** Only where the bar hides while one reads. */
  hintBack: string;
  hintOk: string;
  /** A part of the reader that is loaded on demand did not come. */
  notLoaded: string;
  bookmark: { word: string; name: string };
  kept: string;
  unkept: string;
  unmarked: string;
  undo: string;
  showList: string;
  notes: string;
  /** The device did not take it. */
  notSaved: string;
  auto: { word: string; name: string };
  autoEnd: string;
  full: string;
  fullEnd: string;
  leftBook: (time: string) => string;
}

export const TOOLS_COPY: Record<Lang, ToolsCopy> = {
  pl: {
    contents: "Spis",
    find: { word: "Znajdź", name: "Znajdź słowo w książce" },
    look: "Tekst",
    smaller: "Mniejsze litery",
    larger: "Większe litery",
    sizeSaid: (n, of) => `Wielkość liter: ${n} z ${of}`,
    more: { word: "Więcej", name: "Więcej narzędzi" },
    hint: "Na dole są narzędzia: spis treści, szukanie, wielkość liter i kolory, a pod trzema kropkami reszta.",
    hintBack: "Pasek chowa się przy czytaniu i wraca, gdy dotkniesz tekstu.",
    hintOk: "Rozumiem",
    notLoaded: "Ta część się nie wczytała. Sprawdź internet i spróbuj jeszcze raz.",
    bookmark: { word: "Zakładka", name: "Zakładka przy tym akapicie" },
    kept: "Zakładka jest przy tym akapicie.",
    unkept: "Zakładka usunięta.",
    unmarked: "Zaznaczenie usunięte.",
    undo: "Cofnij",
    showList: "Pokaż listę",
    notes: "Zakładki i notatki",
    notSaved: "Przeglądarka nie pozwala nic zapisać, więc zakładka zniknie po zamknięciu strony.",
    auto: { word: "Przewijaj", name: "Przewijaj tekst automatycznie" },
    autoEnd: "Zatrzymaj",
    full: "Pełny ekran",
    fullEnd: "Zamknij pełny ekran",
    leftBook: (time) => `Do końca książki: ${time}`,
  },
  en: {
    contents: "Contents",
    find: { word: "Find", name: "Find a word in the book" },
    look: "Text",
    smaller: "Smaller letters",
    larger: "Bigger letters",
    sizeSaid: (n, of) => `Size of the letters: ${n} of ${of}`,
    more: { word: "More", name: "More tools" },
    hint: "The tools are down here: contents, search, size of the letters and colours, and the rest behind the three dots.",
    hintBack: "The bar hides while you read and comes back when you tap the text.",
    hintOk: "Got it",
    notLoaded: "This part did not load. Check the connection and try again.",
    bookmark: { word: "Bookmark", name: "Bookmark this paragraph" },
    kept: "The bookmark is at this paragraph.",
    unkept: "The bookmark is gone.",
    unmarked: "The marked words are plain again.",
    undo: "Undo",
    showList: "Show the list",
    notes: "Bookmarks and notes",
    notSaved:
      "The browser does not allow anything to be saved, so this is gone when the page closes.",
    auto: { word: "Scroll", name: "Scroll the text by itself" },
    autoEnd: "Stop",
    full: "Full screen",
    fullEnd: "Leave full screen",
    leftBook: (time) => `To the end of the book: ${time}`,
  },
};
