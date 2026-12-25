// Content of the /kurs landing (paid Claude course, waitlist). Data, not code: copy changes go here.
// Sources: course plan ~/Dane/kurs-claude/films.json (lessons -> short films), "STRUKTURA EDYCJI 1 v2"
// (outcomes, myths, levels), "PLAN EDYCJI v2 - wg pytań ludzi" (editions 2-3), free YouTube course
// transcript (community, subscription, author facts). The edition plan is still a proposal: the page
// says so. FAQ order and the hero lead follow what people ask most in Polish
// (Obsidian: Kurs Claude - edycja 1/materialy/pytania-ludzi, ranking of 2026-12-19).

import { FREE_FILM_URL, premiereLabel } from "../../lib/freeFilm";

export type Lesson = {
  n: number;
  title: string;
  /** What the reader can answer after the lesson: a question (Kamil 2026-12-23), facts from the edition structure. */
  outcome: string;
  /** Short films of the lesson, one thing per film, each named by the question it answers. */
  films: string[];
  /** Myth the lesson takes apart, when it has one. */
  myth?: string;
};

export type Level = {
  /** The part's number, as lesson 1 counts them on its board (1..4). */
  step: number;
  name: string;
  /** What the part covers, as questions. */
  summary: string;
  lessons: Lesson[];
};

/**
 * A group of lessons recorded after the start, one lesson at a time (Kamil 2026-12-21). Lesson numbers
 * 19+ are working numbers: a lesson gets its final number on the day it is recorded.
 */
export type LaterEdition = {
  name: string;
  summary: string;
  lessons: { n: number; title: string }[];
};

/**
 * Edition 1 is the absolute minimum to launch (Kamil 2026-12-21): lessons 1..START_LESSONS. Every
 * later lesson comes out on its own, in number order; lessons only refer back to lower numbers, so
 * nothing recorded has to change. Why 1-5: they answer what beginners ask most (price and the free
 * plan, Claude vs ChatGPT, data safety, made-up answers, files from the phone), all on the free plan.
 */
export const START_LESSONS = 5;

/** True for a lesson that is in the course from the start. */
export function isStartLesson(n: number): boolean {
  return n >= 1 && n <= START_LESSONS;
}

export const CTA = "Zapisz się na listę";

/** Shown near the top in both languages: the site has an English toggle and browsers translate pages. */
export const polishOnly = {
  pl: "Kurs jest tylko po polsku.",
  /** Shown only when the site runs in English (header toggle or an English browser). */
  en: {
    title: "This course is available in Polish only",
    text: "Every lesson and video is in Polish. The page below stays in Polish; if your browser translates it, the course itself is still in Polish.",
  },
};

export const hero = {
  /** Which edition and version of the course the page describes. */
  edition: "Edycja 1 · wersja 1.1",
  title: "Claude od zera",
  titleMarked: "do pracy za ciebie",
  // Kamil 2026-12-21: "the one AI course you need". Said as what is true and checkable: one course
  // from the first chat to Claude working alone, growing lesson by lesson; no "only/best" claim.
  lead: "Jeden kurs po polsku: od pierwszej rozmowy do pracy, którą Claude robi sam. Bez programowania. Nowe lekcje dochodzą po kolei, więc nie szukasz kolejnego kursu.",
  facts: ["na start 5 lekcji", "36 lekcji w planie", "zadanie po każdej lekcji"],
  status:
    "Kurs jest w przygotowaniu. Nie podaję ceny ani daty, dopóki ich nie znam. Osoby z listy dowiedzą się pierwsze.",
  secondary: "Zobacz program",
};

export const problem = {
  title: "Claude umie dużo. Trudniej wiedzieć, od czego zacząć i za co płacić",
  items: [
    {
      icon: "chat",
      title: "Claude umie więcej, niż pokazuje czat",
      text: "Czyta pisma ze zdjęcia, robi arkusze z formułami, przegląda pocztę i pracuje według harmonogramu. Nikt nie pokazuje tego po kolei, więc większość osób zostaje przy pytaniu i odpowiedzi.",
    },
    {
      icon: "question",
      title: "Darmowy plan czy płatny?",
      text: "O cenę i plany ludzie pytają najczęściej. Przy każdej lekcji mówię, czy wystarczy darmowy plan, a w lekcji drugiej pokazuję, kiedy płatny plan ma sens.",
    },
    {
      icon: "gauge",
      title: "Limit kończy się w połowie pracy",
      text: "Długie rozmowy, za mocny model do prostej sprawy i wklejanie wszystkiego naraz zjadają limit. Kilka nawyków wystarcza, żeby starczało na dłużej.",
    },
  ],
};

