import type { Lang } from "../../i18n";

/** Words of the reading tools (ADR 0023) that are on the page from the start; the panels that load when they
 *  are asked for bring their own. `word` stands under the sign on a computer, `name` is what a screen
 *  reader says and has to contain the word. */
export interface ToolsCopy {
  contents: string;
  home: string;
  menu: string;
  /** Scrolling or pages. */
  turn: string;
  turns: { pages: string; scroll: string };
  /** The two buttons that are always there. */
  stepBack: string;
  stepNext: string;
  pageOf: (n: number, count: number) => string;
  /** After the number of the chapter: how long it still is. */
  leftShort: (minutes: number) => string;
  /** Auto-scroll was asked for among pages. */
  autoSwitched: string;
  previous: string;
  next: string;
  /** The line of progress, as a slider. */
  progress: string;
  /** Folds the contents beside the text away. */
  fold: string;
  goBack: string;
  stay: string;
  /** Keys and what they do. */
  keys: { title: string; pages: [string, string][]; scroll: [string, string][] };
  find: { word: string; name: string };
  look: string;
  smaller: string;
  larger: string;
  sizeSaid: (step: number, of: number) => string;
  more: { word: string; name: string };
  /** Shown once, above the bar. */
  hint: string;
  hintPages: string;
  hintScroll: string;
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
  notSaved: { bookmark: string; mark: string; note: string };
  /** The next page belongs to a chapter that is still on its way. */
  wait: string;
  again: string;
  /** How much of the chapter lies behind, for the line of progress. */
  partOf: (percent: number) => string;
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
    turn: "Jak czytać",
    turns: { scroll: "Przewijanie", pages: "Kartki" },
    stepBack: "Wstecz",
    stepNext: "Dalej",
    pageOf: (n, count) => `Strona ${n} z ${count} w rozdziale`,
    leftShort: (n) => `jeszcze ${n}\u00a0min`,
    autoSwitched:
      "Tekst przewija się sam tylko w trybie „Przewijanie”, więc ten tryb jest teraz włączony. Do kartek wrócisz przełącznikiem u góry.",
    previous: "Poprzedni rozdział",
    next: "Następny rozdział",
    progress: "Miejsce w rozdziale",
    fold: "Zwiń spis",
    goBack: "Wróć tam, gdzie czytałeś",
    stay: "Zostań tutaj",
    keys: {
      title: "Klawisze",
      pages: [
        ["→, spacja, Page Down", "następna strona"],
        ["←, Shift + spacja, Page Up", "poprzednia strona"],
        ["Home, End", "początek i koniec rozdziału"],
        ["Esc", "zamyka okno"],
        ["?", "pokazuje te klawisze"],
      ],
      scroll: [
        ["→", "następny rozdział"],
        ["←", "poprzedni rozdział"],
        ["Spacja, Page Down", "ekran w dół"],
        ["Shift + spacja, Page Up", "ekran w górę"],
        ["Home, End", "początek i koniec rozdziału"],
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
    hintPages:
      "Strony przewracasz strzałkami, przesunięciem palca albo dotknięciem prawej lub lewej strony tekstu. Dotknięcie środka chowa i pokazuje paski.",
    hintScroll: "Książkę przewijasz w dół i w górę jak jedną długą stronę. Kartki włączysz u góry.",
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
    notSaved: {
      bookmark: "Przeglądarka nie pozwala nic zapisać, więc zakładka zniknie po zamknięciu strony.",
      mark: "Przeglądarka nie pozwala nic zapisać, więc zaznaczenie zniknie po zamknięciu strony.",
      note: "Przeglądarka nie pozwala nic zapisać, więc notatka zniknie po zamknięciu strony.",
    },
    wait: "Chwileczkę, wczytuję rozdział…",
    again: "Spróbuj ponownie",
    partOf: (n) => `${n}% rozdziału`,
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
    turn: "How to read",
    turns: { scroll: "Scrolling", pages: "Pages" },
    stepBack: "Back",
    stepNext: "Next",
    pageOf: (n, count) => `Page ${n} of ${count} in this chapter`,
    leftShort: (n) => `${n}\u00a0min left`,
    autoSwitched:
      "The text scrolls by itself only in “Scrolling”, so that is on now. The way back to pages is at the top.",
    previous: "Previous chapter",
    next: "Next chapter",
    progress: "Place in the chapter",
    fold: "Fold away",
    goBack: "Back to where you were reading",
    stay: "Stay here",
    keys: {
      title: "Keys",
      pages: [
        ["→, Space, Page Down", "next page"],
        ["←, Shift + Space, Page Up", "previous page"],
        ["Home, End", "beginning and end of the chapter"],
        ["Esc", "closes a window"],
        ["?", "shows these keys"],
      ],
      scroll: [
        ["→", "next chapter"],
        ["←", "previous chapter"],
        ["Space, Page Down", "one screen down"],
        ["Shift + Space, Page Up", "one screen up"],
        ["Home, End", "beginning and end of the chapter"],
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
    hintPages:
      "Turn the pages with the arrows, a swipe or a tap on the right or left side of the text. A tap in the middle hides and shows the bars.",
    hintScroll:
      "The book scrolls down and up like one long page. The switch at the top turns it into pages.",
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
    notSaved: {
      bookmark:
        "The browser does not allow anything to be saved, so the bookmark is gone when the page closes.",
      mark: "The browser does not allow anything to be saved, so the marked words are gone when the page closes.",
      note: "The browser does not allow anything to be saved, so the note is gone when the page closes.",
    },
    wait: "One moment, the chapter is loading…",
    again: "Try again",
    partOf: (n) => `${n}% of the chapter`,
    auto: { word: "Scroll", name: "Scroll the text by itself" },
    aloud: "Read aloud from here",
    full: "Full screen",
    fullEnd: "Leave full screen",
    leftBook: (time) => `To the end of the book: ${time}`,
  },
};
