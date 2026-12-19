// Content of the /kurs landing (paid Claude course, waitlist). Data, not code: copy changes go here.
// Sources: course plan ~/Dane/kurs-claude/films.json (lessons -> short films), "STRUKTURA EDYCJI 1 v2"
// (outcomes, myths, levels), "PLAN EDYCJI v2 - wg pytań ludzi" (editions 2-3), free YouTube course
// transcript (community, subscription, author facts). The edition plan is still a proposal: the page
// says so. FAQ order and the hero lead follow what people ask most in Polish
// (Obsidian: Kurs Claude - edycja 1/materialy/pytania-ludzi, ranking of 2026-12-19).

export type Lesson = {
  n: number;
  title: string;
  /** "Po lekcji umiesz…" from the edition structure. */
  outcome: string;
  /** Short films of the lesson, one thing per film. */
  films: string[];
  /** Myth the lesson takes apart, when it has one. */
  myth?: string;
};

export type Level = {
  /** The part's number, as lesson 1 counts them on its board (1..4). */
  step: number;
  name: string;
  /** The name on the stairs drawing, one short line. */
  short: string;
  summary: string;
  lessons: Lesson[];
};

export type LaterEdition = { name: string; short: string; lessons: number; topics: string[] };

export const CTA = "Zapisz się na listę";

/** Shown near the top in both languages: the site has an English toggle and browsers translate pages. */
export const polishOnly = {
  pl: "Kurs jest nagrany tylko po polsku.",
  /** Shown only when the site runs in English (header toggle or an English browser). */
  en: {
    title: "This course is available in Polish only",
    text: "Every lesson and video is recorded in Polish. The page below stays in Polish; if your browser translates it, the course itself is still in Polish.",
  },
};