export const levels: Level[] = [
  {
    step: 1,
    name: "Start i codzienna praca",
    summary:
      "Jak założyć konto i dobrze pytać? Czy Claude przeczyta pismo, zrobi plik albo małe narzędzie? Kiedy zmyśla, co pamięta i dlaczego limit się kończy?",
    lessons: [
      {
        n: 1,
        title: "Co to jest Claude i do czego się przydaje?",
        outcome: "Jak zadać pierwsze pytanie i których trzech rzeczy chcesz się nauczyć?",
        films: [
          "Kto prowadzi ten kurs i czym jest Claude?",
          "Co potrafi Claude i czego sam nie zrobi?",
          "Jak działa ten kurs?",
        ],
        myth: "pisanie z czatem to już umiejętność AI",
      },
      {
        n: 2,
        title: "Ile kosztuje Claude, jak założyć konto i czy moje dane są bezpieczne?",
        outcome:
          "Jak założyć konto, który plan wybrać, jak ustawić prywatność i jak wpisać opis siebie?",
        films: [
          "Gdzie działa Claude i jak założyć konto?",
          "Ile kosztuje Claude i który plan wybrać?",
          "Co ustawić w prywatności i czego nie wklejać?",
          "Jak raz powiedzieć Claude'owi, kim jesteś?",
        ],
        myth: "rozmowy są prywatne z automatu",
      },
      {
        n: 3,
        title: "Jak pytać, żeby dostać dobrą odpowiedź?",
        outcome: "Jak napisać polecenie z trzech części?",
        films: [
          "Dlaczego krótkie pytanie nie działa i jak wygląda szablon dobrego polecenia?",
          "Jakie są cztery zasady lepszych poleceń?",
          "Co zrobić, gdy odpowiedź jest prawie dobra, i jak uczyć się z Claude'em?",
        ],
        myth: "są magiczne słowa",
      },
      {
        n: 4,
        title: "Czy Claude przeczyta pismo, zdjęcie albo PDF i wytłumaczy, o co chodzi?",
        outcome: "Jak odczytać pismo i umowę ze zdjęcia razem z terminami?",
        films: [
          "O co chodzi w piśmie ze zdjęcia i do kiedy trzeba coś zrobić?",
          "Na co uważać w umowie i co jest ważne w długim PDF-ie?",
          "Twoja kolej: jakie pismo albo umowę chcesz zrozumieć?",
        ],
        myth: "na tej odpowiedzi oprę decyzję",
      },
      {
        n: 5,
        title: "Czy Claude zmyśla i jak sprawdzić jego odpowiedź?",
        outcome: "Jak sprawdzić źródło w dwie minuty?",
        films: [
          "Dlaczego Claude zmyśla?",
          "Czy to, co napisał Claude, naprawdę jest w źródle?",
          "Jak dostać raport z wielu stron (Research)?",
          "Jak bezpiecznie pytać o zdrowie, prawo i pieniądze?",
          "Twoja kolej: którą jedną rzecz sprawdzisz?",
        ],
        myth: "brzmi pewnie, więc to prawda",
      },
      {
        n: 6,
        title: "Czy Claude zrobi Excela, Worda i prezentację?",
        outcome: "Jak zrobić prawdziwy plik i jak go sprawdzić?",
        films: [
          "Jak z bałaganu w danych zrobić arkusz Excela?",
          "Jak z notatek zrobić dokument Worda i prezentację?",
          "Twoja kolej: jaki plik zrobisz?",
        ],
        myth: "AI liczy bezbłędnie",
      },
      {
        n: 7,
        title: "Jak zrobić małe narzędzie bez programowania i dać je komuś?",
        outcome: "Jak zbudować proste narzędzie i kiedy można je udostępnić linkiem?",
        films: [
          "Jak zrobić swoje pierwsze narzędzie?",
          "Jak zrobić quiz i udostępnić go innym?",
          "Czy narzędzie może samo pytać Claude'a?",
        ],
        myth: "do aplikacji trzeba programisty",
      },
      {
        n: 8,
        title: "Czy Claude pamięta poprzednie rozmowy i jak to ustawić?",
        outcome: "Jak założyć projekt z własną instrukcją?",
        films: [
          "Co to jest projekt i jak go założyć?",
          "Jak napisać instrukcję projektu?",
          "Co Claude o tobie pamięta i gdzie to widać?",
          "Twoja kolej: jak przenieść do Claude'a to, co wie o tobie ChatGPT?",
        ],
        myth: "Claude uczy się z moich rozmów",
      },
      {
        n: 9,
        title: "Który model wybrać i dlaczego limit kończy się tak szybko?",
        outcome: "Jak dobrać model, jak oszczędzać limit i gdzie szukać pomocy?",
        films: [
          "Jak działa limit i co zużywa go najwięcej?",
          "Który model do czego i jakie pięć nawyków oszczędza limit?",
          "Twoja kolej: ile limitu zużywasz?",
        ],
        myth: "droższy plan to mądrzejszy Claude",
      },
    ],
  },
  {
    step: 2,
    name: "Twoje aplikacje",
    summary:
      "Jak podłączyć do Claude pocztę, kalendarz, dysk i inne aplikacje? Jak sprawić, żeby pisał twoim stylem?",
    lessons: [
      {
        n: 10,
        title: "Jak podłączyć Gmaila, kalendarz i dysk?",
        outcome: "Jak podłączyć Google i bezpiecznie pytać Claude'a o pocztę?",
        films: [
          "Do czego Claude dostaje dostęp, gdy podłączysz pocztę, kalendarz i dysk?",
          "Na które maile trzeba odpowiedzieć i czy Claude przygotuje szkic?",
          "Czy Claude ułoży plan tygodnia i znajdzie plik na dysku?",
          "Czy to bezpieczne i jakie zasady dać Claude'owi?",
        ],
        myth: "konektor widzi tylko to, o co pytam",
      },
      {
        n: 11,
        title: "Co to konektory i jak podłączyć inne aplikacje?",
        outcome: "Jak podłączyć aplikację z katalogu?",
        films: [
          "Gdzie jest katalog aplikacji i jak znaleźć w nim swoją?",
          "Co Claude zrobi w podłączonej aplikacji?",
          "Twoja kolej: którą aplikację podłączysz i jak zrobić to bezpiecznie?",
        ],
      },
      {
        n: 12,
        title: "Jak sprawić, żeby Claude pisał jak ty?",
        outcome: "Jak zapisać opis własnego stylu pisania?",
        films: [
          "Dlaczego Claude pisze jak AI i jak opisać mu swój styl?",
          "Jak sprawdzić opis stylu i gdzie go zapisać?",
          "Twoja kolej: które swoje teksty dasz na wzór?",
        ],
        myth: "AI zawsze pisze jak AI",
      },
    ],
  },
  {
    step: 3,
    name: "Claude robi pracę sam",
    summary:
      "Jak zlecić Claude'owi zadanie, także o stałej porze? Jak zapisać swój sposób pracy (skill)? Czy Claude sam przejdzie po stronach w przeglądarce?",
    lessons: [
      {
        n: 13,
        title: "Co to Cowork i co mu zlecić?",
        outcome: "Jak zlecić dłuższe zadanie i odebrać wynik?",
        films: [
          "Czym Cowork różni się od zwykłego czatu?",
          "Jak wygląda pierwsze zlecenie i jak sprawdzić wynik?",
          "Do których plików dać dostęp i czy Claude może coś usunąć?",
          "Twoja kolej: co zlecisz?",
        ],
        myth: "jak zlecę, to nie muszę sprawdzać",
      },
      {
        n: 14,
        title: "Czy Claude może sam robić coś o stałej porze i czy komputer musi być włączony?",
        outcome: "Jak ustawić zadanie, które Claude robi sam o stałej porze?",
        films: [
          "Jakie polecenie napisać na poranny raport?",
          "Jak ustawić porę i sprawdzić, czy zadanie działa?",
          "Twoja kolej: co ma być w twoim raporcie?",
        ],
      },
      {
        n: 15,
        title: "Co to skille i jak zrobić własny?",
        outcome: "Jak zapisać własny skill?",
        films: [
          "Czym jest skill i czym różni się od projektu?",
          "Jak zrobić skill z opisu swojego stylu?",
          "Co to są pluginy i czy cudze skille są bezpieczne?",
          "Twoja kolej: z czego zrobisz swój skill?",
        ],
      },
      {
        n: 16,
        title: "Co potrafi Claude w przeglądarce Chrome i czy to bezpieczne?",
        outcome: "Jak zebrać z Claude'em dane z kilku stron i zatwierdzać każdy jego krok?",
        films: [
          "Co to jest Claude w przeglądarce i jak go zainstalować?",
          "Czego nie dawać Claude'owi w przeglądarce i co może tam zrobić?",
          "Twoja kolej: co porównasz w tabeli z trzech stron?",
        ],
      },
    ],
  },
  {
    step: 4,
    name: "Co dalej: usprawnienie albo usługa",
    summary:
      "Co jeszcze potrafi Claude poza tym zestawem? Jak z tego, co umiesz, zrobić usprawnienie u siebie albo usługę dla innych?",
    lessons: [
      {
        n: 17,
        title: "Co jeszcze potrafi Claude: głos, telefon, cały komputer?",
        outcome: "Jak wybrać jedną lub dwie rzeczy, które chcesz poznać jako następne?",
        films: [
          "Co jeszcze potrafi Claude na co dzień?",
          "Czy Claude pomoże przy spotkaniach, w programach Office i na całym komputerze?",
          "Co poznać, jeśli chcesz iść dalej?",
          "Jak to wygląda u mnie i co trafi na twoją listę?",
        ],
        myth: "Claude robi obrazki",
      },
      {
        n: 18,
        title: "Jak zrobić z tego zestawu usprawnienie albo usługę?",
        outcome:
          "Jak wybrać jedno usprawnienie u siebie albo usługę dla innych i jak napisać pierwszą wiadomość?",
        films: [
          "Co masz w swoim zestawie i komu oszczędzi to czas?",
          "Jak opisać jedną rzecz i do kogo napisać pierwszą wiadomość?",
          "Twoja kolej: co wybierasz i co z kursu już u ciebie działa?",
        ],
      },
    ],
  },
];

