import { type Service } from "./services";

/**
 * The four services about AI itself, in Polish (order of Kamil, 2026-12-25): training, a set-up made
 * to measure, an own model, content engines. The English twin is aiServices.en.ts; aiServices.test.ts
 * holds the two in step.
 *
 * Two rules, both tested there:
 * - no figures about money and no promise of a time: nobody knows them before a talk (Kamil, 25.12);
 * - `proof` names only what he runs himself. No company has bought one of these four yet, so no
 *   sentence may sound as if one had.
 */
export const AI_SERVICES_PL: Service[] = [
  {
    slug: "szkolenia-ai-dla-firm",
    navLabel: "Szkolenia z AI",
    metaTitle: "Szkolenia z AI dla firm, na miejscu i online | Kamil Jan",
    metaDescription:
      "Uczę zespoły pracy z AI na ich własnych zadaniach, w siedzibie firmy albo online. Program powstaje po rozmowie o tym, co Twoi ludzie robią na co dzień.",
    eyebrow: "SZKOLENIA Z AI DLA FIRM",
    h1: "Twój zespół uczy się AI na własnej pracy",
    lead: "Ktoś u Ciebie pewnie już wkleja maile i oferty do ChatGPT, tylko nikt nie ustalił, co wolno i jak sprawdzać wynik. Przyjeżdżam do firmy albo prowadzę szkolenie online. Ćwiczymy na zadaniach, które Twoi ludzie mają na biurkach w tym tygodniu.",
    micro: ["U Was w firmie albo online", "Na Waszych zadaniach", "Bez programowania"],
    problemsEyebrow: "ZNASZ TO?",
    problemsTitle: "Po czym widać, że szkolenie się przyda",
    problemsLead: "Wystarczy jedna z tych sytuacji, żeby warto było porozmawiać.",
    problems: [
      {
        tag: "Wiedza",
        title: "Każdy używa AI po swojemu",
        body: "Jedna osoba ma płatny plan, druga darmowy, trzecia nie przyznaje się, że w ogóle korzysta. Dobrych sposobów nikt nie przekazuje dalej, więc każdy odkrywa je od nowa.",
      },
      {
        tag: "Ryzyko",
        title: "Nie wiadomo, co wolno wkleić",
        body: "Umowa klienta, lista płac, reklamacja z nazwiskiem. Bez ustalonej zasady jedni wklejają wszystko, a drudzy boją się wkleić cokolwiek.",
      },
      {
        tag: "Efektywność",
        title: "Odpowiedź brzmi dobrze i jest błędna",
        body: "AI podaje zmyśloną kwotę tym samym pewnym tonem co prawdziwą. Kto nie umie tego wyłapać, wysyła ją dalej pod własnym nazwiskiem.",
      },
    ],
    answerEyebrow: "JAK TO WYGLĄDA",
    answerTitle: "Program powstaje z Waszych zadań",
    answerLead: "Zanim cokolwiek pokażę, pytam, czym zespół zajmuje się od poniedziałku do piątku.",
    points: [
      {
        title: "Najpierw zbieram przykłady",
        body: "Mail, na który trudno odpisać. Raport, który ktoś składa co tydzień. Oferta pisana od zera. Z takich rzeczy układam ćwiczenia.",
      },
      {
        title: "Na miejscu albo online",
        body: "Przyjeżdżam i siadamy przy Waszych komputerach albo łączymy się na wideo i każdy ćwiczy u siebie. Większą grupę dzielę według tego, co kto robi.",
      },
      {
        title: "Każdy ćwiczy sam",
        body: "Uczestnik pisze polecenie, dostaje odpowiedź, sprawdza ją i poprawia. Po drodze pokazuję, skąd biorą się zmyślenia i jak je wyłapać.",
      },
      {
        title: "Kartka zasad dla całej firmy",
        body: "Spisujemy razem, co wolno wkleić do AI, czego nie wolno i kto czyta wynik, zanim zobaczy go klient. Kartka zostaje u Was razem z poleceniami, które zespół sam sprawdził.",
      },
      {
        title: "Programy, które już macie",
        body: "Zaczynamy od tego, z czego firma korzysta. Sam na co dzień pracuję z Claude, asystentem podobnym do ChatGPT. Przy innym programie najpierw przechodzę Wasze ćwiczenia sam i sprawdzam, czy da się je w nim zrobić.",
      },
    ],
    proof: {
      eyebrow: "ZANIM NAPISZESZ",
      title: "Sprawdź, jak tłumaczę",
      body: "Z AI robię kod, artykuły i filmy. To, czego się przy tym nauczyłem, opisuję za darmo: w poradniku „Claude od zera”, od założenia konta do zleceń o stałej porze, i w słowniczku trudnych słów. Zajrzyj tam i oceń, czy taki sposób pasuje do Twoich ludzi.",
      links: [
        { label: "Poradnik „Claude od zera”", href: "/blog/claude-od-zera-darmowy-kurs" },
        { label: "Słowniczek AI", href: "/slowniczek" },
      ],
    },
    notFor: {
      title: "Kiedy odradzam szkolenie",
      items: [
        {
          title: "Potrzebny jest egzamin albo akredytacja",
          body: "Uczę pracy przy zadaniach. Kursu z państwowym certyfikatem nie prowadzę.",
        },
        {
          title: "Nikt nie ma czasu ćwiczyć po szkoleniu",
          body: "Bez kilku prób na własnych zadaniach większość wiedzy szybko ucieka.",
        },
        {
          title: "Chodzi o obsługę nowego systemu",
          body: "Naukę systemu, który dla Was buduję, prowadzę w ramach usługi „Wdrożenie systemu”.",
        },
        {
          title: "Firma nie zdecydowała, czy wolno używać AI",
          body: "Najpierw ta decyzja, potem szkolenie. Inaczej ludzie nauczą się czegoś, czego nie mogą używać.",
        },
      ],
    },
    collab: {
      cta: "Zapytaj o szkolenie",
      processTitle: "Jak wygląda współpraca",
      processLead: "Zaczyna się od formularza na dole tej strony.",
      steps: [
        {
          meta: "Formularz",
          title: "Piszesz, kogo uczymy",
          body: "Miejsce, liczba osób, programy i to, co zespół ma umieć. Resztę ustalamy w rozmowie.",
        },
        {
          meta: "Rozmowa",
          title: "Układamy program",
          body: "Przechodzimy przez zadania zespołu i wybieramy te, przy których AI się przyda. Dostajesz program na piśmie, zanim zdecydujesz.",
        },
        {
          meta: "Szkolenie",
          title: "Ćwiczymy na Waszych przykładach",
          body: "Zostają u Was polecenia, które zadziałały, i spisane zasady.",
        },
        {
          meta: "Po szkoleniu",
          title: "Wracamy do pytań",
          body: "Najwięcej pytań pojawia się przy pierwszej samodzielnej pracy. Z góry ustalamy, jak i gdzie na nie odpowiadam.",
        },
      ],
      midTitle: "Masz już w głowie zadanie, od którego warto zacząć?",
      finalTitle: "Napisz, kogo chcesz przeszkolić",
      finalLead:
        "Kilka pytań do zaznaczenia i jedno otwarte. Dzięki nim przyjdę na rozmowę przygotowany.",
      finalNote: "Formularz do niczego nie zobowiązuje.",
    },
    faqTitle: "Pytania przed szkoleniem",
    ownFaqOnly: true,
    faq: [
      {
        q: "Ile kosztuje szkolenie z AI?",
        a: "Zależy od liczby osób, miejsca i tego, ile przygotowania wymagają Wasze zadania. Bez tych odpowiedzi każda kwota byłaby zgadywaniem. Wypełnij formularz, a wrócę z pytaniami albo z propozycją.",
      },
      {
        q: "Czy trzeba umieć programować?",
        a: "Nie. Wystarczy, że ktoś swobodnie korzysta z poczty i przeglądarki.",
      },
      {
        q: "Co z danymi firmy podczas ćwiczeń?",
        a: "Przed szkoleniem ustalamy, które przykłady wolno pokazać programowi AI. Nazwiska i kwoty zamieniamy na zmyślone. Pierwsze ćwiczenie to ustawienia prywatności w programie, którego używacie.",
      },
      {
        q: "Czym to się różni od wdrożenia systemu?",
        a: "Tam uczę ludzi obsługi systemu, który dla Was powstał. Tutaj uczę pracy z gotowymi programami AI przy zwykłych zadaniach: mailach, ofertach, raportach.",
      },
    ],
  },

  {
    slug: "system-ai-na-miare",
    navLabel: "System AI na miarę",
    metaTitle: "System AI na miarę: skille, hooki, pamięć | Kamil Jan",
    metaDescription:
      "Ustawiam AI tak, żeby znała zasady Twojej firmy, pamiętała ustalenia i pytała człowieka przed ważnym krokiem. Tak samo pracuje mój otwarty system Higher Mind.",
    eyebrow: "SYSTEM AI NA MIARĘ",
    h1: "AI, która pracuje według zasad Twojej firmy",
    lead: "Pewnie tłumaczysz AI to samo co wczoraj: kim jesteś, jak piszesz do klientów, czego nie wolno obiecać. Ustawiam ją tak, żeby miała to zapisane, pilnowała ważnych zasad i zatrzymywała się tam, gdzie decyduje człowiek.",
    micro: ["Zna Wasze zasady", "Pamięta ustalenia", "Pyta przed ważnym krokiem"],
    problemsEyebrow: "ZNASZ TO?",
    problemsTitle: "Czego brakuje zwykłemu oknu czatu",
    problemsLead: "Sam program jest dobry. Brakuje mu tego, co wie Twoja firma.",
    problems: [
      {
        tag: "Wiedza",
        title: "Nowa rozmowa zaczyna się od zera",
        body: "Wklejasz te same wyjaśnienia co wczoraj. Gdy o jednym zapomnisz, dostajesz tekst do poprawy i nawet nie wiesz, skąd wziął się błąd.",
      },
      {
        tag: "Ryzyko",
        title: "Zakaz w poleceniu działa do czasu",
        body: "Prosisz, żeby AI nie obiecywała terminów. Zwykle słucha, a w długiej rozmowie potrafi o tym zapomnieć, bo prośba jest dla niej jednym zdaniem z wielu.",
      },
      {
        tag: "Zespół",
        title: "Dobre polecenia zna jedna osoba",
        body: "Ktoś w firmie ma świetne polecenia we własnych notatkach. Reszta o nich nie wie, a podczas jego urlopu wracacie do pracy ręcznej.",
      },
    ],
    answerEyebrow: "Z CZEGO TO SIĘ SKŁADA",
    answerTitle: "Skille, hooki, uprawnienia, pamięć i podsystemy",
    answerLead:
      "Pięć słów, które brzmią technicznie, a oznaczają proste rzeczy. Na początek często wystarczą dwie z nich.",
    points: [
      {
        title: "Skill, czyli spisana umiejętność",
        body: "Instrukcja, którą AI otwiera sama, gdy trafia na dane zadanie. Na przykład: co musi zawierać Wasza oferta i w jakiej kolejności. Piszemy ją raz, a korzysta z niej cały zespół.",
      },
      {
        title: "Hook, czyli automatyczna kontrola",
        body: "Mały program, który uruchamia się sam w wybranej chwili, na przykład tuż przed wysłaniem maila. Sprawdza warunek i potrafi zatrzymać krok, także wtedy, gdy AI zapomni o poleceniu.",
      },
      {
        title: "Uprawnienia",
        body: "Lista rzeczy, które AI robi sama, o które musi zapytać i których nie dotyka. Może na przykład czytać zamówienia, a zmianę w zamówieniu tylko zaproponować.",
      },
      {
        title: "Pamięć",
        body: "Notatki, do których AI wraca w następnej rozmowie: decyzje, ustalenia, Wasze słownictwo. Leżą w zwykłych plikach, więc możesz je przeczytać i poprawić.",
      },
      {
        title: "Podsystem, czyli kilka części w jednym przebiegu",
        body: "Jeden agent, czyli AI z konkretnym zadaniem, przygotowuje ofertę. Drugi szuka w niej błędów. Człowiek czyta i zatwierdza.",
      },
    ],
    proof: {
      eyebrow: "CO DZIAŁA U MNIE",
      title: "Higher Mind, mój własny system",
      body: "Higher Mind pilnuje agentów AI, którzy piszą mi kod. Ma skille, hooki, pamięć i osobnych recenzentów, a cały jest otwarty, więc możesz zajrzeć do środka. Na jego stronie opisałem też, co nie zadziałało i gdzie kończy się jego sens. Twój nie musi być tak rozbudowany: składam go z tego, co przyda się w Twojej pracy.",
      links: [
        { label: "Jak działa Higher Mind", href: "/claude" },
        { label: "Kod na GitHubie", href: "https://github.com/kamiljan11/coding-higher-mind" },
      ],
    },
    notFor: {
      title: "Kiedy to nie ma sensu",
      items: [
        {
          title: "Używasz AI kilka razy w miesiącu",
          body: "Wystarczy plik z zapisanymi poleceniami. Taki plik zrobisz bez mojej pomocy.",
        },
        {
          title: "Każdy robi to zadanie inaczej",
          body: "AI utrwali bałagan. Najpierw trzeba ustalić jeden sposób, dopiero potem go zapisywać.",
        },
        {
          title: "Na komputerach nie wolno nic instalować",
          body: "Hooki i pamięć w plikach wymagają czegoś więcej niż okna przeglądarki.",
        },
        {
          title: "Ma działać bez żadnej kontroli",
          body: "Rzeczy, których nie da się cofnąć, zatwierdza człowiek. Od tego nie odstępuję.",
        },
      ],
    },
    collab: {
      cta: "Zapytaj o system AI",
      processTitle: "Jak wygląda współpraca",
      processLead: "Zaczynamy od jednego zadania. Kolejne dochodzą, gdy pierwsze się sprawdzi.",
      steps: [
        {
          meta: "Formularz",
          title: "Piszesz, co ma się dziać samo",
          body: "Zaznaczasz programy, z których korzystacie, i rzeczy, których AI nie może zrobić bez człowieka.",
        },
        {
          meta: "Rozmowa",
          title: "Wybieramy jedno zadanie",
          body: "Takie, które często wraca i przy którym widać, czy wynik jest dobry. Zakres dostajesz na piśmie, zanim zdecydujesz.",
        },
        {
          meta: "Budowa",
          title: "Próbuję to zepsuć",
          body: "Ustawiam system na Twoich przykładach, a potem sprawdzam, czy blokady naprawdę zatrzymują to, co mają zatrzymać.",
        },
        {
          meta: "Przekazanie",
          title: "Pliki zostają u Ciebie",
          body: "Instrukcje i pamięć są napisane zwykłym językiem, więc zmienisz je bez programisty. Pokazuję, jak to robić.",
        },
      ],
      midTitle: "Wiesz już, czego AI nie może u Was zrobić bez człowieka?",
      finalTitle: "Napisz, co ma się dziać samo",
      finalLead:
        "Zaznacz, z czego korzystacie i gdzie AI ma się zatrzymać. Od tego zaczniemy rozmowę.",
      finalNote: "Formularz do niczego nie zobowiązuje.",
    },
    faqTitle: "Pytania przed budową",
    ownFaqOnly: true,
    faq: [
      {
        q: "Ile kosztuje system AI na miarę?",
        a: "Zależy od liczby zadań, osób i programów, z którymi AI ma się połączyć. Opisz to w formularzu. Zakres i wycenę dostajesz po rozmowie, zanim cokolwiek powstanie.",
      },
      {
        q: "Z jakim programem AI to działa?",
        a: "Mój własny system stoi na Claude Code, programie firmy Anthropic, i tam umiem zrobić najwięcej. Instrukcje i pamięć często da się przenieść gdzie indziej, hooki rzadziej. Dlatego w formularzu pytam, z czego korzystacie.",
      },
      {
        q: "Czy to jest bezpieczne?",
        a: "AI dostaje dostęp tylko do tego, czego wymaga zadanie. Hasła i klucze trzymam poza jej instrukcjami. To, nad czym pracuje, trafia do firmy, która udostępnia model, więc przed startem ustalamy, czego jej nie pokazujemy. Wysyłka, płatność i kasowanie czekają na zgodę człowieka. Pewności na sto procent nie da żaden taki system, więc ważny wynik zawsze ktoś czyta.",
      },
      {
        q: "Czy muszę umieć programować?",
        a: "Nie. Ty mówisz, jak wygląda dobrze zrobiona praca, a ja zamieniam to na ustawienia.",
      },
    ],
  },

  {
    slug: "wlasny-model-ai",
    navLabel: "Własny model AI",
    metaTitle: "Własny model AI na sprzęcie firmy | Kamil Jan",
    metaDescription:
      "Dostrajam model AI do danych albo stylu firmy i uruchamiam go na jej własnym sprzęcie. Piszę też, kiedy wystarczy gotowy model z dobrą instrukcją.",
    eyebrow: "WŁASNY MODEL AI",
    h1: "Model AI, który działa na Twoim sprzęcie",
    lead: "Masz dane, których nie chcesz wysyłać do chmury, albo styl, którego gotowa AI nie umie złapać. Można wtedy pobrać otwarty model, czyli program AI do własnego użytku, nauczyć go na Twoich przykładach i uruchomić w firmie. Często wystarcza coś prostszego i to sprawdzam najpierw.",
    micro: ["Działa na sprzęcie firmy", "Uczy się na Twoich przykładach", "Najpierw mała próba"],
    problemsEyebrow: "KIEDY WARTO",
    problemsTitle: "Trzy powody, żeby mieć własny model",
    problemsLead: "Jeśli żaden nie pasuje, gotowa AI najpewniej Ci wystarczy.",
    problems: [
      {
        tag: "Dane",
        title: "Dokumentów nie wolno wysłać na zewnątrz",
        body: "Zabrania tego umowa, regulamin albo klient. Zespół widzi, co AI potrafi, i nie może z tego skorzystać.",
      },
      {
        tag: "Procesy",
        title: "Styl ciągle się rozjeżdża",
        body: "Opisujesz ton, wklejasz przykłady, a tekst nadal brzmi jak z automatu. Przy długiej liście podobnych opisów poprawianie zajmuje tyle co pisanie.",
      },
      {
        tag: "Technologia",
        title: "Jedna prosta czynność w kółko",
        body: "Przypisanie zgłoszenia do kategorii nie wymaga największego modelu. Mały, nauczony jednej rzeczy, może działać u Ciebie nawet bez internetu.",
      },
    ],
    answerEyebrow: "KOLEJNOŚĆ",
    answerTitle: "Od najprostszej drogi do własnego modelu",
    answerLead: "Zatrzymuję się na pierwszym kroku, który wystarcza.",
    points: [
      {
        title: "Gotowy model z dobrą instrukcją",
        body: "Daję mu opis zadania i kilka przykładów, które wolno pokazać jego dostawcy. Jeśli wynik jest dobry, na tym kończymy i niczego nie trenujemy.",
      },
      {
        title: "Gotowy model na Twoim komputerze",
        body: "Gdy przeszkodą są tylko dane, wystarczy otwarty model uruchomiony w firmie. Potrzebuje mocnej karty graficznej albo dużo pamięci, zwykły laptop biurowy na ogół nie wystarcza.",
      },
      {
        title: "Dostrojenie do Twoich przykładów",
        body: "Dostrajanie to dodatkowa nauka gotowego modelu na Twoim materiale. Potrzebny jest zbiór dobrych przykładów i prawo do ich użycia, a przy głosie także zgoda osoby, która mówi.",
      },
      {
        title: "Porównanie na ślepo",
        body: "Kładę obok siebie wynik zwykłego i dostrojonego modelu, bez podpisów, a Ty wybierasz lepszy. Jeśli nie widać różnicy, zostaje prostszy.",
      },
      {
        title: "Ktoś, kto się nim opiekuje",
        body: "Model stoi na maszynie, którą trzeba aktualizować. Przed startem ustalamy, kto to robi i po czym pozna, że wyniki zaczęły się psuć.",
      },
    ],
    proof: {
      eyebrow: "CO DZIAŁA U MNIE",
      title: "Model mojego głosu",
      body: "Dla siebie dostroiłem model głosu. Uczył się na moim laptopie ze 107 minut moich nagrań i mówi w moich filmach. Porównałem go na ślepo z gotowym programem, któremu wystarczyło kilka sekund nagrania. W części tekstów wygrał ten gotowy, dlatego nie zaczynam rozmowy od treningu.",
      links: [
        {
          label: "Jak powstają moje filmy",
          href: "/case-studies#talking-head-video-pipeline",
        },
        { label: "Czym jest klon głosu", href: "/slowniczek/klon-glosu" },
      ],
    },
    notFor: {
      title: "Kiedy własny model nie ma sensu",
      items: [
        {
          title: "Ma odpowiadać na pytania z dokumentów",
          body: "Lepiej, żeby gotowy model do nich zaglądał. Samo dostrajanie słabo uczy faktów.",
        },
        {
          title: "Masz tylko kilka przykładów tekstu",
          body: "Z tak małego zbioru model nauczy się rzeczy przypadkowych.",
        },
        {
          title: "Nikt nie będzie się nim zajmował",
          body: "Zostawiony sam sobie zestarzeje się razem z programami, na których stoi.",
        },
        {
          title: "Gotowa usługa daje dobry wynik",
          body: "A dane wolno do niej wysłać. Własny model będzie wtedy tylko dodatkowym kłopotem.",
        },
      ],
    },
    collab: {
      cta: "Zapytaj o własny model",
      processTitle: "Jak wygląda współpraca",
      processLead: "Po każdym kroku możesz się zatrzymać.",
      steps: [
        {
          meta: "Formularz",
          title: "Opisujesz zadanie, dane i sprzęt",
          body: "Bez wklejania samych danych. Wystarczy napisać, co to za materiał i czy może wyjść poza firmę.",
        },
        {
          meta: "Rozmowa",
          title: "Sprawdzamy, czy trening jest potrzebny",
          body: "Jeśli wystarczy gotowy model z instrukcją, powiem to już tutaj.",
        },
        {
          meta: "Mała próba",
          title: "Wycinek zadania i porównanie",
          body: "Kilka Twoich przykładów, dwa modele i ocena na ślepo. Po niej decydujesz, czy idziemy dalej.",
        },
        {
          meta: "Uruchomienie",
          title: "Model staje u Ciebie",
          body: "Razem z opisem: na czym był uczony, jak go włączyć i jak sprawdzić, czy nadal działa dobrze.",
        },
      ],
      midTitle: "Wiesz, czy Wasze dane mogą wyjść poza firmę?",
      finalTitle: "Opisz zadanie, dane i sprzęt",
      finalLead:
        "Samych danych tu nie wklejaj. Z odpowiedzi zobaczę, czy własny model w ogóle jest potrzebny.",
      finalNote: "Formularz do niczego nie zobowiązuje.",
    },
    faqTitle: "Pytania przed treningiem",
    ownFaqOnly: true,
    faq: [
      {
        q: "Ile kosztuje własny model AI?",
        a: "Zależy od zadania, od materiału, który trzeba przygotować, i od sprzętu, który już masz. O te trzy rzeczy pyta formularz. Po rozmowie dostajesz zakres i wycenę, zanim zdecydujesz.",
      },
      {
        q: "Jaki komputer jest potrzebny?",
        a: "Zależy od modelu. Mały model do sortowania tekstów pójdzie na zwykłym komputerze. Pisanie, głos i obraz wymagają mocnej karty graficznej albo komputera z dużą wspólną pamięcią. Zanim cokolwiek kupisz, sprawdzamy to na małej próbie.",
      },
      {
        q: "Czy dane muszą wyjść z firmy na czas treningu?",
        a: "Nie, jeśli masz odpowiedni sprzęt. Jeśli go brakuje, trening odbywa się na innej maszynie i wtedy najpierw ustalamy, czy wolno tam przenieść dane.",
      },
      {
        q: "Do kogo należy gotowy model?",
        a: "Pliki modelu i dane stoją na Twoim sprzęcie. Model, od którego zaczynamy, ma jednak własną licencję, a niektóre zabraniają użytku w firmie. Sprawdzam ją przed wyborem.",
      },
    ],
  },

  {
    slug: "silniki-tresci",
    navLabel: "Silniki treści",
    metaTitle: "Silniki treści: filmy, posty i dokumenty według wzoru | Kamil Jan",
    metaDescription:
      "Buduję programy, które robią filmy, posty, artykuły albo dokumenty według ustalonego wzoru, a wynik zatwierdza człowiek. Własne mam otwarte na GitHubie.",
    eyebrow: "SILNIKI TREŚCI",
    h1: "Własny program do filmów, postów i dokumentów",
    lead: "Nagranie leży, bo nikt nie ma kiedy go zmontować, a każda oferta powstaje przez kopiowanie poprzedniej. Buduję program, który robi takie rzeczy według Twojego wzoru i oddaje Ci wersję do zatwierdzenia. Taki program nazywam silnikiem.",
    micro: ["Według Twojego wzoru", "Człowiek zatwierdza", "Z Twoich materiałów"],
    problemsEyebrow: "ZNASZ TO?",
    problemsTitle: "Skąd biorą się zaległości w treściach",
    problemsLead: "Pomysłów zwykle jest dość. Czas zjada powtarzalna część roboty.",
    problems: [
      {
        tag: "Efektywność",
        title: "Więcej składania niż tworzenia",
        body: "Napisy, docinanie, te same nagłówki, ten sam układ strony. Godziny idą na czynności, które za każdym razem wyglądają identycznie.",
      },
      {
        tag: "Procesy",
        title: "Każda sztuka wygląda inaczej",
        body: "Jedna osoba robi posty tak, druga inaczej. Wzór gdzieś jest, tylko nikt go nie pilnuje.",
      },
      {
        tag: "Ryzyko",
        title: "Tekst z generatora wstyd podpisać",
        body: "Powstaje szybko i brzmi jak każdy inny. Bywa w nim też liczba, której nikt nie sprawdził.",
      },
    ],
    answerEyebrow: "JAK TO DZIAŁA",
    answerTitle: "Wkładasz materiał, wyjmujesz wersję do oceny",
    answerLead: "Materiałem może być nagranie, notatka ze spotkania albo wiersz z arkusza.",
    points: [
      {
        title: "Zaczynamy od jednego dobrego przykładu",
        body: "Bierzemy film, post albo dokument, który Ci się podoba, i rozpisujemy, co jest w nim stałe, a co się zmienia.",
      },
      {
        title: "Powtarzalną część robi zwykły kod",
        body: "Cięcie, napisy, układ i format pliku wychodzą za każdym razem tak samo. AI dostaje tylko to, co wymaga języka albo wyboru.",
      },
      {
        title: "Program sprawdza to, co da się zmierzyć",
        body: "Długość, głośność, ucięte słowa, liczby bez źródła. Wersja z błędem wraca do poprawki, zanim ją zobaczysz.",
      },
      {
        title: "Zatwierdza człowiek",
        body: "Oglądasz i piszesz, co poprawić. Bez Twojej zgody nic nie jest gotowe do publikacji.",
      },
      {
        title: "Powtarzająca się uwaga staje się regułą",
        body: "Reguł nie może jednak być za dużo. U siebie widziałem, jak ich dokładanie pogorszyło kolejne filmy, więc te, które nie pomagają, usuwam.",
      },
    ],
    proof: {
      eyebrow: "CO DZIAŁA U MNIE",
      title: "Trzy programy, których sam używam",
      body: "video-pipeline robi z jednego nagrania długi film i krótkie pionowe. recording-studio przesuwa tekst na teleprompterze za moim głosem i nagrywa. articles-redactor przygotowuje szkic poradnika z tabelą, w której przy każdym fakcie stoi cytat ze źródła. Długi film nadal wymaga ode mnie więcej uwagi niż krótki. Kod wszystkich trzech jest otwarty.",
      links: [
        { label: "video-pipeline", href: "https://github.com/kamiljan11/video-pipeline" },
        { label: "recording-studio", href: "https://github.com/kamiljan11/recording-studio" },
        { label: "articles-redactor", href: "https://github.com/kamiljan11/articles-redactor" },
      ],
    },
    notFor: {
      title: "Kiedy silnik się nie przyda",
      items: [
        {
          title: "Robisz kilka rzeczy w roku",
          body: "Człowiek zrobi je szybciej, niż powstanie program.",
        },
        {
          title: "Nie masz jeszcze wzoru, który lubisz",
          body: "Zacznij od grafika, montażysty albo redaktora. Silnik powtarza to, co już mu pokażesz.",
        },
        {
          title: "Chcesz publikować bez czytania",
          body: "Zgoda człowieka jest częścią tej usługi i jej nie wyłączam.",
        },
        {
          title: "Treść ma udawać kogoś prawdziwego",
          body: "Zmyślonych opinii i podrobionych osób nie robię.",
        },
      ],
    },
    collab: {
      cta: "Zapytaj o silnik treści",
      processTitle: "Jak wygląda współpraca",
      processLead: "Najpierw jedna rzecz zrobiona dobrze, potem następne.",
      steps: [
        {
          meta: "Formularz",
          title: "Piszesz, co ma powstawać",
          body: "Rodzaj, liczba w tygodniu, osoba, która zatwierdza, i link do przykładu, który Ci się podoba.",
        },
        {
          meta: "Rozmowa",
          title: "Rozkładamy wzór na części",
          body: "Ustalamy, co jest stałe, co się zmienia i skąd biorą się materiały. Zakres dostajesz na piśmie, zanim zdecydujesz.",
        },
        {
          meta: "Pierwsza sztuka",
          title: "Od materiału do gotowego pliku",
          body: "Dopóki ta jedna nie jest dobra, nie robimy kolejnych.",
        },
        {
          meta: "Przekazanie",
          title: "Program pracuje u Ciebie",
          body: "Z opisem, jak go uruchomić, jak zmienić wzór i co zrobić, gdy się zatrzyma.",
        },
      ],
      midTitle: "Masz przykład, który chcesz powtarzać?",
      finalTitle: "Napisz, co ma powstawać",
      finalLead: "Najwięcej powie mi link do przykładu, który Ci się podoba. Nie musi być Twój.",
      finalNote: "Formularz do niczego nie zobowiązuje.",
    },
    faqTitle: "Pytania przed budową",
    ownFaqOnly: true,
    faq: [
      {
        q: "Ile kosztuje silnik treści?",
        a: "Zależy od rodzaju treści, liczby wariantów i tego, skąd biorą się materiały. Film to inna praca niż dokument wypełniany danymi. Zaznacz w formularzu, czego potrzebujesz, a po rozmowie dostaniesz zakres i wycenę.",
      },
      {
        q: "Czy widać, że zrobiła to AI?",
        a: "Czasem tak. Dlatego AI robi część powtarzalną, a to, co chcesz powiedzieć, pochodzi od Ciebie. Przy sztucznym głosie albo twarzy sprawdzamy też, czy przepisy każą to oznaczyć.",
      },
      {
        q: "Co zostaje u mnie?",
        a: "Program, wzór i gotowe pliki. Fragmenty, które opracowuje AI, trafiają jednak do dostawcy modelu, chyba że model działa na Twoim komputerze. Przy muzyce, zdjęciach i modelach AI sprawdzam warunki użycia, bo części z nich nie wolno używać w firmie.",
      },
      {
        q: "Czy mogę sam użyć Twoich programów?",
        a: "Tak, kod jest na GitHubie. Powstał pod mój sprzęt i polski język, więc przygotuj się na trochę ustawiania.",
      },
    ],
  },
];
