import type { Lang } from "../../i18n";

/** Words of the reading tools (ADR 0023) that are on the page from the start; the panels that load when they
 *  are asked for bring their own. `word` stands under the sign on a computer, `name` is what a screen
 *  reader says and has to contain the word. */
export interface ToolsCopy {
  contents: string;
  home: string;
  menu: string;
  previous: string;
  next: string;
  /** The line of progress, as a slider. */
  progress: string;
  /** Folds the contents beside the text away. */
  fold: string;
  goBack: string;
  stay: string;
  /** Keys and what they do. */
  keys: { title: string; list: [string, string][] };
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
  aloud: string;
  full: string;
  fullEnd: string;
  leftBook: (time: string) => string;
}

export const TOOLS_COPY: Record<Lang, ToolsCopy> = {
  pl: {
    contents: "Spis",
    home: "Kamil Jan, strona główna",
    menu: "Menu",
    previous: "Poprzedni",
    next: "Następny",
    progress: "Miejsce w rozdziale",
    fold: "Zwiń spis",
    goBack: "Wróć tam, gdzie czytałeś",
    stay: "Zostań tutaj",
    keys: {
      title: "Klawisze",
      list: [
        ["→", "następny rozdział"],
        ["←", "poprzedni rozdział"],
        ["Spacja, Page Down", "ekran w dół"],
        ["Shift + spacja, Page Up", "ekran w górę"],
        ["Esc", "zamyka okno"],
        ["?", "pokazuje te klawisze"],
      ],
    },
    find: { word: "Znajdź", name: "Znajdź słowo w książce" },
    look: "Tekst",
    smaller: "Mniejsze litery",
    larger: "Większe litery",
    sizeSaid: (n, of) => `Wielkość liter: ${n} z ${of}`,
    more: { word: "Więcej", name: "Więcej narzędzi" },
    hint: "Na dole są narzędzia: spis treści, zakładka, szukanie, wielkość liter, przewijanie, a pod trzema kropkami reszta.",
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
    aloud: "Czytaj na głos od tego miejsca",
    full: "Pełny ekran",
    fullEnd: "Zamknij pełny ekran",
    leftBook: (time) => `Do końca książki: ${time}`,
  },
  en: {
    contents: "Contents",
    home: "Kamil Jan, home page",
    menu: "Menu",
    previous: "Previous",
    next: "Next",
    progress: "Place in the chapter",
    fold: "Fold away",
    goBack: "Back to where you were reading",
    stay: "Stay here",
    keys: {
      title: "Keys",
      list: [
        ["→", "next chapter"],
        ["←", "previous chapter"],
        ["Space, Page Down", "one screen down"],
        ["Shift + Space, Page Up", "one screen up"],
        ["Esc", "closes a window"],
        ["?", "shows these keys"],
      ],
    },
    find: { word: "Find", name: "Find a word in the book" },
    look: "Text",
    smaller: "Smaller letters",
    larger: "Bigger letters",
    sizeSaid: (n, of) => `Size of the letters: ${n} of ${of}`,
    more: { word: "More", name: "More tools" },
    hint: "The tools are down here: contents, bookmark, search, size of the letters, auto-scroll, and the rest behind the three dots.",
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
    aloud: "Read aloud from here",
    full: "Full screen",
    fullEnd: "Leave full screen",
    leftBook: (time) => `To the end of the book: ${time}`,
  },
};