export const later: LaterEdition[] = [
  {
    name: "Więcej na co dzień",
    summary:
      "Głos, nauka, grafika, spotkania, Claude w Excelu i Wordzie, Claude na całym komputerze. Dalej bez programowania.",
    lessons: [
      { n: 19, title: "Czy można rozmawiać z Claude'em głosem i dyktować po polsku?" },
      { n: 20, title: "Jak uczyć się z Claude'em: szkoła, studia, język?" },
      { n: 21, title: "Czy Claude zrobi grafikę i projekt w Canvie?" },
      { n: 22, title: "Jak Claude pomoże przy spotkaniach i notatkach?" },
      { n: 23, title: "Jak używać Claude'a w zespole i w programach Microsoftu?" },
      { n: 24, title: "Czy Claude może sam obsługiwać cały komputer?" },
      { n: 25, title: "Jak załatwiać z Claude'em sprawy z życia: wyjazd, plan postów?" },
    ],
  },
  {
    name: "Dla zaawansowanych",
    summary: "Claude Code od zera, własna strona, agenci, API, automatyzacje i lokalne modele.",
    lessons: [
      { n: 26, title: "Co to Claude Code i czy trzeba umieć programować?" },
      { n: 27, title: "Jak zbudować stronę z Claude Code i ją opublikować?" },
      { n: 28, title: "Co to MCP i jak podłączyć kilka skrzynek naraz?" },
      { n: 29, title: "Jak pracować w Claude Code: terminal, kontekst, tryb planu?" },
      { n: 30, title: "Jak działają agenci i zespół modeli?" },
      { n: 31, title: "Jak pilnować Claude'a, który pracuje sam: uprawnienia, hooki, recenzenci?" },
      { n: 32, title: "API czy subskrypcja: kiedy potrzebny klucz i ile to kosztuje?" },
      {
        n: 33,
        title: "Git, GitHub, Docker i hosting: gdzie trzymać i uruchamiać to, co budujesz?",
      },
      { n: 34, title: "Czy można używać lokalnych modeli na własnym komputerze?" },
      { n: 35, title: "Jak zrobić automatyzacje, które działają bez ciebie?" },
      { n: 36, title: "Co zbudowałem z Claude'em i jak?" },
    ],
  },
];

