/**
 * Copy of /slowniczek (Polish only, like /kurs). Draft accepted by Kamil 2026-12-21; the consent text
 * is versioned: change the text -> bump CONSENT_VERSION (stored with every confirmed contact).
 */

import { CATEGORIES } from "../../lib/slowniczek/entry";

export const SITE_URL = "https://kamiljan.com";
export const TITLE = "Słowniczek EJ AJ";

export const meta = {
  title: "Słowniczek EJ AJ: trudne słowa o AI po ludzku | Kamil Jan",
  description:
    "Słownik pojęć AI i IT prostym językiem. Przy każdym słowie wyjaśnienie, po co je znać, i polecenia do czatu: słabe i lepsze. Działa też offline na telefonie.",
};

export const hero = {
  h1: "Słowniczek EJ AJ",
  sub: "Trudne słowa o AI i IT, wyjaśnione po ludzku",
  plain:
    "Każde hasło jest napisane prostym językiem, bez żargonu, tak żeby zrozumiała je osoba spoza IT, ale bez spłycania: znaczenie techniczne zostaje prawdziwe.",
  lead: "Fachowcy rozmawiają z AI krócej i dostają więcej. Nie dlatego, że znają sztuczki. Znają słowa.",
  more: "Kiedy wiesz, co to halucynacja, dopisujesz do pytania „podaj źródło”. Kiedy wiesz, co to MVP, prosisz o trzy funkcje zamiast stu. Jedno słowo zmienia polecenie, a polecenie zmienia wynik. Przy każdym haśle są dwa polecenia obok siebie: takie, jakie pisze większość ludzi, i takie, jakie napisałby fachowiec. Skopiuj lepsze i wklej do swojego czatu.",
  series:
    "Słowniczek rośnie. Dopisuję nowe słowa, także te, które zgłaszacie w formularzu na dole strony. Niedługo do haseł dojdą krótkie filmy „Słowniczek EJ AJ”.",
  followBefore: "Obserwuj ",
  followLink: "kanał Kamil Jan na YouTube",
  followAfter: ", żeby być na bieżąco z serią.",
};

/** Polish plural: 1 hasło, 2-4 hasła (but 12-14 haseł), 5+ haseł, 22 hasła. */
export function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  return n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many;
}

export const ui = {
  dayLabel: "Słowo dnia",
  englishShort: "ang.",
  alsoCalled: "inaczej:",
  randomLabel: "Wylosowane słowo",
  volume: "Tom I",
  levelShort: (n: number) => `Lv${n}`,
  lettersNav: "Litery",
  categoriesNav: "Działy słowniczka",
  results: "Wyniki wyszukiwania",
  allCategories: "← Wszystkie działy",
  pagerNav: "Sąsiednie hasła",
  random: "Losuj słowo",
  drawFrom: "Losuj z działów:",
  drawNone: "Zaznacz przynajmniej jeden dział.",
  open: "Otwórz hasło",
  searchLabel: "Szukaj słowa",
  searchPlaceholder: "np. halucynacja, API, cache",
  all: "Wszystkie",
  levelLabel: "Poziom",
  azLabel: "Wszystkie słowa",
  count: (n: number) => `${n} ${plural(n, "hasło", "hasła", "haseł")}`,
  empty: "Nie ma jeszcze takiego słowa. Zaproponuj je niżej, a może trafi do słowniczka.",
  whyLabel: "Po co to znać",
  whyAiLabel: "Dlaczego to ważne przy pracy z AI",
  weak: "Słabo",
  better: "Lepiej",
  copy: "Kopiuj",
  copied: "Skopiowane",
  copyFailed: "Zaznacz i skopiuj ręcznie",
  deeperLabel: "Głębiej",
  relatedLabel: "Powiązane",
  sourceLabel: "Źródło",
  filmLabel: "Obejrzyj odcinek",
  back: "Wszystkie słowa",
  reportError: "Zgłoś błąd w tym haśle",
  /** The Polish headword next to an English one; not shown in the Polish version. */
  originalShort: "pol.",
  ownSource: "Słowniczek EJ AJ, definicja własna",
  offline: "Jesteś offline. Słowniczek działa dalej z zapisanej kopii.",
  install: "Zainstaluj słowniczek",
  installHint: "Na telefonie i komputerze, bez sklepu z aplikacjami. Działa też bez internetu.",
  installMenu:
    "Na telefonie z Androidem: otwórz menu przeglądarki (trzy kropki) i wybierz „Zainstaluj aplikację” albo „Dodaj do ekranu głównego”. Na komputerze: w Chrome, Edge lub Brave kliknij ikonę instalacji na końcu paska adresu, a w Safari na Macu wybierz Plik, potem „Dodaj do Docka”. Masz Firefoksa? Otwórz tę stronę w jednej z tych przeglądarek. Jeśli ikona słowniczka już jest na ekranie, otwórz go z niej.",
  installIos:
    "Na iPhonie i iPadzie: otwórz tę stronę w Safari, stuknij Udostępnij (kwadrat ze strzałką w górę), a potem „Do ekranu początkowego”.",
};