export const hero = {
  /** Which edition and version of the course the page describes. */
  edition: "Edycja 1 · wersja 1.0",
  title: "Claude od zera",
  titleMarked: "do pracy za ciebie",
  lead: "Pełny kurs po polsku, krok po kroku: od pierwszej rozmowy do zadań, które Claude robi sam, kiedy ciebie nie ma. Nie musisz umieć programować ani kupować planu na start.",
  facts: ["18 lekcji", "61 krótkich nagrań", "zadanie po każdej lekcji"],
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
    short: "Start",
    summary: "Konto, dobre polecenia, pisma, fakty, pliki, małe narzędzia, pamięć i limity.",
    lessons: [
      {
        n: 1,
        title: "Wprowadzenie i mapa możliwości",
        outcome: "zadać pierwsze pytanie i wybrać trzy rzeczy, których chcesz się nauczyć",
        films: ["Kim jestem i czym jest Claude", "Mapa możliwości", "Jak działa ten kurs"],
        myth: "pisanie z czatem to już umiejętność AI",
      },
      {
        n: 2,
        title: "Konto, ustawienia, prywatność i gdzie działa Claude",
        outcome: "założyć konto, wybrać plan, ustawić prywatność i wpisać opis siebie",
        films: [
          "Konto i aplikacje",
          "Ile to kosztuje i który plan",
          "Prywatność: co ustawić i czego nie wklejać",
          "Opis „kim jestem”",
        ],
        myth: "rozmowy są prywatne z automatu",
      },
      {
        n: 3,
        title: "Jak pytać, żeby dostać dobrą odpowiedź",
        outcome: "napisać polecenie z trzech części",
        films: [
          "Szablon dobrego polecenia",
          "Cztery zasady lepszych poleceń",
          "Rozmowa zamiast jednego strzału",
        ],
        myth: "są magiczne słowa",
      },
      {
        n: 4,
        title: "Pisma, zdjęcia i PDF-y",
        outcome: "odczytać pismo i umowę ze zdjęcia razem z terminami",
        films: ["Pismo ze zdjęcia", "Umowa i długi PDF", "Twoja kolej: pismo albo umowa"],
        myth: "na tej odpowiedzi oprę decyzję",
      },
      {
        n: 5,
        title: "Szukanie, Research i sprawdzanie faktów",
        outcome: "sprawdzić źródło w dwie minuty",
        films: [
          "Skąd się bierze zmyślanie",
          "Jak sprawdzić źródło",
          "Research: raport z wielu stron",
          "Twoja kolej: sprawdź jedną rzecz",
        ],
        myth: "brzmi pewnie, więc to prawda",
      },
      {
        n: 6,
        title: "Excel, Word i prezentacje",
        outcome: "zrobić prawdziwy plik i go sprawdzić",
        films: ["Excel z bałaganu", "Word i prezentacja", "Twoja kolej: twój plik"],
        myth: "AI liczy bezbłędnie",
      },
      {
        n: 7,
        title: "Małe narzędzia i artefakty",
        outcome: "zbudować proste narzędzie i wiedzieć, kiedy możesz je udostępnić linkiem",
        films: [
          "Twoje pierwsze narzędzie",
          "Quiz i udostępnianie",
          "Narzędzie z Claude'em w środku",
        ],
        myth: "do aplikacji trzeba programisty",
      },
      {
        n: 8,
        title: "Projekty, instrukcje i pamięć",
        outcome: "założyć projekt z własną instrukcją",
        films: [
          "Zakładamy projekt",
          "Instrukcja projektu",
          "Pamięć",
          "Import z ChatGPT i twoja kolej",
        ],
        myth: "Claude uczy się z moich rozmów",
      },
      {
        n: 9,
        title: "Modele, wysiłek i limity",
        outcome: "dobrać model, oszczędzać limit i wiedzieć, gdzie szukać pomocy",
        films: ["Jak działa limit", "Modele i pięć nawyków", "Twoja kolej: twój limit"],
        myth: "droższy plan to mądrzejszy Claude",
      },
    ],
  },
  {
    step: 2,
    name: "Twoje aplikacje",
    short: "Aplikacje",
    summary:
      "Poczta, kalendarz, dysk i inne aplikacje podpięte do Claude, plus twój własny styl pisania.",
    lessons: [
      {
        n: 10,
        title: "Poczta, kalendarz i dysk",
        outcome: "podłączyć Google i bezpiecznie pytać o pocztę",
        films: [
          "Podłączamy pocztę, kalendarz i dysk",
          "Poczta: lista i szkic odpowiedzi",
          "Kalendarz i dysk",
          "Bezpieczeństwo i twoje zasady",
        ],
        myth: "konektor widzi tylko to, o co pytam",
      },
      {
        n: 11,
        title: "Inne aplikacje (konektory)",
        outcome: "podłączyć aplikację z katalogu",
        films: ["Katalog aplikacji", "Claude działa w aplikacji", "Bezpieczeństwo i twoja kolej"],
      },
      {
        n: 12,
        title: "Claude pisze twoim stylem",
        outcome: "zapisać opis własnego stylu pisania",
        films: ["Opis twojego stylu", "Test i zapis stylu", "Twoja kolej: twój styl"],
        myth: "AI zawsze pisze jak AI",
      },
    ],
  },
  {
    step: 3,
    name: "Claude robi pracę sam",
    short: "Claude sam",
    summary:
      "Zlecenia, zadania o stałej porze, zapisane sposoby pracy (skille), dostęp do folderów i notatek.",
    lessons: [
      {
        n: 13,
        title: "Cowork: co zlecać i jak",
        outcome: "zlecić dłuższe zadanie i odebrać wynik",
        films: [
          "Czym jest Cowork",
          "Pierwsze zlecenie i odbiór",
          "Bezpieczeństwo w Coworku",
          "Twoja kolej: twoje zlecenie",
        ],
        myth: "jak zlecę, to nie muszę sprawdzać",
      },
      {
        n: 14,
        title: "Poranny raport, czyli zadanie zaplanowane",
        outcome: "ustawić zadanie, które Claude robi sam o stałej porze",
        films: ["Polecenie na poranny raport", "Harmonogram i test", "Twoja kolej: twój raport"],
      },
      {
        n: 15,
        title: "Skill i pluginy",
        outcome: "zapisać własny skill",
        films: [
          "Czym jest skill",
          "Twój własny skill",
          "Pluginy i bezpieczeństwo",
          "Twoja kolej: twój skill",
        ],
      },
      {
        n: 16,
        title: "Desktop Commander i Obsidian",
        outcome: "dać Claude'owi bezpieczny dostęp do folderu i notatek",
        films: [
          "Desktop Commander: Claude na twoich plikach",
          "Obsidian jako pamięć",
          "Twoja kolej: porządek w folderze",
        ],
      },
    ],
  },
  {
    step: 4,
    name: "Co dalej i jak na tym zarobić",
    short: "Co dalej",
    summary:
      "Co jeszcze potrafi Claude poza tym zestawem i jak z tego, co umiesz, zrobić usługę albo usprawnienie, które ktoś doceni.",
    lessons: [
      {
        n: 17,
        title: "Co jeszcze potrafi Claude",
        outcome: "wybrać jedną lub dwie rzeczy, w które pójdziesz dalej",
        films: [
          "Co jeszcze potrafi Claude na co dzień",
          "Spotkania, Office i przeglądarka",
          "Dla tych, którzy chcą iść dalej",
          "Jak to wygląda u mnie i twoja lista",
        ],
        myth: "Claude robi obrazki",
      },
      {
        n: 18,
        title: "Od zestawu do usługi. Podsumowanie kursu",
        outcome: "opisać jedną rzecz, którą umiesz zrobić z Claude, jako usługę",
        films: [
          "Twój zestaw i gdzie jest wartość",
          "Opis jednej rzeczy i pierwsza wiadomość",
          "Twoja kolej i koniec kursu",
        ],
      },
    ],
  },
];