export const programNote =
  "Na start wychodzą lekcje od 1 do 5, z dopiskiem „na start” na liście. Każda kolejna lekcja wychodzi osobno, po jednej, w kolejności numerów. Tytuły dalszych lekcji mogą się jeszcze zmienić. Dużą część zrobisz na darmowym planie Claude.";

export const lessonAnatomy = {
  title: "Jak wygląda jedna lekcja",
  steps: [
    {
      title: "Nagranie krok po kroku",
      text: "Jeden temat w jednym fragmencie, więc łatwo wrócić do jednej rzeczy bez przewijania całej lekcji.",
    },
    {
      title: "Klikamy razem",
      text: "Widzisz, gdzie co jest i co wpisuję. Menu Claude jest po angielsku, więc każdą nazwę od razu tłumaczę.",
    },
    {
      title: "Twoja kolej",
      text: "Zadanie na twojej sprawie, nie na wymyślonym przykładzie. Na początku dostajesz gotowe polecenie z pustymi miejscami, potem piszesz własne.",
    },
    {
      title: "Trzy pytania kontrolne",
      text: "Krótkie sprawdzenie, czy zostało w głowie. Co kilka lekcji jest większa powtórka.",
    },
  ],
};

/**
 * A plain chat next to Claude set up for you: what the course changes. Only features the course
 * teaches, each row names its lesson (research: SYNTEZA.md §5, 2026-12-19).
 */
export const compare = {
  title: "Zwykły czat a Claude ustawiony pod ciebie",
  /** Says what the table compares (Kamil 2026-12-19: without it, it was not clear what it is about). */
  // no "left/right": on a phone the rows stack (kurs.css)
  lead: "Każdy wiersz to jedna sprawa: jak wygląda w zwykłym czacie, zanim cokolwiek ustawisz, i jak wygląda, gdy w kursie raz ustawisz Claude'a pod siebie. Przy każdej lekcja, w której to robisz.",
  /** Names the row headers' column for a screen reader (the corner cell shows nothing). */
  topic: "Sprawa",
  plain: "Zwykły czat",
  setUp: "Claude ustawiony pod ciebie",
  rows: [
    {
      topic: "Kim jesteś",
      plain: "w każdej rozmowie tłumaczysz od nowa, kim jesteś i czym się zajmujesz",
      setUp: "piszesz to raz w ustawieniach i działa w każdej rozmowie",
      lessons: [2],
    },
    {
      topic: "Twoje dokumenty",
      plain: "przy każdym pytaniu wklejasz te same pliki",
      setUp: "wrzucasz je raz do projektu, razem z instrukcją, jak ich używać",
      lessons: [8],
    },
    {
      topic: "Twój styl",
      plain: "teksty brzmią ogólnie, jak od każdego",
      setUp: "Claude pisze twoim stylem, bo opisujesz go raz w projekcie albo w skillu",
      lessons: [12, 15],
    },
    {
      topic: "Poranny przegląd",
      plain: "pytasz Claude'a, kiedy sobie przypomnisz",
      setUp: "Claude sam przygotowuje raport o stałej porze, na przykład rano",
      lessons: [14],
      paid: true,
    },
  ],
  note: "Claude nadal się myli, więc sprawdzanie zostaje po twojej stronie.",
};

