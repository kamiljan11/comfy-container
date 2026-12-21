/**
 * Copy of /slowniczek (Polish only, like /kurs). Draft accepted by Kamil 2026-12-21; the consent text
 * is versioned: change the text -> bump CONSENT_VERSION (stored with every confirmed contact).
 */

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
  lead: "Fachowcy rozmawiają z AI krócej i dostają więcej. Nie dlatego, że znają sztuczki. Znają słowa.",
  more: "Kiedy wiesz, co to halucynacja, dopisujesz do pytania „podaj źródło”. Kiedy wiesz, co to MVP, prosisz o trzy funkcje zamiast stu. Jedno słowo zmienia polecenie, a polecenie zmienia wynik. Przy każdym haśle są dwa polecenia obok siebie: takie, jakie pisze większość ludzi, i takie, jakie napisałby fachowiec. Skopiuj lepsze i wklej do swojego czatu.",
  series:
    "Słowa pochodzą z serii krótkich filmów „Słowniczek EJ AJ”. Z każdym filmem dochodzi nowe.",
};

export const ui = {
  dayLabel: "Słowo dnia",
  englishShort: "ang.",
  randomLabel: "Wylosowane słowo",
  volume: "Tom I",
  levelShort: (n: number) => `Lv${n}`,
  lettersNav: "Litery",
  pagerNav: "Sąsiednie hasła",
  random: "Losuj słowo",
  open: "Otwórz hasło",
  searchLabel: "Szukaj słowa",
  searchPlaceholder: "np. halucynacja, API, cache",
  all: "Wszystkie",
  categoryLabel: "Kategoria",
  levelLabel: "Poziom",
  azLabel: "Od A do Z",
  count: (n: number) =>
    `${n} ${n === 1 ? "hasło" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "hasła" : "haseł"}`,
  empty: "Nie ma jeszcze takiego słowa. Zaproponuj je niżej, a może trafi do słowniczka.",
  whyLabel: "Po co to znać",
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
  offline: "Jesteś offline. Słowniczek działa dalej z zapisanej kopii.",
  install:
    "Dodaj słowniczek do ekranu telefonu: w menu przeglądarki wybierz „Dodaj do ekranu głównego”.",
};

export const LEVEL_NAMES = {
  1: "poziom 1: czat",
  2: "poziom 2: budowanie",
  3: "poziom 3: system",
} as const;

/** Bump when CONSENT_TEXT changes: the version is stored with each confirmed contact. */
export const CONSENT_VERSION = "2026-12-21";
export const CONSENT_TEXT =
  "Zgadzam się, żeby Kamil Jan zapisał mój e-mail na swojej liście kontaktów i pisał do mnie w ważnych sprawach: o moim zgłoszeniu, o nowych produktach (na przykład kursach) i o ważnych zmianach. Wymagane, jeśli podajesz e-mail. Zgodę wycofasz w każdej chwili linkiem w każdym mailu albo pisząc na hello@kamiljan.com.";

export const form = {
  title: "Współtwórz słowniczek",
  lead: "Brakuje Ci słowa albo coś w haśle się nie zgadza? Napisz. Najczęściej proponowane słowa trafią do słowniczka i do filmów.",
  kindLabel: "Co zgłaszasz",
  kinds: { slowo: "Nowe słowo", blad: "Błąd w haśle" },
  wordLabel: { slowo: "Słowo", blad: "Którego hasła dotyczy" },
  contextLabel: {
    slowo: "Gdzie je usłyszałeś? (opcjonalnie)",
    blad: "Co jest nie tak? (opcjonalnie)",
  },
  emailLabel: "E-mail (opcjonalnie)",
  emailHint:
    "Jeśli podasz e-mail, dopiszę go do mojej listy kontaktów. Napiszę, gdy Twoje słowo trafi do słowniczka, a czasem też w innej ważnej sprawie: gdy wypuszczę nowy produkt, na przykład kurs, albo gdy coś ważnego się zmieni. Nie wysyłam newslettera i nie piszę o byle czym.",
  submit: { slowo: "Zgłoś słowo", blad: "Zgłoś błąd" },
  sending: "Wysyłam…",
  note: "Jeśli podasz e-mail, dostaniesz jedną wiadomość z linkiem do potwierdzenia. Dopóki go nie klikniesz, nie dopisuję Cię do listy kontaktów.",
  privacy: "Polityka prywatności",
  doneTitle: "Dziękuję, że współtworzysz słowniczek",
  doneNoEmail:
    "Zgłoszenie trafiło do mnie. Najczęściej proponowane słowa trafią do słowniczka i do filmów.",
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