/** What a level means, in one sentence each (Kamil's table, 15.12, SLOWNICZEK-PILOT.v6.md). */
export const LEVELS = {
  title: "Poziomy",
  1: "Poziom 1, czat: dla osoby, która pisze w czacie z AI i nie zna IT. Słowa, które słyszysz przy każdej rozmowie z AI.",
  2: "Poziom 2, budowanie: dla osoby, która prosi AI o stronę, sklep albo program. Słowa ludzi, którzy budują z AI.",
  3: "Poziom 3, system: dla osoby, która prowadzi AI przy większym systemie. Słowa specjalistów, o problemach widocznych dopiero przy dużej skali.",
  order: "Zacznij od poziomu 1. Kolejne zakładają, że znasz słowa z poprzednich.",
} as const;

export const LEVEL_NAMES = {
  1: "poziom 1: czat",
  2: "poziom 2: budowanie",
  3: "poziom 3: system",
} as const;

/** Bump when CONSENT_TEXT changes: the version is stored with each confirmed contact. */
export const CONSENT_VERSION = "2026-12-21b";
export const CONSENT_TEXT =
  "Zgadzam się, żeby Kamil Jan zapisał mój e-mail i pisał do mnie o zgłoszeniu, nowych produktach (np. kursach) i ważnych zmianach. Zgodę wycofasz linkiem w każdym mailu albo na hello@kamiljan.com.";

export const form = {
  title: "Współtwórz słowniczek",
  lead: "Brakuje Ci słowa albo całej kategorii? Coś w haśle się nie zgadza? Napisz. Najczęściej proponowane słowa dopiszę do słowniczka.",
  kindLabel: "Co zgłaszasz",
  kinds: { slowo: "Nowe słowo", blad: "Błąd w haśle", kategoria: "Nowa kategoria" },
  wordLabel: { slowo: "Słowo", blad: "Którego hasła dotyczy", kategoria: "Nazwa kategorii" },
  contextLabel: {
    slowo: "Gdzie je usłyszałeś? (opcjonalnie)",
    blad: "Co jest nie tak? (opcjonalnie)",
    kategoria: "Jakie słowa by do niej trafiły? (opcjonalnie)",
  },
  emailLabel: "E-mail (opcjonalnie)",
  emailHint:
    "Napiszę, gdy Twoje słowo trafi do słowniczka. Czasem też o nowym kursie. Bez newslettera.",
  submit: { slowo: "Zgłoś słowo", blad: "Zgłoś błąd", kategoria: "Zgłoś kategorię" },
  sending: "Wysyłam…",
  note: "Dostaniesz jeden mail z linkiem. Dopiszę Cię dopiero, gdy go klikniesz.",
  privacy: "Polityka prywatności",
  doneTitle: "Dziękuję, że współtworzysz słowniczek",
  doneNoEmail: "Zgłoszenie trafiło do mnie. Najczęściej proponowane słowa dopiszę do słowniczka.",
  doneEmail:
    "Zgłoszenie trafiło do mnie. Sprawdź skrzynkę: wysłałem link do potwierdzenia adresu. Jeśli nie widzisz maila, zajrzyj do spamu.",
  doneMailFailed:
    "Zgłoszenie trafiło do mnie, ale mail z linkiem do potwierdzenia nie wyszedł, więc Twojego adresu nie dopiszę. Odpiszę na zgłoszenie, jeśli będzie potrzeba.",
  hpLabel: "Strona www",
  again: "Zgłoś coś jeszcze",
  errors: {
    "bad-word": "Wpisz słowo: litery, cyfry, spacje, do 60 znaków.",
    "bad-email": "Ten adres e-mail wygląda na niepełny. Sprawdź go albo zostaw pole puste.",
    "no-consent": "Podałeś e-mail: zaznacz zgodę albo usuń adres, a zgłoszenie pójdzie bez niego.",
    "bad-kind": "Wybierz, co zgłaszasz.",
    "rate-limited": "Za dużo zgłoszeń naraz. Spróbuj za kilka minut.",
    unconfigured: "Formularz chwilowo nie działa. Napisz na hello@kamiljan.com.",
    offline:
      "Jesteś offline. Słowniczek czytasz dalej, ale zgłoszenie wyślesz po powrocie do sieci.",
    "send-failed": "Nie udało się wysłać. Spróbuj jeszcze raz albo napisz na hello@kamiljan.com.",
    other: "Coś poszło nie tak. Spróbuj jeszcze raz albo napisz na hello@kamiljan.com.",
  },
};