/**
 * "lekcja 2", "lekcje 12 i 15", "lekcja 14, plan płatny": the lesson tag of a comparison row, made
 * from lesson numbers so a renumbered program cannot leave the table pointing at the old lessons.
 */
export function lessonRef(row: { lessons: readonly number[]; paid?: boolean }): string {
  const ns = row.lessons;
  if (ns.length === 0) return "";
  const head =
    ns.length === 1
      ? `lekcja ${ns[0]}`
      : `lekcje ${ns.slice(0, -1).join(", ")} i ${ns[ns.length - 1]}`;
  return row.paid ? `${head}, plan płatny` : head;
}

export const myths = {
  title: "Zanim się zapiszesz",
  items: [
    {
      myth: "trzeba umieć programować",
      truth:
        "Nie trzeba. W lekcjach od 1 do 18 nie piszesz kodu. Do budowania własnych programów służy Claude Code, osobne narzędzie, w którym Claude pisze kod za ciebie. Uczę go w lekcjach dla zaawansowanych, najpierw w wersji dla osób, które nie programują.",
    },
    {
      myth: "najpierw trzeba kupić plan",
      truth:
        "Części 1 i 2, czyli lekcje od 1 do 12, zrobisz prawie w całości na darmowym planie. Wcześniej płatny przyda się tylko przy kilku funkcjach, na przykład przy trybie Research. Od części 3 jest potrzebny, bo Cowork działa tylko w płatnych. Przy każdej lekcji mówię, czy go potrzebujesz.",
    },
    {
      myth: "to, co wkleję, gdzieś wycieknie",
      truth:
        "Zależy od tego, co wklejasz i co ustawisz. W lekcji drugiej pokazuję przełącznik prywatności i listę rzeczy, których nie wklejasz do żadnego AI.",
    },
    {
      myth: "ChatGPT i Claude to jedno i to samo",
      truth:
        "Robią podobne rzeczy, a który jest lepszy, zależy od zadania. To, czego uczysz się tutaj o pytaniu i sprawdzaniu odpowiedzi, przyda ci się w obu.",
    },
  ],
};

export const author = {
  title: "Kto prowadzi",
  name: "Kamil Jan",
  photo: "/kamil-cv.webp",
  photoAlt: "", // decorative: the name is right next to it
  paragraphs: [
    "Buduję firmom systemy z AI. Nie mam studiów informatycznych, wszystkiego uczyłem się sam, na własnych błędach.",
    "Sam używam tego, czego uczę: mój Claude o stałych porach zbiera dla mnie nowości o AI.",
  ],
  voice: {
    title: "Lekcje prowadzi mój klon",
    text: "Lekcje, od pierwszej, prowadzi mój cyfrowy klon: głos i twarz zrobiła sztuczna inteligencja z moich nagrań. Za to, co mówi, odpowiadam ja. Darmowy film nagrałem sam. Posłuchaj darmowej części i oceń, czy słychać różnicę.",
  },
};

/** What the robot types when the reader scrolls back up and the thread runs back, eating as it goes. */
export const threadBotRewind = "cofam się i zjadam po drodze, mniam";

/** What the robot says when the reader turns back from the signup button it is dancing around. */
export const threadBotSurprise = "hej, gdzie idziesz? tutaj jest przycisk!";

/** What the robot says when the reader turns down again after it ate its way up: it rebuilds. */
export const threadBotChangedMind = "czyli jednak w dół? odbudowuję!";

/** What the robot types as the line crosses out a myth (followed by the myth itself). */
export const threadBotMyth = "przekreślam:";

/** What the robot types as the line reaches a level of the program (then its number and name). */
export const threadBotLevel = "część";

/**
 * What the robot in the corner types while the page thread draws a section (ThreadBot), by the id
 * of the section's heading. A section without a line keeps the last one.
 */
export const threadBot: Readonly<Record<string, string>> = {
  "kurs-problem": "łączę trzy miejsca, w których ludzie utykają",
  "kurs-program-h": "prowadzę przez cztery części kursu",
  "kurs-anatomy-h": "rozkładam lekcję na cztery kroki",
  "kurs-author-h": "podłączam autora kursu",
  "kurs-free-h": "zaglądam do darmowego filmu",
  "kurs-compare-h": "stawiam zwykły czat obok ustawionego",
  "kurs-myths-h": "przekreślam mity",
  "kurs-sub-h": "dokładam, co przyjdzie w subskrypcji",
  "kurs-faq-h": "zbieram pytania i odpowiedzi",
  "kurs-signup-h": "kończę w przycisku zapisu",
};