export const later: LaterEdition[] = [
  {
    name: "Edycja 2: szerzej, dalej bez programowania",
    short: "szerzej",
    lessons: 9,
    topics: [
      "rozmowa głosem i dyktowanie po polsku",
      "nauka z Claude'em",
      "grafika i Canva",
      "spotkania",
      "praca w zespole i Claude wbudowany w Excela, Worda i PowerPointa",
      "przeglądarka",
      "sprawy z życia: wyjazdy i posty",
      "Claude Code bez programowania",
      "pierwsza własna strona",
    ],
  },
  {
    name: "Edycja 3: ścieżka zaawansowana",
    short: "zaawansowane",
    lessons: 9,
    topics: [
      "MCP",
      "Claude Code dla zaawansowanych",
      "agenci",
      "hooki i uprawnienia",
      "API i klucze",
      "GitHub, Docker i hosting",
      "lokalne modele",
      "automatyzacje",
      "studia przypadków",
    ],
  },
];

export const programNote =
  "To plan pierwszej edycji. Kolejność i tytuły mogą się jeszcze zmienić, zanim kurs ruszy, a kolejne edycje są na razie propozycją. Dużą część zrobisz na darmowym planie Claude.";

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
  /** Names the row headers' column for a screen reader (the corner cell shows nothing). */
  topic: "Sprawa",
  plain: "Zwykły czat",
  setUp: "Claude ustawiony pod ciebie",
  rows: [
    {
      topic: "Kim jesteś",
      plain: "tłumaczysz od nowa w każdej rozmowie",
      setUp: "opis w ustawieniach działa w każdej rozmowie",
      lessons: [2],
    },
    {
      topic: "Twoje dokumenty",
      plain: "wklejasz za każdym razem",
      setUp: "leżą w projekcie razem z instrukcją",
      lessons: [8],
    },
    {
      topic: "Twój styl",
      plain: "tekst brzmi jak od każdego",
      setUp: "opis stylu w projekcie albo skillu",
      lessons: [12, 15],
    },
    {
      topic: "Poranny przegląd",
      plain: "pytasz, kiedy sobie przypomnisz",
      setUp: "zadanie o stałej porze przygotowuje raport",
      lessons: [14],
      paid: true,
    },
  ],
  note: "Wszystko to ustawiasz sam w kursie, krok po kroku. Claude nadal się myli, więc sprawdzanie zostaje po twojej stronie.",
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
        "Nie trzeba. W pierwszej edycji nie piszesz kodu. Do budowania własnych programów służy Claude Code, osobne narzędzie, w którym Claude pisze kod za ciebie. Uczę go w kolejnych edycjach, najpierw w wersji dla osób, które nie programują.",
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
    "Sam używam tego, czego uczę. Mój Claude o stałych porach sprawdza biblioteki pod kątem luk, przegląda zmiany w kodzie i zbiera nowości o AI. Cały ten system pokazuję za darmo na kamiljan.com/claude, więc możesz zobaczyć, jak to wygląda, zanim się zapiszesz.",
  ],
  voice: {
    title: "Mój głos, sklonowany",
    text: "Wstęp i koniec każdej lekcji nagrywam sam, przed kamerą. Pokazy na ekranie i rysunki czyta mój klon głosu. Posłuchaj darmowej części i oceń, czy słychać różnicę.",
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

/** The bar on the hero drawing: it answers the terminal's last command (Stairs). */
export const stairsBar = {
  cmd: "narysuj drogę od zera",
  drawing: "rysuję…",
  done: "gotowe",
};

export const subscription = {
  title: "Co planuję w subskrypcji",
  items: [
    { title: "Ten kurs", text: "18 lekcji pierwszej edycji, a potem kolejne edycje." },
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

/** The free course on YouTube: one link for the page and the confirmation email. */
export const FREE_FILM_URL = "https://youtu.be/LaEbM3B53w4";

export const freeStart = {
  title: "Sprawdź, czy pasuje ci mój sposób uczenia",
  text: "Zanim się zapiszesz, obejrzyj darmową część na YouTube: 2 godziny 18 minut, od założenia konta do tego, jak pracuję na co dzień. Jeśli po niej wiesz, co robić dalej, to wystarczy i nic nie musisz kupować. Kurs idzie dalej: 18 lekcji i 61 krótkich nagrań, a po każdej lekcji zadanie na twoich własnych sprawach, więc kończysz z rzeczami, które Claude już robi za ciebie.",
  links: [
    { label: "Obejrzyj darmowy kurs", href: FREE_FILM_URL },
    { label: "Mój system pracy z Claude", href: "/claude" },
  ],
};

export const faqTitle = "Pytania, które wracają najczęściej";

export const faq = [
  {
    q: "Ile to będzie kosztować?",
    a: "Cenę podam przy starcie. Plan jest taki, że to jedna subskrypcja: ten kurs, społeczność i kursy innych praktyków.",
  },
  {
    // Pro price and Cowork on paid plans only: checked 2026-12-19 on claude.com/pricing and
    // support.claude.com (~/Dane/kurs-claude/pytania-ludzi/weryfikacja-2026-12-19.md). Recheck before launch.
    q: "Czy potrzebuję płatnego Claude?",
    a: "Na start nie. Lekcje od 1 do 12 zrobisz prawie w całości na darmowym planie. Płatny przydaje się przy kilku funkcjach, na przykład przy trybie Research, czyli raporcie z wielu stron. Potrzebujesz go przy Coworku, czyli zlecaniu Claude'owi dłuższych zadań. Wtedy wystarcza plan Pro: 20 dolarów miesięcznie plus VAT. Płacisz za niego firmie Anthropic, która robi Claude'a, osobno od kursu. W lekcji drugiej pokazuję plany dla jednej osoby i mówię, kiedy warto dopłacić.",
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
    a: "Tak, kurs jest nagrany tylko po polsku. Menu Claude nie ma polskiej wersji, więc każdą angielską nazwę od razu tłumaczę. Z Claude rozmawiasz po polsku bez problemu.",
  },
  {
    q: "Używam ChatGPT albo Gemini. Czy ten kurs jest dla mnie?",
    a: "Tak. Claude, ChatGPT i Gemini robią podobne rzeczy, a który jest lepszy, zależy od zadania. Uczę Claude, bo sam z nim pracuję. Sposób pytania i sprawdzania odpowiedzi z kursu przyda ci się w obu, a w lekcji ósmej pokazuję, jak przenieść pamięć z ChatGPT.",
  },
  {
    q: "Czy darmowy film nie wystarczy?",
    a: "Na początek wystarczy. Kurs jest dla osób, które chcą przejść każdą rzecz po kolei, na swoich przykładach, z zadaniami i powtórkami. Jeśli już zlecasz Claude zadania o stałej porze i piszesz własne skille, pierwsza edycja niewiele ci doda.",
  },
  {
    q: "Kiedy kurs ruszy?",
    a: "Nie podaję daty, dopóki lekcje nie są nagrane i sprawdzone. Osoby z listy dostaną wiadomość pierwsze.",
  },
  {
    q: "Co się stanie z moim adresem e-mail?",
    a: "Najpierw dostajesz mail z podziękowaniem i linkiem. Na moją listę kursu (w usłudze Resend, razem z odpowiedziami z formularza) trafiasz dopiero po kliknięciu. Potem jedna wiadomość, gdy kurs ruszy. Jeśli zmienisz zdanie, odpisz na dowolny mail, a usunę adres.",
  },
];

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

/** The search and share description of /kurs: its numbers come from the program, not by hand. */
export function metaDescription(ls: Level[] = levels): string {
  const t = programTotals(ls);
  return `Pełny kurs Claude po polsku, od pierwszej rozmowy do zadań, które Claude robi sam: ${t.lessons} lekcji, ${t.films} krótkich nagrań i zadanie na Twoich sprawach po każdej lekcji. Nie musisz umieć programować. Kurs w przygotowaniu, zapisz się na listę.`;
}

/**
 * Hero intro: a short session that "builds" the page, then docks into the hero as a terminal that
 * keeps typing. Timing lives in src/lib/kursIntro.ts; this is only the text. `tools` = how many
 * tool calls an agent ticks through before it reports done (sets the pace, not a real count).
 */
/** under a row of cards that swipes sideways on a phone (SwipeDots) */
export const swipeLabel = "przesuń w bok";

export const intro = {
  bar: "kamiljan.com · sesja",
  welcome: "Kurs Claude · edycja 1",
  cwd: "~/kurs-claude",
  prompt: "zbuduj kurs Claude od zera",
  plan: "Składam kurs: 4 agenty pracują równolegle.",
  agents: [
    { name: "Program", note: "18 lekcji, 4 części", tools: 6 },
    { name: "Nagrania", note: "krok po kroku", tools: 9 },
    { name: "Zadania", note: "po każdej lekcji", tools: 5 },
    { name: "Zapisy", note: "lista oczekujących", tools: 3 },
  ],
  verbs: ["Układam program", "Nagrywam lekcje", "Piszę zadania", "Sprawdzam całość"],
  done: "Gotowe. Ten terminal zostaje na stronie.",
  agentsDone: "agenty skończyły",
  docking: "Zwijam sesję do strony…",
  // each command builds its part of the hero when its output prints (kurs.css [data-built])
  heroLines: [
    { cmd: "napisz nagłówek", out: "obietnica kursu na górze strony", builds: "title" },
    {
      cmd: "dodaj konkrety",
      out: "18 lekcji · 61 krótkich nagrań · zadanie po każdej lekcji",
      builds: "facts",
    },
    { cmd: "dodaj zapis", out: "lista oczekujących: przycisk gotowy", builds: "actions" },
    {
      cmd: "narysuj drogę od zera",
      out: "rozmowa → aplikacje → Claude pracuje sam",
      builds: "stairs",
    },
  ],
  skip: "pomiń animację",
  /** a touch screen has no Esc: a swipe skips the intro there (kurs.tsx, touchmove) */
  skipTouch: "przesuń, żeby pominąć animację",
  // the lens over the hero headline (HeroXray): what is under the finished page
  xrayHint: "najedź kursorem na tę część strony: pod spodem są polecenia, które ją zbudowały",
  /** on a touch screen the badge is a switch: on, a finger moves the x-ray lens */
  xrayTouchOn:
    "włącz rentgen i przesuń palcem po górze strony: pod spodem są polecenia, które ją zbudowały",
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