export const confirm = {
  metaTitle: "Potwierdź adres | Słowniczek EJ AJ | Kamil Jan",
  title: "Potwierdź swój adres",
  text: "Kliknij przycisk, żeby potwierdzić, że to Twój adres. Potem przejrzę zgłoszenie i, jeśli je przyjmę, dopiszę Cię do listy kontaktów.",
  button: "Potwierdzam",
  sending: "Potwierdzam…",
  doneTitle: "Gotowe, dziękuję",
  doneText:
    "Adres potwierdzony, dziękuję. Przejrzę zgłoszenie i, jeśli je przyjmę, dopiszę Cię do listy kontaktów. Napiszę, gdy Twoje słowo trafi do słowniczka, i tylko w ważnych sprawach. Wypiszesz się linkiem w każdym mailu.",
  back: "Wróć do słowniczka",
  errors: {
    invalid: "Ten link jest niepełny albo nieprawidłowy. Skopiuj go z maila w całości.",
    expired: "Link wygasł (działa 7 dni). Zgłoś słowo jeszcze raz, razem z e-mailem.",
    "rate-limited": "Za dużo prób naraz. Spróbuj za kilka minut.",
    unconfigured: "Potwierdzanie chwilowo nie działa. Napisz na hello@kamiljan.com.",
    "send-failed": "Nie udało się potwierdzić. Spróbuj jeszcze raz za chwilę.",
    "save-failed": "Nie udało się zapisać. Spróbuj jeszcze raz za chwilę.",
    other: "Coś poszło nie tak. Spróbuj jeszcze raz.",
  },
};

/** /slowniczek/dodaj: Kamil's page behind "Dodaj do listy" in the approval mail. */
export const approve = {
  metaTitle: "Dodaj do listy | Słowniczek EJ AJ",
  title: "Dodać tę osobę do listy kontaktów?",
  text: "Osoba zaznaczyła zgodę i potwierdziła adres. Kliknij, żeby zapisać ją w Resend (adres, słowo, data i wersja zgody). Nie chcesz? Po prostu zamknij tę stronę.",
  button: "Dodaj do listy",
  sending: "Zapisuję…",
  doneTitle: "Dodane",
  doneText:
    "Kontakt zapisany w Resend. Kto wcześniej wypisał się z listy, zostaje wypisany. Hasła w słowniczku to osobna sprawa: wypisanie niczego w nim nie zmienia.",
  back: "Wróć do słowniczka",
  errors: {
    invalid: "Link jest niepełny albo nieprawidłowy. Skopiuj go z maila w całości.",
    expired: "Link wygasł (działa 7 dni od potwierdzenia adresu). Dodaj kontakt ręcznie w Resend.",
    "rate-limited": "Za dużo prób naraz. Spróbuj za kilka minut.",
    unconfigured: "Brak klucza Resend na serwerze (RESEND_API_KEY).",
    "send-failed": "Nie udało się. Spróbuj jeszcze raz.",
    "save-failed": "Resend nie przyjął kontaktu. Spróbuj jeszcze raz za chwilę.",
    other: "Coś poszło nie tak. Spróbuj jeszcze raz.",
  },
};