export const subscription = {
  title: "Co planuję w subskrypcji",
  items: [
    { title: "Ten kurs", text: "Na start lekcje od 1 do 5, a potem kolejne, dodawane po jednej." },
    {
      title: "Zamknięta społeczność",
      text: "Miejsce na pytania i wymianę z innymi, którzy przechodzą ten sam kurs.",
    },
    {
      title: "Kursy innych praktyków",
      text: "Prowadzą je osoby, które na co dzień robią to, czego uczą. To na razie plan: zakres i cenę podam przy starcie.",
    },
  ],
};

export const freeStart = {
  title: "Sprawdź, czy pasuje ci mój sposób uczenia",
  text: "Zanim się zapiszesz, obejrzyj darmową część na YouTube: 2 godziny 18 minut, od założenia konta do tego, jak pracuję na co dzień. Jeśli po niej wiesz, co robić dalej, to wystarczy i nic nie musisz kupować. Kurs idzie dalej: na start pięć lekcji, a potem kolejne, dodawane po jednej. Po każdej lekcji jest zadanie na twoich własnych sprawach, więc zostajesz z rzeczami, które Claude już robi za ciebie.",
  links: [
    // one link only: the coding system (/claude) is hard to follow for a beginner and pulls them
    // away from the course (Kamil 2026-12-19); the course page does not describe or link it
    // (pl.test.ts guards this)
    { label: "Obejrzyj darmowy kurs", href: FREE_FILM_URL },
  ],
};

export const faqTitle = "Pytania, które wracają najczęściej";

export const faq = [
  {
    q: "Ile to będzie kosztować?",
    a: "Cenę podam przy starcie. Plan jest taki, że to jedna subskrypcja: ten kurs, społeczność i kursy innych praktyków.",
  },
  {
    // Pro price and Cowork on paid plans only: checked 2026-12-25 on claude.com/pricing and
    // support.claude.com (~/Dane/kurs-claude/pytania-ludzi/weryfikacja-2026-12-19.md). Recheck before launch.
    q: "Czy potrzebuję płatnego Claude?",
    a: "Na start nie. Lekcje od 1 do 12 zrobisz prawie w całości na darmowym planie. Płatny przydaje się przy kilku funkcjach, na przykład przy trybie Research, czyli raporcie z wielu stron. Potrzebujesz go przy Coworku, czyli zlecaniu Claude'owi dłuższych zadań. Wtedy wystarcza plan Pro: 20 dolarów miesięcznie plus VAT (cena z 25 grudnia 2026). Płacisz za niego firmie Anthropic, która robi Claude'a, osobno od kursu. W lekcji drugiej pokazuję plany dla jednej osoby i mówię, kiedy warto dopłacić.",
  },
  {
    q: "Pro czy Max?",
    a: "Do kursu wystarcza Pro. Max ma sens dopiero wtedy, gdy na Pro regularnie brakuje ci limitu. W lekcji dziewiątej pokazuję, jak oszczędzać limit, zanim zapłacisz za wyższy plan.",
  },
  {
    q: "Który model Claude wybrać?",
    a: "To zależy od zadania. W lekcji dziewiątej pokazuję, czym różnią się modele i kiedy mocniejszy model jest wart tego, że szybciej zużywa limit.",
  },
  {
    q: "Co to jest Claude?",
    a: "Claude to asystent AI od firmy Anthropic, podobny do ChatGPT. Piszesz do niego po polsku, a on odpowiada, czyta pliki i pomaga w pracy. W lekcji pierwszej pokazuję całą mapę tego, co potrafi.",
  },
  {
    q: "Na jakim urządzeniu działa Claude?",
    a: "W przeglądarce na stronie claude.ai, w aplikacji na komputer i w aplikacji na telefon. Wszędzie logujesz się na to samo konto. Ćwiczenia w kursie robimy na komputerze.",
  },
  {
    q: "Czy wszystko jest po polsku?",
    a: "Tak, kurs jest tylko po polsku. Menu Claude nie ma polskiej wersji, więc każdą angielską nazwę od razu tłumaczę. Z Claude rozmawiasz po polsku bez problemu.",
  },
  {
    q: "Używam ChatGPT albo Gemini. Czy ten kurs jest dla mnie?",
    a: "Tak. Claude, ChatGPT i Gemini robią podobne rzeczy, a który jest lepszy, zależy od zadania. Uczę Claude, bo sam z nim pracuję. Sposób pytania i sprawdzania odpowiedzi z kursu przyda ci się w obu, a w lekcji ósmej pokazuję, jak przenieść pamięć z ChatGPT.",
  },
  {
    q: "Czy darmowy film nie wystarczy?",
    a: "Na początek wystarczy. Kurs jest dla osób, które chcą przejść każdą rzecz po kolei, na swoich przykładach, z zadaniami i powtórkami. Jeśli już zlecasz Claude zadania o stałej porze i piszesz własne skille, lekcje od 1 do 18 niewiele ci dodadzą.",
  },
  {
    q: "Kiedy kurs ruszy?",
    a: "Nie podaję daty, dopóki lekcje nie są gotowe i sprawdzone. Osoby z listy dostaną wiadomość pierwsze.",
  },
  {
    q: "Co się stanie z moim adresem e-mail?",
    a: "Najpierw dostajesz mail z podziękowaniem i linkiem. Na moją listę kursu (w usłudze Resend, razem z odpowiedziami z formularza) trafiasz dopiero po kliknięciu. Potem jedna wiadomość, gdy kurs ruszy. Jeśli zmienisz zdanie, odpisz na dowolny mail, a usunę adres.",
  },
];

/** The signup section of the page: where "sign up" links lead (#zapis). */
export const FORM_ID = "zapis";

/**
 * Every text of the page that speaks of the free film, for the time after its premiere (the texts
 * above, as they are) and before it. The page asks once (useFreeFilmOut) and takes them from here.
 */
export function filmTexts(out: boolean) {
  if (out)
    return {
      free: freeStart,
      voice: author.voice.text,
      faq,
      robot: threadBot,
      doneNext: signup.doneNext,
      doneLinks: freeStart.links,
    };
  const when = premiereLabel("pl");
  const [day] = when.split(" o ");
  return {
    free: {
      title: freeStart.title,
      text: freeStart.text.replace(
        "Zanim się zapiszesz, obejrzyj darmową część na YouTube:",
        `Darmowa część wychodzi na YouTube ${when}:`,
      ),
      links: [{ label: `Darmowy kurs wychodzi ${day}. Zapisz się na listę`, href: `#${FORM_ID}` }],
    },
    voice: author.voice.text.replace(
      "Posłuchaj darmowej części i oceń, czy słychać różnicę.",
      `Darmowa część wychodzi ${day}: posłuchasz i ocenisz, czy słychać różnicę.`,
    ),
    faq: faq.map((f) => ({
      ...f,
      a:
        f.q === "Czy darmowy film nie wystarczy?"
          ? f.a.replace("Na początek wystarczy.", `Na początek wystarczy. Wychodzi ${day}.`)
          : f.a,
    })),
    robot: { ...threadBot, "kurs-free-h": "zapowiadam darmowy film" } as typeof threadBot,
    doneNext: signup.doneNext.replace(
      "Zanim kurs ruszy, możesz zacząć od darmowej części:",
      `Darmowa część kursu wychodzi na YouTube ${when}.`,
    ),
    doneLinks: [],
  };
}

export const signup = {
  title: "Zapisz się na listę",
  text: "Dostaniesz mail z podziękowaniem i linkiem do potwierdzenia, a potem jedną wiadomość, gdy kurs ruszy. Bez newslettera.",
  nameLabel: "Imię (opcjonalnie)",
  emailLabel: "E-mail",
  goalLabel: "Do czego chcesz używać Claude przede wszystkim?",
  levelLabel: "Czy używasz już Claude? (opcjonalnie)",
  doneNext:
    "Kliknij link w mailu, a będziesz na liście. Nie widzisz maila? Zajrzyj do spamu. Zanim kurs ruszy, możesz zacząć od darmowej części:",
  sending: "Zapisuję…",
  done: "Dzięki! Sprawdź skrzynkę.",
  errors: {
    "bad-email": "To nie wygląda na adres e-mail. Sprawdź i spróbuj jeszcze raz.",
    "bad-goal": "Wybierz, do czego chcesz używać Claude.",
    "rate-limited": "Za dużo prób z tego miejsca. Spróbuj za kilka minut.",
    other: "Nie udało się zapisać. Spróbuj za chwilę albo napisz na hello@kamiljan.com.",
  },
  privacy: "Polityka prywatności",
};

/** Texts of /kurs/potwierdz, the page behind the link in the confirmation email. */
export const confirm = {
  title: "Potwierdź zapis na listę",
  text: "Jedno kliknięcie i jesteś na liście kursu. Napiszę, gdy kurs ruszy.",
  button: "Potwierdzam zapis",
  sending: "Potwierdzam…",
  doneTitle: "Jesteś na liście. Dzięki!",
  doneText:
    "Napiszę, gdy kurs ruszy, razem z ceną i datą startu. Do tego czasu nic więcej nie wyślę.",
  errors: {
    invalid: "Ten link nie działa. Skopiuj go z maila w całości albo zapisz się jeszcze raz.",
    expired: "Link wygasł po 7 dniach. Zapisz się jeszcze raz, to zajmie chwilę.",
    "rate-limited": "Za dużo prób z tego miejsca. Spróbuj za kilka minut.",
    other: "Nie udało się potwierdzić. Spróbuj za chwilę albo napisz na hello@kamiljan.com.",
  },
  back: "Wróć do strony kursu",
};

/** "3 tematy", "5 tematów": a lesson's topic count in Polish. */
export function topicsLabel(n: number): string {
  const tens = n % 100;
  const few = n % 10 >= 2 && n % 10 <= 4 && (tens < 12 || tens > 14);
  return `${n} ${n === 1 ? "temat" : few ? "tematy" : "tematów"}`;
}