/** /slowniczek/mapa: the dictionary as a network. */
export const mapa = {
  metaTitle: "Mapa słów: jak hasła łączą się ze sobą | Słowniczek EJ AJ",
  metaDescription:
    "Wszystkie hasła słowniczka na jednej mapie. W środku słowa, które padają w każdej rozmowie z AI, dalej to, co z nimi powiązane. Kliknij punkt, żeby zobaczyć hasło i jego sąsiadów.",
  title: "Mapa słów",
  lead: "Każdy punkt to jedno hasło, każda linia to powiązanie między dwoma hasłami. W środku są słowa, które padają w każdej rozmowie z AI. Im dalej od środka, tym więcej kroków dzieli hasło od tych słów.",
  linkFromIndex: "Zobacz mapę słów",
  find: "Znajdź hasło na mapie",
  findHint: "Wpisz początek słowa i wybierz z listy.",
  noSuchWord: "Nie ma takiego hasła na mapie. Sprawdź pisownię albo wybierz z listy.",
  noCategories: "Wszystkie działy są ukryte. Zaznacz choć jeden, żeby zobaczyć punkty.",
  pick: "Kliknij punkt na mapie albo znajdź hasło powyżej. Klawisz Esc odznacza hasło.",
  open: "Otwórz hasło",
  clear: "Odznacz",
  linkedWith: "Powiązane hasła",
  legend: "Kroki od środka",
  steps: (n: number) =>
    n === 0
      ? "środek: słowa z każdej rozmowy z AI"
      : `${n} ${plural(n, "krok", "kroki", "kroków")}`,
  stepsOf: (n: number | undefined) =>
    n === undefined
      ? "Nie łączy się ze środkiem mapy."
      : n === 0
        ? "W środku mapy: pada w każdej rozmowie z AI."
        : `${n} ${plural(n, "krok", "kroki", "kroków")} od środka mapy.`,
  links: (n: number) => `${n} ${plural(n, "powiązanie", "powiązania", "powiązań")}`,
  zoomStep: (now: number, of: number) => `Powiększenie ${now} z ${of}`,
  categories: "Pokaż działy:",
  zoom: "Powiększenie mapy",
  zoomIn: "Powiększ",
  zoomOut: "Pomniejsz",
  svgLabel: "Mapa powiązań między hasłami słowniczka",
  reachTitle: "Jak daleko sięga słowniczek",
  reach: (total: number, links: number, unreached: number, beyond: number) =>
    `Na mapie jest ${total} haseł i ${links} powiązań. ` +
    (unreached === 0
      ? "Wszystkie łączą się w jedną sieć: od każdego hasła da się dojść do środka."
      : `Haseł, które nie łączą się jeszcze ze środkiem: ${unreached}. Stoją na ostatnim pierścieniu.`) +
    (beyond === 0 ? "" : ` Haseł dalszych niż ostatni pierścień: ${beyond}.`),
  reachRule: (last: number) =>
    `Po tym poznaję, kiedy przestać dopisywać. Nowe słowo ląduje o krok dalej niż najbliższe hasło, z którym się łączy. Jeśli to najbliższe hasło stoi już na ostatnim pierścieniu (${last} ${plural(last, "krok", "kroki", "kroków")} od środka), nowe słowo wypadłoby poza mapę, czyli nie należy do słowniczka o AI.`,
};

/** /slowniczek/spis: every headword from A to Z. */
export const spis = {
  metaTitle: "Spis haseł od A do Z | Słowniczek EJ AJ",
  metaDescription:
    "Wszystkie hasła słowniczka w jednym miejscu, od A do Z: trudne słowa z AI i IT wyjaśnione po ludzku. Wybierz słowo i przeczytaj, co znaczy.",
  title: "Spis haseł od A do Z",
  lead: "Wszystkie słowa ze słowniczka po kolei. Kliknij słowo, żeby przeczytać, co znaczy i do czego Ci się przyda.",
  linkFromIndex: "Zobacz wszystkie hasła od A do Z",
};

/** Part of speech as written in the entry files -> as shown. */
export const partOfSpeech = {
  "rzecz.": "rzecz.",
  "czas.": "czas.",
  "przym.": "przym.",
  skrót: "skrót",
};

/** Everything a reader of the Polish version sees; en.ts has the same shape (texts.ts). */
export const PL = {
  lang: "pl" as "pl" | "en",
  title: TITLE,
  hero,
  ui,
  levels: LEVELS,
  levelNames: LEVEL_NAMES,
  form,
  consentText: CONSENT_TEXT,
  confirm,
  mapa,
  spis,
  categories: CATEGORIES,
  partOfSpeech,
};