/** Totals shown on the page, counted from the data so they never drift from the program. */
export function programTotals(ls: Level[] = levels) {
  const lessons = ls.flatMap((l) => l.lessons);
  return { lessons: lessons.length, films: lessons.reduce((s, l) => s + l.films.length, 0) };
}

/** All lessons in the plan: the four parts plus the groups recorded later. */
export function plannedLessons(ls: Level[] = levels, lt: LaterEdition[] = later): number {
  return (
    ls.reduce((s, l) => s + l.lessons.length, 0) + lt.reduce((s, e) => s + e.lessons.length, 0)
  );
}

/** The search and share description of /kurs: its numbers come from the program, not by hand. */
export function metaDescription(ls: Level[] = levels): string {
  return `Kurs Claude po polsku, od pierwszej rozmowy do zadań, które Claude robi sam: na start ${START_LESSONS} lekcji, potem kolejne po jednej, ${plannedLessons(ls)} w planie, i zadanie na Twoich sprawach po każdej lekcji. Nie musisz umieć programować. Kurs w przygotowaniu, zapisz się na listę.`;
}

/** under a row of cards that swipes sideways on a phone (SwipeDots) */
export const swipeLabel = "przesuń w bok";

/**
 * Hero intro: a short session that "builds" the page, then docks into the hero as a terminal that
 * keeps typing. Timing lives in src/lib/kursIntro.ts; this is only the text. `tools` = how many
 * tool calls an agent ticks through before it reports done (sets the pace, not a real count).
 */
export const intro = {
  bar: "kamiljan.com · sesja",
  welcome: "Kurs Claude · edycja 1",
  cwd: "~/kurs-claude",
  prompt: "zbuduj kurs Claude od zera",
  plan: "Składam kurs: 4 agenty pracują równolegle.",
  agents: [
    { name: "Program", note: "na start 5 lekcji, potem po jednej", tools: 6 },
    { name: "Nagrania", note: "krok po kroku", tools: 9 },
    { name: "Zadania", note: "po każdej lekcji", tools: 5 },
    { name: "Zapisy", note: "lista oczekujących", tools: 3 },
  ],
  verbs: ["Układam program", "Składam lekcje", "Piszę zadania", "Sprawdzam całość"],
  done: "Gotowe. Ten terminal zostaje na stronie.",
  agentsDone: "agenty skończyły",
  docking: "Zwijam sesję do strony…",
  // each command builds its part of the hero when its output prints (kurs.css [data-built])
  heroLines: [
    { cmd: "napisz nagłówek", out: "obietnica kursu na górze strony", builds: "title" },
    {
      cmd: "dodaj konkrety",
      out: "na start 5 lekcji · 36 lekcji w planie · zadanie po każdej lekcji",
      builds: "facts",
    },
    { cmd: "dodaj zapis", out: "lista oczekujących: przycisk gotowy", builds: "actions" },
  ],
  skip: "pomiń animację",
  /** a touch screen has no Esc: a swipe skips the intro there (kurs.tsx, touchmove) */
  skipTouch: "przesuń, żeby pominąć animację",
  // the lens over the hero headline (HeroXray): what is under the finished page
  xrayHint: "najedź kursorem na tę część strony: pod spodem są polecenia, które ją zbudowały",
  /** on a touch screen the badge is a switch: on, a held finger drags the x-ray lens (a tap moves it too) */
  xrayTouchOn:
    "włącz rentgen, przytrzymaj palec na górze strony i przesuwaj: pod spodem są polecenia, które ją zbudowały",
  xrayTouchOff: "wyłącz rentgen",

  /** the game under the lens (lib/lensGame); {n} and {total} are filled in */
  lensGame: {
    start: "znajdź {total} robaków, złap je i zobacz, co się stanie",
    count: "złapane bugi: {n} z {total}",
    win: "wszystkie bugi złapane. Testy zielone, można wdrażać",
  },
  agentDone: "gotowe",
  agentWaiting: "czeka",
  toolsUnit: "narzędzi",
  tokensUnit: "tokenów",
  locale: "pl-PL",
};

/**
 * Short labels over the section headings, in page order (point 13, after automation.cetuspro.com):
 * the page numbers them 01, 02… so a reader sees where they are. Order here = order on the page.
 */
export const sectionLabels = {
  problem: "Problem",
  author: "Kto prowadzi",
  free: "Za darmo",
  anatomy: "Jedna lekcja",
  program: "Program",
  compare: "Co się zmienia",
  myths: "Wątpliwości",
  subscription: "Subskrypcja",
  faq: "Pytania",
  signup: "Zapis",
} as const;

export type SectionKey = keyof typeof sectionLabels;

/** "01" for the first section, "10" for the tenth. */
export function sectionNumber(key: SectionKey): string {
  return String(Object.keys(sectionLabels).indexOf(key) + 1).padStart(2, "0");
}
