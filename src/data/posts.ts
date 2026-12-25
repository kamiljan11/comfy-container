import type { Lang } from "../i18n";

/**
 * Blog posts. Content is data, not JSX, so a post is added here and nowhere
 * else: /blog lists this array, /blog/$slug renders one entry and /sitemap.xml
 * names it, each through src/server/blog.server.ts, which leaves out the posts
 * whose day has not come. Pages must not import this file: every text in it
 * would travel to the browser. The steps before a post may be published are in
 * docs/BLOG.md; the tests refuse a post that skipped them.
 *
 * Text blocks may carry links written as [label](https://…); `inlineSegments` in
 * src/lib/inline.ts turns them into anchors. Every fact in a post has to come
 * from its source (for claude-autoshutdown: the repo README and code, checked
 * on 2026-09-21).
 */

export type Block =
  /** `film`: id of a YouTube film the paragraph links; it shows once YouTube shows the film (ADR 0021) */
  | { t: "p"; text: string; film?: string }
  | { t: "h2"; id: string; text: string }
  | { t: "list"; items: string[] }
  | { t: "code"; code: string }
  | { t: "img"; src: string; alt: string; caption: string; width: number; height: number }
  /**
   * One of Kamil's own videos; `poster` is a local image, e.g. the post's cover (ADR 0009). The player
   * stands in the post before the film is public too (Kamil, 2026-12-25): give `premiere`, the planned
   * moment (ISO, UTC), and it says when the film starts. `tall` is for a short, 9:16.
   */
  | {
      t: "youtube";
      id: string;
      title: string;
      poster: string;
      premiere?: string;
      tall?: true;
    };

export type PostBody = {
  title: string;
  /** the title for search results and shared links, when `title` is too long for them (src/lib/blogSeo.ts) */
  seoTitle?: string;
  /** shown on the /blog card and, the Polish one, under the title in search results */
  description: string;
  lead: string;
  blocks: Block[];
};

export type Post = {
  slug: string;
  /**
   * ISO date, shown as the publication date. The post exists from midnight in Poland on that day: a
   * date ahead makes it wait on the site and come out by itself (ADR 0021).
   */
  date: string;
  /** stands on the site before its date; only for the one post that was public before the date decided */
  early?: true;
  /** ISO date of the last change of what the text says, when later than `date`; a shorter description is not one */
  updated?: string;
  /** slugs of posts on a close subject; the link shows on both pages (src/lib/blogSeo.ts) */
  related: string[];
  repo?: string;
  /**
   * Set when the full text was published elsewhere (ADR 0007). The post is then
   * a short teaser in our own words and links out; it never copies the article.
   */
  external?: { url: string; source: string };
  /** Thumbnail on the /blog list; every post has one (ADR 0007, revision). */
  cover: {
    src: string;
    /** the English card, for a card with Polish words in it */
    srcEn?: string;
    width: number;
    height: number;
    alt: Record<Lang, string>;
    /** photo source or "AI-generated", written over the card as text */
    credit?: Record<Lang, string>;
    /** for a licence that asks for them (CC): `licenceName` is the part of `credit` that links to it */
    creditLinks?: { source: string; licence: string; licenceName: string };
  };
  body: Record<Lang, PostBody>;
};

const GLOS_WNUCZKA = "https://torzeszow.pl/news/oszusci-moga-podrobic-glos-wnuczka";
const CZATBOT =
  "https://torzeszow.pl/news/czatbot-musi-powiedziec-ze-nie-jest-czlowiekiem-od-28-pazdziernika-mozna-zlozyc-skarge";
const LEKARZ =
  "https://torzeszow.pl/news/lekarz-rodzinny-sprawdzal-diagnoze-w-chatgpt-przepisy-czy-tak-wolno";
const ANNA =
  "https://torzeszow.pl/news/przed-wizyta-u-kardiologa-dzwoni-anna-z-116-117-to-automat-ktory-nie-zapyta-o-pesel";
const MIT_NANDA = "https://www.media.mit.edu/groups/nanda/overview/";
const FORTUNE =
  "https://fortune.com/2025/08/19/shadow-ai-economy-mit-study-genai-divide-llm-chatbots/";
const VIDEO_95 = {
  t: "youtube",
  id: "DogPvuwTPBI",
  poster: "/blog/95-procent-firm-bez-zwrotu-z-ai/cover.webp",
} as const;
const SZKOLY =
  "https://torzeszow.pl/news/szkola-moze-dostac-do-750-tys-zl-na-lekcje-o-cyberbezpieczenstwie-wnioski-do-10-listopada";
const CZAT_AGENT =
  "https://torzeszow.pl/news/czat-ai-odpowiada-agent-ai-wykonuje-prace-czym-sie-roznia-i-kiedy-ten-drugi-przyda-sie-firmie";
const HALUCYNACJE_NSA =
  "https://torzeszow.pl/news/pelnomocnik-powolal-sie-w-sadzie-na-orzeczenia-ktore-mowily-co-innego-sad-to-slady-ai";
const DANE_KLIENTA =
  "https://torzeszow.pl/news/wklejasz-do-czatu-ai-maila-od-klienta-najpierw-usun-z-niego-nazwisko-adres-i-numery";

const KSEF_NAJMNIEJSZE_FIRMY =
  "https://torzeszow.pl/news/od-1-stycznia-ksef-takze-dla-najmniejszych-firm-kary-odroczone-ale-obowiazek-zostaje";
const APLIKACJE_ROZBIERAJACE =
  "https://torzeszow.pl/news/aplikacje-ai-rozbierajace-ludzi-ze-zdjec-zakazane-od-2-grudnia-gdzie-zglosic-przerobke";
const KSEF_BEZ_PRZEPISYWANIA =
  "https://torzeszow.pl/news/faktura-z-ksef-nie-wymaga-przepisywania-od-stycznia-system-obejmie-tez-najmniejsze-firmy";
const DEEPFAKE_OCHRONA =
  "https://torzeszow.pl/news/deepfake-i-z-ministrami-i-falszywy-policjant-na-wideo-jak-chronic-sie-przed-atakami-ai";
const SPIS_NARZEDZI_AI =
  "https://torzeszow.pl/news/pracownicy-uzywaja-ai-bez-wiedzy-szefa-rzad-radzi-to-sprawdzic-zrobisz-to-w-10-minut";

const MONITOR = {
  t: "img",
  src: "/blog/claude-autoshutdown/monitor.webp",
  width: 1600,
  height: 970,
} as const;

const CLONE_SHORT = {
  t: "youtube",
  id: "FLJ8HI8lKIk",
  poster: "/blog/klon-ai-na-laptopie/short.webp",
  premiere: "2027-01-14T16:00:00Z",
  tall: true,
} as const;

export const POSTS: Post[] = [
  {
    slug: "klon-ai-na-laptopie",
    // the day of the film about how the clone was made (YouTube, 17:00 in Poland)
    date: "2027-01-14",
    related: [
      "oszusci-moga-podrobic-glos-wnuczka",
      "deepfake-jak-sie-chronic",
      "ile-naprawde-kosztuje-ai-w-firmie",
    ],
    cover: {
      src: "/blog/klon-ai-na-laptopie/thumb.webp",
      srcEn: "/blog/klon-ai-na-laptopie/thumb-en.webp",
      width: 1600,
      height: 900,
      alt: {
        pl: "Okładka: napis Klon AI na laptopie, 13 999 zł albo 120 zł miesięcznie, obok kadr z filmu, w którym usta zrobiła AI",
        en: "Cover: the words AI clone on a laptop, 3,370 dollars or 29 dollars a month, next to a video frame in which AI made the lips",
      },
      credit: {
        pl: "Usta na tym kadrze zrobiła AI",
        en: "The lips in this frame were made by AI",
      },
    },
    body: {
      pl: {
        title: "Klon AI na własnym laptopie: ile kosztuje i jaki sprzęt wystarczy",
        seoTitle: "Klonowanie głosu AI i twarzy: koszt, sprzęt, licencje",
        description:
          "Laptop od 13\u00a0999\u00a0zł albo abonament za około 120 zł miesięcznie. Sprawdź, czy Twój komputer wystarczy na klon głosu i twarzy.",
        lead: "Mój klon AI to film, w którym moja twarz mówi moim głosem słowa, których nigdy nie nagrałem. Robię go na laptopie, który w lutym 2026 kosztował od 13\u00a0999\u00a0zł. Głos i usta robi AI, czyli programy wyuczone na tysiącach przykładów. Zwykły laptop biurowy jest za słaby, bo program do ruchu ust potrzebuje mocnej karty graficznej (to część komputera, która rysuje obraz), takiej jak w najmocniejszych laptopach do gier. Nie masz takiego? Podobny film zrobisz w internecie, w serwisie HeyGen, od 29 dolarów miesięcznie, czyli za około 120 zł, i na filmach z tego planu wolno zarabiać.",
        blocks: [
          { t: "h2", id: "koszt", text: "Ile kosztuje klon AI zrobiony u siebie?" },
          {
            t: "p",
            text: "Programy do głosu i ruchu ust pobrałem i uruchamiam u siebie bez opłat, na laptopie ASUS ProArt PX13, tym [za 13\u00a0999\u00a0zł](https://www.benchmark.pl/asus-proart-px13-gopro-cena-7268561078891073a). Każdy program ma jednak warunki użycia, o nich niżej, w części o zarabianiu. [Prąd na film](https://wysokienapiecie.pl/123620-taryfy-na-prad-zatwierdzone-bedzie-taniej-zwykle/) to mniej niż złotówka. Do tekstów i montażu płacę jeszcze za [Claude](https://claude.com/pricing), asystenta AI, do którego pisze się zwykłymi zdaniami, od 20 dolarów miesięcznie (cena z 25 grudnia 2026). Do klona nie jest potrzebny.",
          },
          {
            t: "p",
            text: "Więcej kosztuje czas. Film na około 40 sekund to dla laptopa około 3 godzin pracy: mniej więcej po godzinie na głos, na usta i na resztę, czyli muzykę i złożenie całości. Od pierwszej instalacji do pierwszego gotowego filmu minęło mi 14 dni.",
          },
          {
            t: "p",
            text: "HeyGen kosztował 24 grudnia 2026 [od 29 dolarów miesięcznie](https://www.heygen.com/pricing) przy płatności co miesiąc, czyli około 120 zł. Wersja bezpłatna daje 3 filmy w miesiącu, każdy do minuty i ze znakiem HeyGen na obrazie. Za 13\u00a0999\u00a0zł masz około 116 miesięcy HeyGen, prawie dziesięć lat. Dlatego nie kupowałbym takiego laptopa tylko dla klona. Klon u siebie opłaca się, gdy masz już taki laptop albo gdy Twoje nagrania nie mogą trafić do obcej firmy.",
          },
          { t: "h2", id: "sprzet", text: "Jaki komputer do tego wystarczy?" },
          {
            t: "p",
            text: "Liczy się [karta graficzna](/slowniczek/gpu), która tutaj rysuje także usta. Ma [własną pamięć](/slowniczek/vram), osobną od pamięci komputera, i to jej szukasz. [Autorzy VidDub](https://github.com/LAW1223/VidDub), programu do ruchu ust, piszą, że trzeba od 16 do 20 GB (gigabajtów, miary pamięci) lub więcej, na karcie firmy NVIDIA. W obecnych laptopach do gier tyle mają [tylko dwie jej karty](https://www.nvidia.com/en-us/geforce/laptops/compare/): RTX 5080 (16 GB) i RTX 5090 (24 GB). Pozostałe mają 8 albo 12 GB. Mój laptop jest wyjątkiem: jego karta firmy AMD nie ma własnej pamięci i korzysta ze 128 GB całego komputera. Innej karty AMD nie sprawdzałem.",
          },

          {
            t: "p",
            text: "Sam głos potrzebuje mniej: [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2), program do klonowania głosu, chce około 8 GB pamięci karty i ma polski na liście 30 języków.",
          },
          {
            t: "p",
            text: "Ile ma Twoja karta? W Windows naciśnij razem Ctrl, Shift i Esc. Otworzy się okno Menedżer zadań. Kliknij Wydajność, potem GPU (tak Windows nazywa kartę graficzną) i spójrz pod wykres: [pamięć dedykowana GPU](https://www.corsair.com/ww/pl/explorer/gamer/gaming-pcs/how-much-vram-do-i-have/) to własna pamięć karty. Jeśli tej linii nie ma, karta nie ma własnej pamięci i zostaje Ci HeyGen.",
          },
          {
            t: "p",
            text: "Programy uruchamia się, wpisując [polecenia](/slowniczek/terminal), czyli krótkie linie tekstu, w osobnym oknie. Instrukcje są po angielsku. Kroków instalacji tu nie ma, bo sprawdziłem je tylko na swoim komputerze.",
          },
          { t: "h2", id: "zarabianie", text: "Czy wolno na tym zarabiać?" },
          {
            t: "p",
            text: "Zależy od programu i serwisu, bo każdy ma własne warunki, czyli [licencję](/slowniczek/licencja). Niżej stan na 24.12.2026. To nie jest porada prawna, więc przed pierwszym płatnym filmem przeczytaj warunki samodzielnie.",
          },
          {
            t: "list",
            items: [
              "[HeyGen](https://www.heygen.com/terms): w planie płatnym wolno, serwis nie ogranicza użycia filmów. Plan bezpłatny jest tylko do użytku prywatnego i na próbę. Film z niego należy do HeyGen, który może go sprzedawać, a nagrania Twojej twarzy i głosu przekazać innym firmom do uczenia ich AI, nawet gdy zamkniesz konto. Nie chcesz tego? Nie wgrywaj tam swojej twarzy ani głosu.",
              "[ElevenLabs](https://elevenlabs.io/pricing), serwis do samego głosu: klonowanie i zgoda na zarabianie od planu za 6 dolarów miesięcznie.",
              "[VoxCPM2](https://huggingface.co/openbmb/VoxCPM2), głos u siebie: wolno zarabiać, także w firmie.",
              "[OmniVoice](https://huggingface.co/k2-fsa/OmniVoice), program, który klonuje głos z 9 sekund nagrania: jego model, czyli plik, bez którego program nie działa, jest tylko do użytku niekomercyjnego. Twórcy, który chciał używać go w filmach na YouTube i na nich zarabiać, autorzy [odpisali](https://github.com/k2-fsa/OmniVoice/issues/235), że nie mogą dać na to licencji.",
              "[VidDub](https://raw.githubusercontent.com/LAW1223/VidDub/main/LICENSE), usta: możesz zarabiać na filmach, które robisz samodzielnie i we własnym imieniu, także na zamówienie klienta. Nie możesz używać go jako pracownik ani w imieniu firmy, chyba że autorzy zgodzą się na piśmie. Nikomu nie dawaj dostępu do programu.",
            ],
          },
          {
            t: "p",
            text: "Klonujesz tylko siebie albo kogoś, kto się zgodził. Jest też przepis Unii Europejskiej: [od 2 sierpnia 2026](https://digital-strategy.ec.europa.eu/pl/faqs/transparency-obligations-under-article-50-ai-act) kto publikuje film z klonem zawodowo, dla firmy albo regularnie na tym zarabia, musi ujawnić, że zrobiła go AI. Widz ma się o tym dowiedzieć najpóźniej wtedy, gdy pierwszy raz widzi film, więc powiedz to na początku, a nie tylko w opisie. Prywatnego, niezawodowego użytku to nie dotyczy.",
          },

          { t: "h2", id: "mruganie", text: "Czy klon mruga i jak wyglądają jego usta?" },
          {
            t: "p",
            text: "[Awatar](/slowniczek/awatar-ai) to postać na ekranie, którą porusza komputer. Klon to awatar z Twoją twarzą i Twoim głosem. Pod filmami z awatarami widzowie piszą: „Tylko mrugać zapomniał” albo „dziwnie wygląda ten avatar, jak by nie miał zębów”. Mój mruga, bo oczy, mruganie i ruch głowy pochodzą z prawdziwego nagrania, a program rysuje od nowa tylko usta i ich okolicę.",
          },
          {
            t: "p",
            text: "W drugim dniu prób usta rysował inny program, LTX-2.3, i zęby świeciły na biało. W VidDub to zniknęło.",
          },
          {
            t: "img",
            src: "/blog/klon-ai-na-laptopie/proba-pl.webp",
            alt: "Dwa kadry z moich prób obok siebie. Po lewej drugi dzień: zęby świecą na biało. Po prawej siódmy dzień: usta wyglądają zwyczajnie",
            caption: "Drugi dzień prób, LTX-2.3: zęby świecą. Siódmy dzień, VidDub: już nie.",
            width: 1600,
            height: 870,
          },
          {
            t: "p",
            text: "Jeden słaby punkt został: program wygładza skórę wokół ust. Zarost przywróciłem z prawdziwego nagrania, ale wargi dalej są gładsze niż w życiu.",
          },
          {
            t: "p",
            text: "Możesz to ocenić w [filmie, w którym mówi mój klon](https://www.youtube.com/shorts/FLJ8HI8lKIk). Trwa niecałą minutę i opowiada, jak karta graficzna zawiesiła się 6 razy, zanim to wszystko zadziałało.",
            film: "FLJ8HI8lKIk",
          },
          { ...CLONE_SHORT, title: "Klon AI za darmo? 6 zawieszeń" },
          { t: "h2", id: "glos", text: "Dlaczego sklonowany głos brzmi sztucznie?" },
          {
            t: "p",
            text: "Przyczyny zmierzyłem na własnym [sklonowanym głosie](/slowniczek/klon-glosu).",
          },
          {
            t: "list",
            items: [
              "**Ucięte końcówki.** Program do głosu z góry zakłada, ile potrwa zdanie, a gdy się nie mieści, urywa ostatnią sylabę. Pomogło zwolnienie mowy o 8 procent.",
              "**Pytania nie idą w górę.** W długich pytaniach na „Czy” głos nie podnosił się u mnie tak, jak powinien, więc bezpieczniej zacząć film zwykłym zdaniem.",
              "**Angielskie nazwy i liczby.** W tekście, który program ma przeczytać, zapisz nazwy tak, jak się je mówi („Klod” zamiast „Claude”), a liczby słowami.",
              "**Zdanie, które wciąż nie wychodzi.** Zmień szyk: „Nikt ich nie prosił o czuwanie” psuło się w 13 z 18 prób, a „Nikt nie prosił ich o czuwanie” wyszło 5 razy na 5.",
            ],
          },
          {
            t: "p",
            text: "Godzin nagrań nie potrzebujesz. Zrobiłem dwie wersje swojego głosu, każdą w innym programie: jedną z 9 sekund nagrania, drugą ze 107 minut. Słuchałem ich, nie wiedząc, która jest która. W trzech spokojnych tekstach wybrałem tę z 9 sekund, w dwóch pełnych emocji tę ze 107 minut.",
          },
          { t: "h2", id: "start", text: "Od czego zacząć dzisiaj?" },
          {
            t: "p",
            text: "Masz kartę NVIDIA, która ma 16 GB własnej pamięci lub więcej? Nagraj dziś 9 sekund czystego głosu i około minuty twarzy, a potem otwórz strony [VidDub](https://github.com/LAW1223/VidDub) i [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2), bo tam są instrukcje. Zacznij od krótkiej próby, bo 16 GB to najmniej, ile podają autorzy. Przy 8 albo 12 GB zrób sam głos w VoxCPM2. Na słabszym laptopie możesz spróbować w bezpłatnej wersji HeyGen, jeśli zgadzasz się oddać mu nagranie twarzy i głosu. Na filmie z wersji bezpłatnej nie wolno zarabiać.",
          },
        ],
      },
      en: {
        title: "An AI clone on your own laptop: what it costs and what computer it takes",
        description:
          "A laptop for about 3,370 dollars, or a subscription for 29 dollars a month. What it takes to clone your voice and face, and when you may make money from the videos.",
        lead: "My AI clone is a video in which my face says, in my voice, words I never recorded. I make it on a laptop that cost from 13,999 zloty (about 3,370 dollars) in Poland in February 2026. The voice and the lips are made by AI, programs that learned from thousands of examples. An ordinary office laptop is too weak, because the program for the lips needs a strong graphics card (the part of a computer that draws the picture), like the ones in the strongest gaming laptops. No such laptop? A service called HeyGen makes similar videos over the internet from 29 dollars a month, and you may make money from videos made on that plan.",
        blocks: [
          { t: "h2", id: "cost", text: "What does an AI clone made at home cost?" },
          {
            t: "p",
            text: "I downloaded the programs for the voice and the lips and run them at home free of charge, on an [ASUS ProArt PX13](https://www.notebookcheck.net/AMD-Strix-Halo-128-GB-RAM-in-a-13-inch-convertible-Asus-ProArt-PX13-GoPro-Edition-Review.1232755.0.html), [the laptop for 13,999 zloty](https://www.benchmark.pl/asus-proart-px13-gopro-cena-7268561078891073a) (article in Polish). Each program has its own terms of use; I get to them below, in the part about making money. [Electricity for one video](https://wysokienapiecie.pl/123620-taryfy-na-prad-zatwierdzone-bedzie-taniej-zwykle/) (also in Polish) costs less than 1 zloty, under 25 US cents. For the texts and the editing I also pay for [Claude](https://claude.com/pricing), an AI assistant you write to in plain sentences, from 20 dollars a month (price of 25 December 2026). The clone does not need it.",
          },
          {
            t: "p",
            text: "Time costs more. A video of about 40 seconds takes the laptop about 3 hours: roughly an hour each for the voice, the lips and the rest, which means the music and putting everything together. From the first installation to the first finished video it took me 14 days.",
          },
          {
            t: "p",
            text: "On 24 December 2026 HeyGen cost [from 29 dollars a month](https://www.heygen.com/pricing), paid month by month. The free version gives you 3 videos a month. Each can last up to a minute and has the HeyGen mark on the picture. For the price of my laptop you get about 116 months of HeyGen, almost ten years. So I would not buy such a laptop only for a clone. Making one at home pays off if you already have such a laptop, or if your recordings must not go to another company.",
          },
          { t: "h2", id: "computer", text: "What computer is enough?" },
          {
            t: "p",
            text: "What counts is the [graphics card](/slowniczek/gpu?lang=en), which here draws the lips too. It has [memory of its own](/slowniczek/vram?lang=en), separate from the computer's memory, and that is the number you need. [The authors of VidDub](https://github.com/LAW1223/VidDub), the program for the lips, ask for 16 to 20 GB (gigabytes, the measure of memory) or more, on a card made by the company NVIDIA. In current gaming laptops [only two of its cards](https://www.nvidia.com/en-us/geforce/laptops/compare/) have that much: the RTX 5080 (16 GB) and the RTX 5090 (24 GB). The rest have 8 or 12 GB. My laptop is an exception: its card, made by AMD, has no memory of its own and uses the 128 GB of the whole computer. I have not tested any other AMD card.",
          },

          {
            t: "p",
            text: "The voice alone needs less. [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2), a program that clones voices, asks for about 8 GB of the card's memory. It speaks 30 languages, English and Polish among them.",
          },
          {
            t: "p",
            text: "How much does your card have? In Windows press Ctrl, Shift and Esc together. A window called Task Manager opens. Click Performance, then GPU (that is what Windows calls the graphics card) and look under the chart: [dedicated GPU memory](https://www.corsair.com/us/en/explorer/gamer/gaming-pcs/how-much-vram-do-i-have/) is the card's own memory. If the line is missing, the card has no memory of its own and HeyGen is what is left.",
          },
          {
            t: "p",
            text: "You start these programs by typing [commands](/slowniczek/terminal?lang=en), short lines of text, in a separate window. The instructions are in English. There are no installation steps here, because I have checked them only on my own computer.",
          },
          { t: "h2", id: "earning", text: "Are you allowed to make money with it?" },
          {
            t: "p",
            text: "That depends on the program or the service. Each has its own terms, called a [licence](/slowniczek/licencja?lang=en), and below is how they stood on 24 December 2026. This is not legal advice, so read the terms yourself before the first video you are paid for.",
          },
          {
            t: "list",
            items: [
              "[HeyGen](https://www.heygen.com/terms): on a paid plan you may, and the service does not limit what you do with the videos. The free plan is only for private use and for trying things out. A video made on it belongs to HeyGen, which may sell it and may pass the recordings of your face and voice to other companies to train their AI, even after you close your account. Do not want that? Do not upload your face or voice there.",
              "[ElevenLabs](https://elevenlabs.io/pricing), a service for the voice alone: cloning and permission to make money with it start with the plan for 6 dollars a month.",
              "[VoxCPM2](https://huggingface.co/openbmb/VoxCPM2), the voice on your own computer: you may make money with it, in a company too.",
              "[OmniVoice](https://huggingface.co/k2-fsa/OmniVoice), a program that clones a voice from 9 seconds of recording. Its model, the file it cannot run without, is for non-commercial use only. Somebody who makes YouTube videos wanted to use it in them and earn money, and the authors [answered](https://github.com/k2-fsa/OmniVoice/issues/235) that they cannot license it for that.",
              "[VidDub](https://raw.githubusercontent.com/LAW1223/VidDub/main/LICENSE), the lips: you may make money from videos you make yourself and in your own name, also when a client orders them. You may not use it as an employee or in the name of a company, unless the authors agree in writing. Give nobody access to the program.",
            ],
          },
          {
            t: "p",
            text: "Clone only yourself or somebody who has agreed to it. There is also a rule of the European Union. [Since 2 August 2026](https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act) anyone who publishes a video with a clone as part of their job, for a company or for regular income has to say that AI made it. Viewers must learn this at the latest when they first see the video, so say it at the start, as well as in the description. Private use outside work is not covered.",
          },

          {
            t: "h2",
            id: "blinking",
            text: "Does the clone blink, and how do its lips look?",
          },
          {
            t: "p",
            text: "An [avatar](/slowniczek/awatar-ai?lang=en) is a figure on the screen that a computer moves. A clone is an avatar with your face and your voice. Under videos with avatars viewers write “He just forgot to blink” or “this avatar looks strange, as if it had no teeth” (my translation from Polish). Mine blinks. Its eyes, its blinking and the movement of its head come from a real recording, and the program draws only the lips and the area around them.",
          },
          {
            t: "p",
            text: "On the second day of my tests another program, LTX-2.3, drew the lips and the teeth glowed white. In VidDub that was gone.",
          },
          {
            t: "img",
            src: "/blog/klon-ai-na-laptopie/proba-en.webp",
            alt: "Two frames from my tests next to each other. On the left day two: the teeth glow white. On the right day seven: the mouth looks ordinary",
            caption: "Day two of the tests, LTX-2.3: the teeth glow. Day seven, VidDub: no more.",
            width: 1600,
            height: 870,
          },
          {
            t: "p",
            text: "One weak point is left: the program smooths the skin around the mouth. I brought the stubble back from the real recording, but the lips are still smoother than in life.",
          },
          {
            t: "p",
            text: "You can judge that in [a video in which my clone speaks](https://www.youtube.com/shorts/FLJ8HI8lKIk). It is in Polish, lasts under a minute and tells how the graphics card froze 6 times before all this worked.",
            film: "FLJ8HI8lKIk",
          },
          { ...CLONE_SHORT, title: "An AI clone for free? 6 crashes (in Polish)" },
          { t: "h2", id: "voice", text: "Why does a cloned voice sound artificial?" },
          {
            t: "p",
            text: "I measured the causes on [the clone of my own voice](/slowniczek/klon-glosu?lang=en). It speaks Polish, so the examples are Polish too.",
          },
          {
            t: "list",
            items: [
              "**Endings get cut off.** The voice program decides in advance how long a sentence will take. When the sentence does not fit, the last syllable is lost. Slowing the speech down by 8 percent helped.",
              "**Questions do not go up.** In long yes-or-no questions my clone's voice did not rise the way it should, so it is safer to open a video with a plain statement.",
              "**Foreign names and numbers.** In the text the program is to read, write names the way you say them and numbers as words. For my Polish voice I type “Klod” instead of “Claude”.",
              "**A sentence that keeps going wrong.** Change the order of its words. One Polish sentence came out wrong in 13 of 18 tries. After I moved a single word, it came out right 5 times out of 5.",
            ],
          },
          {
            t: "p",
            text: "You do not need hours of recordings. I made two versions of my voice, each in a different program: one from 9 seconds of recording, the other from 107 minutes. I listened without knowing which was which. In three calm texts I chose the one from 9 seconds, in two full of emotion the one from 107 minutes.",
          },
          { t: "h2", id: "start", text: "Where do you start today?" },
          {
            t: "p",
            text: "Do you have an NVIDIA card with 16 GB of its own memory or more? Record 9 seconds of clean speech and about a minute of your face today. Then open the pages of [VidDub](https://github.com/LAW1223/VidDub) and [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2), where the instructions are. Start with a short trial, because 16 GB is the least the authors ask for. With 8 or 12 GB make the voice alone in VoxCPM2. On a weaker laptop you can try the free version of HeyGen, if you agree to give it the recording of your face and voice. You may not make money from a video made on the free version.",
          },
        ],
      },
    },
  },
  {
    slug: "claude-od-zera-darmowy-kurs",
    date: "2026-12-29",
    early: true, // public since 2026-12-19, dated for its film (freeFilm.ts); can go after 2026-12-29
    related: [
      "7-zachowan-ai-ktore-cie-zawodza",
      "ai-gotowe-bez-dowodu",
      "dane-klienta-w-czacie-ai",
    ],
    cover: {
      src: "/blog/claude-od-zera-darmowy-kurs/thumb.webp",
      srcEn: "/blog/claude-od-zera-darmowy-kurs/thumb-en.webp",
      width: 1600,
      height: 900,
      alt: {
        pl: "Okładka poradnika: napis Claude od zera, 4 poziomy",
        en: "Guide cover: the words Claude from scratch, 4 levels",
      },
    },
    body: {
      pl: {
        title: "Claude od zera: 4 poziomy, od pierwszego pytania do AI, które pracuje za Ciebie",
        seoTitle: "Claude od zera: darmowy poradnik po polsku w 4 poziomach",
        description:
          "Darmowy poradnik po polsku: konto i prywatność, czat, konektory, zlecenia dla Claude i mój system pracy. Dokładne kliknięcia i gotowe polecenia.",
        lead: "Ten poradnik prowadzi przez 4 poziomy Claude: od założenia konta po AI, które pracuje, gdy Ciebie nie ma. Każdy krok ma kliknięcia, gotowe polecenia i rzecz do sprawdzenia. Nagrałem wszystko w jednym filmie, który trwa 2 godziny 18 minut, a tu masz wersję do robienia krok po kroku. [Obejrzyj film na YouTube](https://www.youtube.com/watch?v=LaEbM3B53w4).",
        blocks: [
          {
            t: "p",
            text: "Poziomy to schody. Na pierwszym tylko pytasz, na drugim Claude sam zagląda do Twoich aplikacji, na trzecim robi rzeczy za Ciebie o stałej porze, a czwarty pokazuje, jak ja pracuję od środka. Nie musisz wchodzić na samą górę: jeśli dopiero zaczynasz, spokojnie skończ po drugim poziomie. Film dzieli się na rozdziały, więc przy każdej sekcji dałem link do miejsca, gdzie pokazuję to na ekranie.",
          },
          {
            t: "youtube",
            id: "LaEbM3B53w4",
            title:
              "Claude od zera: 4 poziomy, od pierwszego pytania do AI, które pracuje za Ciebie",
            poster: "/blog/claude-od-zera-darmowy-kurs/poster.webp",
          },
          {
            t: "p",
            text: "**Uwaga:** plany, ceny i limity sprawdziłem w cenniku i pomocy Anthropic 25 grudnia 2026 roku, a reszta to stan na początek grudnia. Claude zmienia się co kilka tygodni, więc jeśli czytasz to później, coś mogło się przesunąć. Aktualną informację sprawdzisz w pomocy technicznej Anthropic albo po prostu zapytasz Claude, a on poszuka.",
          },
          {
            t: "h2",
            id: "start",
            text: "Start: konto, prywatność i pierwsze pytanie",
          },
          {
            t: "p",
            text: 'Claude to asystent AI firmy Anthropic. Fachowo to duży model językowy, czyli program, który uczył się na ogromnej ilości tekstu i układa odpowiedź słowo po słowie, wybierając to, co najbardziej prawdopodobne. Z tego wynika jedna zasada na cały poradnik: model nie sprawdza faktów w żadnej bazie, więc potrafi je pomylić. Gdy ktoś mówi "Claude", ma na myśli albo model, który pisze odpowiedzi, albo aplikację, w której z nim rozmawiasz. Nazwę czytasz mniej więcej "Klod", bo to francuskie imię.',
          },
          {
            t: "img",
            src: "/blog/claude-od-zera-darmowy-kurs/toc1.webp",
            alt: "Karta z filmu: spis treści startu, rozdziały Konto i pierwsze pytanie, z Kamilem w ramce w rogu",
            caption: "Spis treści startu w filmie.",
            width: 1600,
            height: 900,
          },
          {
            t: "p",
            text: "Z Claude korzystasz na trzy sposoby: w przeglądarce, w aplikacji na telefon i w aplikacji na komputer. Wszystkie trzy działają na darmowym planie i logujesz się wszędzie tym samym kontem, więc rozmowę zaczętą na telefonie skończysz na komputerze. Na start wystarczy przeglądarka albo telefon. Aplikacja na komputer przyda się dopiero na poziomie trzecim.",
          },
          {
            t: "p",
            text: "Konto zakładasz tak:",
          },
          {
            t: "list",
            items: [
              "Wejdź na [claude.ai](https://claude.ai) albo pobierz aplikację z oficjalnego sklepu. Sprawdź, że wydawcą jest Anthropic, bo w sklepach jest sporo podróbek z podobną nazwą i ikoną.",
              "Zaloguj się kontem Google albo adresem e-mail.",
              "Podaj prawdziwy numer komórkowy i przepisz kod z SMS. Bez tego konta nie założysz, a numer z internetowej bramki nie zadziała.",
              "Zanim napiszesz pierwszą wiadomość, wejdź w ustawienia prywatności. Sprawdź, czy Twoje rozmowy mogą służyć do ulepszania modeli, i wyłącz to, jeśli tego nie chcesz.",
            ],
          },
          {
            t: "p",
            text: "Do rozmowy nie wklejaj numeru PESEL, numeru konta, haseł, wyników badań ani danych klientów. Jeśli musisz pracować na takim dokumencie, zamień nazwiska i numery na coś ogólnego albo je zakryj. Krok po kroku zakładanie konta pokazuję w rozdziale [Jak założyć konto w Claude](https://www.youtube.com/watch?v=LaEbM3B53w4&t=534s).",
          },
          {
            t: "p",
            text: "Pierwsze pytanie piszesz inaczej niż w Google. Tam wpisujesz kilka słów kluczowych, tu piszesz pełne zdania, tak jakbyś mówił do kolegi, który zna się na temacie. Im więcej Claude wie o Twojej sytuacji, tym lepsza odpowiedź. Dobre polecenie, czyli po angielsku prompt, mówi, kim jesteś, czego potrzebujesz i w jakiej formie chcesz wynik.",
          },
          {
            t: "code",
            code: "Jadę z dwójką dzieci na tydzień nad morze w lipcu.\nCo spakować, żeby nie przesadzić?\nOdpowiedz krótko, w formie listy.",
          },
          {
            t: "p",
            text: "Zamiast dziesięciu linków dostajesz odpowiedź dopasowaną do siebie. Nie szukaj magicznej formułki: pisz, patrz na odpowiedź i poprawiaj. Rozdział [Jak zadać pierwsze pytanie](https://www.youtube.com/watch?v=LaEbM3B53w4&t=676s) pokazuje to na żywo.",
          },
          {
            t: "h2",
            id: "poziom-1",
            text: "Poziom 1: wszystko, co masz w samym czacie",
          },
          {
            t: "p",
            text: "Na tym poziomie niczego nie instalujesz ani nie podpinasz, a prawie wszystko działa za darmo. Przejdźmy przez funkcje po kolei, a przy każdej: co daje, czego potrzebujesz i co sprawdzić.",
          },
          {
            t: "p",
            text: 'Zdjęcie i dokument. Zrób telefonem zdjęcie pisma, które przyszło pocztą, zasłoń swoje dane i napisz: "Wyjaśnij mi prostym językiem, czego ode mnie chcą i do kiedy." Dostajesz trzy rzeczy: o co chodzi, co masz zrobić i jaki jest termin. To samo zadziała z paragonem, umową w PDF, instrukcją pralki po niemiecku albo zdjęciem tablicy po spotkaniu. Taka zdolność nazywa się multimodalnością. Jest w darmowym planie. Zobacz [rozdział o zdjęciu i dokumencie](https://www.youtube.com/watch?v=LaEbM3B53w4&t=817s).',
          },
          {
            t: "p",
            text: "Tryb głosowy. Włączasz go w aplikacji na telefon, mówisz, a Claude odpowiada na głos i możesz mu przerwać w pół zdania. Inne języki niż angielski są w trybie głosowym wciąż w wersji testowej, więc zanim zaczniesz, sprawdź w ustawieniach głosu, czy jest tam polski. Język rozmowy wybierasz tam osobno od języka menu.",
          },
          {
            t: "p",
            text: "Wyszukiwanie w internecie. Gdy pytasz o coś, co dzieje się teraz, na przykład o ceny albo przepisy, Claude szuka w sieci i podaje linki do źródeł. Powiedz mu wprost, żeby podał, skąd to wie. Kliknij w link za każdym razem, gdy coś Cię zaskoczy. Jest też tryb Research, który robi wiele wyszukiwań jedno po drugim i po kilku minutach oddaje raport ze źródłami. Wymaga płatnego planu i zużywa limit szybciej niż zwykła rozmowa. Zobacz [rozdział o szukaniu w internecie](https://www.youtube.com/watch?v=LaEbM3B53w4&t=994s).",
          },
          {
            t: "code",
            code: "Jakie są w tym roku zasady zwrotu towaru kupionego przez internet w Polsce?\nPodaj źródła i zaznacz, które informacje są oficjalne.",
          },
          {
            t: "p",
            text: "Zmyślanie. To jedyny rozdział, który polecam obejrzeć w całości. AI potrafi zmyślić przepis, liczbę albo cytat z pełnym przekonaniem, a nazywa się to [halucynacją](/slowniczek/halucynacja). W 2023 roku w Nowym Jorku prawnicy złożyli w sądzie pismo z wyrokami wymyślonymi przez ChatGPT, takie sprawy się nigdy nie odbyły, a sąd ukarał ich grzywną 5 tysięcy dolarów. Zasada brzmi: Claude pisze, a Ty odpowiadasz za fakty. Liczby, daty, przepisy i nazwiska sprawdzasz w źródle. Jak to robić, pokazuję w rozdziale [Dlaczego Claude zmyśla fakty](https://www.youtube.com/watch?v=LaEbM3B53w4&t=1154s).",
          },
          {
            t: "p",
            text: 'Dwa sposoby, które zmniejszają ryzyko. Po pierwsze, wklej własny materiał, na przykład regulamin, i pytaj o niego zamiast pytać z pamięci. Po drugie, poproś o tabelę, w której przy każdym zdaniu stoi cytat ze źródła, a obok kolumna "zgadza się / nie jestem pewien":',
          },
          {
            t: "code",
            code: "Dla każdego zdania odpowiedzi podaj w tabeli:\n1. cytat z mojego dokumentu, który je potwierdza,\n2. ocenę: zgadza się / nie jestem pewien / nie znalazłem.",
          },
          {
            t: "p",
            text: "**Uwaga:** przy pieniądzach, zdrowiu i prawie zawsze sprawdź odpowiedź w źródle albo u człowieka, który się na tym zna. Umowa od Claude to szkic, a nie porada prawna. Grzyba z lasu też nie zjadaj tylko dlatego, że AI powiedziało, że jest jadalny.",
          },
          {
            t: "img",
            src: "/blog/claude-od-zera-darmowy-kurs/card1.webp",
            alt: "Karta rozdziału z filmu: poziom 1, rozdział 6 z 39, Dlaczego Claude zmyśla fakty?",
            caption: "Rozdział o zmyślaniu faktów.",
            width: 1600,
            height: 900,
          },
          {
            t: "p",
            text: 'Pliki. Claude robi prawdziwe pliki: Excela, Worda, PowerPointa i PDF, które pobierasz zamiast kopiować tekst. Napisz na przykład: "Zrób mi arkusz z domowym budżetem na rok, kategorie wydatków, miesiące w kolumnach i sumy, które liczą się same." Otwórz plik i sprawdź, czy formuły działają. Jeśli nic się nie pojawia, wejdź w ustawienia, w zakładkę Capabilities, i włącz opcję Create and Edit Files (tworzenie i edycja plików). Szczegóły w rozdziale [Jak Claude robi Excela, Worda i PDF](https://www.youtube.com/watch?v=LaEbM3B53w4&t=1298s).',
          },
          {
            t: "p",
            text: "Artefakty. To małe narzędzia i dokumenty, które powstają obok rozmowy, na przykład kalkulator wydatków na paliwo, quiz do słówek albo planer treningów. Możesz je zapisać i poprawiać kolejnymi wiadomościami. Artefakt możesz też udostępnić linkiem, a zmiany pojawiają się pod tym samym adresem, więc nie krążą pliki w 10 wersjach. Na darmowym planie udostępnisz linkiem dokumenty, slajdy i arkusze, jeśli konto ma co najmniej 30 dni. W filmie mówię, że nie jestem pewien, czy odbiorca bez konta otworzy taki link. Sprawdziłem 25 grudnia: zwykle otworzy, ale arkusze i starsze dokumenty wymagają zalogowania. [Rozdział o artefaktach](https://www.youtube.com/watch?v=LaEbM3B53w4&t=1427s).",
          },
          {
            t: "p",
            text: "Claude Design. To osobne narzędzie do prezentacji i projektów wizualnych: po lewej rozmawiasz, po prawej powstaje projekt, który możesz klikać, komentować i eksportować do PDF albo PowerPointa. Jest też w darmowym planie, z mniejszym limitem. Najważniejsza rada: im dokładniej opiszesz, co ma być na slajdzie, jakie czcionki i ile slajdów, tym lepszy wynik. Na płatnym planie wgraj swoje kolory, czcionki i logo jako system marki, a wszystko, co powstaje, będzie wyglądać jak Twoje. [Rozdział o Claude Design](https://www.youtube.com/watch?v=LaEbM3B53w4&t=1542s).",
          },
          {
            t: "img",
            src: "/blog/claude-od-zera-darmowy-kurs/card2.webp",
            alt: "Karta rozdziału z filmu: poziom 1, rozdział 13 z 39, Czym jest Claude Design?",
            caption: "Rozdział o Claude Design.",
            width: 1600,
            height: 900,
          },
          {
            t: "p",
            text: "Pięć codziennych zastosowań, które możesz zrobić na darmowym planie. Każde zacznij od polecenia, które da się skopiować:",
          },
          {
            t: "list",
            items: [
              'Wyjazd: "Lecę z Gdańska w lipcu, z dzieckiem, budżet taki i taki. Zrób plan dzień po dniu i porównanie lotów i hoteli w artefakcie." Cen i dostępności i tak sprawdź na stronie przewoźnika, zanim zapłacisz.',
              'Posty: "Prowadzę mały sklep z rowerami. Zrób plan 20 postów na Facebooka na kwiecień, krótkie podpisy, bez hasztagów." Przeczytaj każdy tekst przed publikacją i usuń to, co brzmi jak napisane przez maszynę.',
              'Pisma: "Przygotuj projekt reklamacji" albo umowy sprzedaży samochodu z danymi, ceną i warunkami. To szkic. Przy dużych pieniądzach pokaż go prawnikowi.',
              "Komputer: opisz problem albo wrzuć zrzut ekranu z błędem. Zanim zgodzisz się na usunięcie czegokolwiek, zapytaj, co dokładnie to robi i czy da się to cofnąć, a ważne pliki skopiuj.",
              'Nauka: "Wytłumacz mi fakturę za prąd jak komuś, kto nic o tym nie wie, a potem zadaj mi trzy pytania sprawdzające." Claude nie męczy się pytaniem zadanym dziesięć razy.',
            ],
          },
          {
            t: "p",
            text: "Projekty i pamięć. Projekt to osobne miejsce na jedną sprawę, z własnymi dokumentami i instrukcją. Weźmy remont mieszkania: wgraj plan, wyceny i umowę z ekipą, a w instrukcji napisz, żeby pilnował budżetu i terminów. Od tej pory każda rozmowa w projekcie zna te dokumenty. Znajdziesz je w lewym menu pod nazwą Projects, a na darmowym planie możesz mieć ich najwyżej 5. W ustawieniach raz napiszesz, kim jesteś i jak Claude ma odpowiadać, a pamięć Claude buduje sam: zawsze zobaczysz, co pamięta, i możesz to poprawić albo usunąć. Zobacz [rozdział o projektach](https://www.youtube.com/watch?v=LaEbM3B53w4&t=2485s) i [o pamięci](https://www.youtube.com/watch?v=LaEbM3B53w4&t=2611s).",
          },
          {
            t: "code",
            code: "Mam dwoje dzieci, pracuję jako księgowa, odpowiadaj mi krótko.\nZapamiętaj, że rok rozliczeniowy w mojej firmie zaczyna się w kwietniu.",
          },
          {
            t: "p",
            text: 'Pamięć z innego czatu. Jeśli używałeś ChatGPT, nie zaczynasz od zera. W ustawieniach Claude wybierz Import Pamięci, skopiuj gotowe polecenie, wklej je do ChatGPT, a odpowiedź wklej z powrotem do Claude. Dostępne w darmowym planie. Claude potrafi też przeszukać stare rozmowy ("Znajdź naszą rozmowę o umowie najmu i kontynuujmy"), a rozmowa w trybie incognito nie zapisuje się w historii i nie jest później przeszukiwana. [Rozdział o przenoszeniu pamięci](https://www.youtube.com/watch?v=LaEbM3B53w4&t=2696s).',
          },
          {
            t: "p",
            text: "Model i wysiłek. W okienku czatu wybierasz model: najmocniejszy w tym filmie to Fable, za nim Opus i Sonnet, a najlżejszy to Haiku. Darmowy plan ma Sonnet i Haiku, a Opus jest w płatnych. Fable jest w cenie dopiero od planu Max, a w planie Pro płacisz za niego dodatkowo. Obok wybierasz poziom wysiłku (low, medium, high, extra high, max): wyższy daje dokładniejsze odpowiedzi, ale trwa dłużej i szybciej zużywa limit. Na start zostaw ustawienia domyślne, a mocniejszy model i wyższy wysiłek włączaj dopiero przy trudnych rzeczach. [Którego modelu użyć](https://www.youtube.com/watch?v=LaEbM3B53w4&t=2854s).",
          },
          {
            t: "p",
            text: "Limity i cena. Claude liczy pracę w tokenach, czyli małych kawałkach tekstu. Im dłuższa rozmowa, tym więcej tekstu bierze pod uwagę przy każdej odpowiedzi, więc limit znika szybciej. Limity są dwa: sesja, która odnawia się po 5 godzinach od pierwszej wiadomości, oraz limit tygodniowy, wspólny dla przeglądarki, komputera i telefonu. Limitu sesji nie ma tylko plan Ultra na zweryfikowanym koncie (stan na 25 grudnia 2026). Ile zostało, zobaczysz w ustawieniach w zakładce Usage. Cztery sposoby, żeby nie przepalać: nowy temat to nowa rozmowa, stałe dokumenty wgraj raz do projektu, do prostych rzeczy użyj lżejszego modelu i wrzucaj tylko potrzebne pliki. [Skąd się biorą limity](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3054s).",
          },
          {
            t: "p",
            text: "Ceny z 25 grudnia 2026, bez podatku: darmowy plan z limitami, plan Pro za 20 dolarów miesięcznie, Max za 100 dolarów (5 razy więcej niż Pro) i Ultra za 200 dolarów dla osób pracujących z Claude na co dzień. Moja rada: jeśli przez 2 albo 3 tygodnie na darmowym planie regularnie trafiasz w limit, Claude Ci się naprawdę przydaje. Wtedy weź Pro na miesiąc i sprawdź, czy różnica jest warta pieniędzy. Gdy Claude nie odpowiada, najpierw sprawdź, czy to nie limit, a potem [status.claude.com](https://status.claude.com), gdzie Anthropic pokazuje awarie. [Ile kosztuje Claude](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3236s).",
          },
          {
            t: "p",
            text: "Zadanie na koniec poziomu: zrób telefonem zdjęcie jakiegoś pisma albo rachunku i poproś Claude, żeby wytłumaczył je prostymi słowami. Sygnał do wejścia wyżej: łapiesz się na tym, że ciągle kopiujesz do Claude maile, pliki albo terminy z kalendarza.",
          },
          {
            t: "h2",
            id: "poziom-2",
            text: "Poziom 2: Claude zagląda do Twoich aplikacji",
          },
          {
            t: "img",
            src: "/blog/claude-od-zera-darmowy-kurs/card3.webp",
            alt: "Karta rozdziału z filmu: poziom 2, rozdział 4 z 19, Jak podpiąć Gmaila i kalendarz?",
            caption: "Rozdział o Gmailu i kalendarzu.",
            width: 1600,
            height: 900,
          },
          {
            t: "p",
            text: "Zasada na ten poziom: Claude widzi tylko to, co mu dasz, i tylko to, do czego Ty masz dostęp. Podpinasz pocztę, to widzi pocztę. Podpinaj tylko to, czego potrzebujesz, a firmowych danych nie podawaj bez zgody szefa albo działu IT. Zobacz [wstęp do poziomu drugiego](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3430s).",
          },
          {
            t: "p",
            text: "Konektor to gotowe połączenie Claude z aplikacją. W lewym menu wejdź w zakładkę Plugins, wyszukaj aplikację (jest ich ponad 1000), kliknij połącz i zaloguj się na swoje konto. Podpinasz raz. Na telefonie często trzeba podpiąć osobno, więc to sprawdź. Konektory z katalogu działają też na darmowym planie, ale własny konektor spoza katalogu dostaniesz tam tylko jeden. Za konektorami stoi standard o nazwie [MCP](https://modelcontextprotocol.io): mały program (serwer), który mówi Claude, gdzie jest poczta, gdzie pliki i jak z nich korzystać. Ty tylko klikasz połącz.",
          },
          {
            t: "p",
            text: "Gmail, Kalendarz i Dysk Google to pierwsza rzecz, którą podpina prawie każdy. Potem możesz pytać zwykłym językiem. Claude odpowiada z odnośnikami do konkretnych wiadomości, może przygotować odpowiedź, a nawet ją wysłać. [Rozdział o Gmailu i kalendarzu](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3581s).",
          },
          {
            t: "code",
            code: "Jakie mam spotkania w tym tygodniu i na które muszę coś przygotować?\nZnajdź maila od przewoźnika z numerem przesyłki.\nPrzygotuj odpowiedź na ostatnią wiadomość od klienta, ale jej nie wysyłaj.",
          },
          {
            t: "p",
            text: "**Uwaga:** w trybie manual Claude pyta o zgodę, zanim wyśle e-mail. W trybie auto, który na płatnych planach może być ustawiony od początku, potrafi wysłać go bez pytania, a w trybie Bypass nie pyta praktycznie wcale. Tryb widzisz w okienku wiadomości. Na początku ustaw manual i nie dawaj Claude wysyłania poczty bez Twojego kliknięcia.",
          },
          {
            t: "p",
            text: 'Wbudowane połączenie z Google działa z jednym kontem naraz: drugie zastąpi pierwsze. Są dwa obejścia. Pierwsze to zewnętrzna firma, na przykład Composio, która robi jedno połączenie z wieloma kontami. Drugie, z którego sam korzystam, to własny serwer MCP na komputerze. Działa tylko przy włączonym komputerze i wymaga haseł aplikacji. Najprościej poproś Claude o pomoc: "Zrób mi multiskrzynkę, która łączy kilka kont Gmail przez serwer MCP, i powiedz mi, jakie konto aplikacji muszę podać i gdzie je znaleźć." Zobacz [rozdział o kilku kontach](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3747s).',
          },
          {
            t: "p",
            text: "Jeśli Twoja firma pracuje na Microsoft, jest osobny konektor do Microsoft 365: Outlook, Teams, OneDrive i SharePoint. Claude potrafi też działać wewnątrz Excela, Worda, PowerPointa i Outlooka jako dodatek z boku okienka oraz przenosić dane między plikami, na przykład z arkusza do prezentacji. Potrzebujesz do tego płatnego planu (wystarczy Pro) i zainstalowanego dodatku. Ja pracuję na Linuksie, więc tego nie pokazałem na żywo. [Rozdział o Microsoft 365](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3820s).",
          },
          {
            t: "p",
            text: 'Inne aplikacje to na przykład Notion (notatki i plany), Canva (grafiki), Slack (rozmowy w zespole) i Figma (projekty wyglądu). Zanim zbudujesz większy układ, poproś Claude o rozrysowanie: "Daj mi trzy sposoby, jak osiągnąć taki wynik, z plusami i minusami, w tym darmowy." Uważaj na konektory i skille pobrane z internetu od nieznanych osób: mogą wysyłać Twoje pliki do obcych. [Rozdział o aplikacjach](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3952s).',
          },
          {
            t: "p",
            text: "Obrazy, muzyka i wideo. Claude sam nie robi zdjęć ani ilustracji, muzyki ani filmów. Jeśli chcesz tylko to, prościej będzie w ChatGPT albo Gemini. Ja używam Claude do wszystkiego, tylko podpinam narzędzia: do grafik fal.ai, do notatek ze spotkań Fireflies, a do muzyki i wideo lokalne silniki na komputerze. Z Canvą Claude zrobi gotowy projekt, ale często szuka drogi na skróty z gotowych szablonów, więc napisz wprost, że ma zrobić coś od zera. Gdy nagrywasz spotkanie, uprzedź uczestników, a cudzego głosu bez zgody nie używaj.",
          },
          {
            t: "p",
            text: "W planach firmowych Claude może dołączyć do spotkania w Google Meet jako widoczny uczestnik, od razu informuje wszystkich, że jest, robi notatki i rysuje tablicę z planem. To była wtedy wersja testowa. Poziom drugi zamknij zadaniem: podepnij jedną aplikację i sprawdź, czy realnie Ci pomaga, a nie jest tylko ciekawostką. Sygnał do wejścia wyżej: co tydzień prosisz Claude o to samo i za każdym razem tłumaczysz wszystko od nowa.",
          },
          {
            t: "h2",
            id: "poziom-3",
            text: "Poziom 3: Claude pracuje za Ciebie",
          },
          {
            t: "img",
            src: "/blog/claude-od-zera-darmowy-kurs/card4.webp",
            alt: "Karta rozdziału z filmu: poziom 3, rozdział 5 z 32, Jak Claude sam klika po stronach?",
            caption: "Rozdział o Claude w przeglądarce.",
            width: 1600,
            height: 900,
          },
          {
            t: "p",
            text: 'Czat to rozmowa krok po kroku. Zlecenie to cel, który opisujesz, a Claude sam pracuje na Twoich plikach, w przeglądarce i w podpiętych narzędziach, a Ty wracasz do gotowego wyniku. Praktyczna granica: jeśli sprawa zamyka się w kilku wiadomościach, to rozmowa, a jeśli to pół godziny pracy, na przykład "uporządkuj ten folder i zrób z niego raport", to zlecenie. W planach Pro, Max i Ultra Anthropic łączy czat i co-work w jedno. Dłuższe zadania działają na serwerach Anthropic, więc możesz zamknąć laptopa, a praca idzie dalej. Wyjątek: praca na plikach na Twoim komputerze wymaga włączonego komputera. [Czym różni się rozmowa od zlecenia](https://www.youtube.com/watch?v=LaEbM3B53w4&t=4627s).',
          },
          {
            t: "p",
            text: "Kto go pilnuje? Na płatnych planach Claude zwykle pracuje w trybie auto: nie pyta o zgodę przy każdym kroku, a jego działania sprawdza automat. Przy ważnych plikach albo gdy coś ma zostać wysłane, przełącz w okienku wiadomości na tryb manual, wtedy pyta przed każdym działaniem. Opcja Bypass pyta jeszcze mniej. [Tryb auto i manual](https://www.youtube.com/watch?v=LaEbM3B53w4&t=4753s).",
          },
          {
            t: "p",
            text: "Claude w przeglądarce. Dodatek [Claude in Chrome](https://claude.com/claude-in-chrome) instalujesz ze sklepu Chrome (potrzebny jest płatny plan; oficjalnie działa tylko w Chrome, ja używam go też w Brave), logujesz się i otwierasz panel z boku. Piszesz, co ma zrobić, a on klika, wpisuje i wypełnia formularze.",
          },
          {
            t: "code",
            code: "Znajdź mi trzy oferty wynajmu samochodu w Gdańsku na przyszły weekend i porównaj ceny.",
          },
          {
            t: "p",
            text: 'Płatności i zakupy Claude zostawia Ci do potwierdzenia, więc nie omijaj tego na początku. Najważniejsze zagrożenie to [prompt injection](/slowniczek/prompt-injection): na stronach albo w mailach bywają ukryte instrukcje, nawet białą, malutką czcionką, które mają oszukać model, żeby wykradł Twoje dane albo zrobił coś niebezpiecznego. Instrukcja w ustawieniach pomaga, ale nie daje gwarancji. Lepiej powiedz wprost: "Przy każdej niebezpiecznej akcji zatrzymaj się i poproś mnie o pozwolenie." I nie każ szukać podejrzanych rzeczy. [Zakupy i bezpieczeństwo](https://www.youtube.com/watch?v=LaEbM3B53w4&t=4896s). Cały rozdział o przeglądarce: [Jak Claude sam klika po stronach](https://www.youtube.com/watch?v=LaEbM3B53w4&t=4796s).',
          },
          {
            t: "p",
            text: "Zadania zaplanowane. Ustawiasz zadanie i godzinę, a Claude robi je sam: codziennie, co tydzień albo o wybranej porze. Pomysły: co rano krótki raport z poczty i kalendarza, co poniedziałek podsumowanie tego, co działo się w zespole, co piątek zestawienie wydatków. Potrzebny jest płatny plan, wystarczy Pro. Jeśli zadanie używa plików z Twojego komputera, komputer musi być włączony. Zadanie zaplanowane robi to, co raz mu opiszesz. [Jak Claude pracuje, gdy śpisz](https://www.youtube.com/watch?v=LaEbM3B53w4&t=5056s).",
          },
          {
            t: "code",
            code: "Codziennie o 7:30 przejrzyj moją pocztę i kalendarz.\nZrób krótki raport: co jest pilne, jakie mam dziś spotkania, na co muszę odpowiedzieć.",
          },
          {
            t: "p",
            text: 'Skill to zapisany sposób zrobienia konkretnej rzeczy: folder z instrukcjami, czasem ze skryptami. Jeśli co tydzień tłumaczysz Claude, jak ma wyglądać Twój raport, zapisz to raz. Skill robisz rozmową: dopracuj z Claude raport, aż będzie taki, jak chcesz, i napisz "Zapisz, jak to zrobiliśmy, jako skill". Ja dopisuję jeszcze: "Zapisz ścieżkę, którą przeszliśmy, jako lekcję", żeby nie powtarzać błędów. Dobry moment na skill to trzeci raz, gdy tłumaczysz to samo. MCP daje dostęp do narzędzia, a skill uczy, jak z niego dobrze korzystać. Skille działają w darmowym planie. [Czym jest skill](https://www.youtube.com/watch?v=LaEbM3B53w4&t=5203s).',
          },
          {
            t: "p",
            text: "Skill [caveman](https://github.com/JuliusBrussee/caveman) sprawia, że Claude mówi jak jaskiniowiec: same konkrety, bez uprzejmości, więc zużywa mniej limitu. Używam go do pracy technicznej, a do tekstów dla ludzi zwykłego języka i skilla [Humanizer](https://github.com/blader/humanizer). Gotowe skille znajdziesz w zakładce Plugins, a cudze z internetu pobieraj tylko ze sprawdzonych źródeł: ukryte instrukcje w skillu mogą wykraść dane. Najlepiej zrób własny, na podstawie tego, co już ktoś zbudował. [Caveman i limit](https://www.youtube.com/watch?v=LaEbM3B53w4&t=5353s).",
          },
          {
            t: "p",
            text: "**Zasób:** [Desktop Commander](https://desktopcommander.app) to rozszerzenie niezależne od Anthropic, więc pobieraj je tylko z oficjalnej strony i szukaj oficjalnego repozytorium, a nie reklam. Daj mu dostęp do jednego folderu i poszerzaj go dopiero, gdy widzisz, że wszystko działa.",
          },
          {
            t: "p",
            text: 'Ręce na komputerze. Do pracy na plikach potrzebujesz aplikacji Claude na komputer ([pobierz tutaj](https://claude.com/download)), bo sama strona nie wystarczy. W aplikacji instalujesz rozszerzenia, a każde daje dostęp do konkretnej rzeczy, na przykład do folderu z fakturami. Desktop Commander jest najmocniejszym z nich: pisze i czyta pliki, uruchamia programy i pracuje w terminalu. Zacznij od prostego zadania na jednym folderze: "Znajdź w tym folderze niepotrzebne pliki, wypisz je i zdecyduj, które można bezpiecznie usunąć, ale niczego nie usuwaj bez mojej zgody." Przy takiej pracy używaj mocniejszego modelu, bo ryzyko błędu jest mniejsze. [Jak dać Claude ręce](https://www.youtube.com/watch?v=LaEbM3B53w4&t=5602s).',
          },
          {
            t: "p",
            text: '[Obsidian](https://obsidian.md) to darmowy program do notatek, w którym każda notatka jest zwykłym plikiem na Twoim komputerze. To drugi, własny mózg AI: na początku pracy Claude czyta notatki i wie, jakie są projekty i zasady, a po pracy dopisuje nowe. Nie komplikuj tego, jak ja na początku. Wystarczy powiedzieć: "Tu jest folder Obsidiana, korzystaj z niego i zapisz to do stałej pamięci." Bez Obsidiana działa zwykły folder z plikami tekstowymi. [Obsidian jako mózg AI](https://www.youtube.com/watch?v=LaEbM3B53w4&t=5933s).',
          },
          {
            t: "p",
            text: "Własne programy. Do tego służy [Claude Code](https://claude.com/product/claude-code): osobne narzędzie, w którym Claude pisze kod, uruchamia go i poprawia. Potrzebujesz płatnego planu i trochę wiedzy o architekturze i bezpieczeństwie, jeśli chcesz na tym zarabiać. Nie zaczynaj od tego, jeśli dopiero poznajesz AI, bo łatwo się zniechęcić. Mój system i programy: [kamiljan.com/claude](https://kamiljan.com/claude?utm_source=youtube&utm_medium=long&utm_campaign=kurs-claude), [GitHub](https://github.com/kamiljan11) oraz [Video Pipeline](https://github.com/kamiljan11/video-pipeline). [Czym jest Claude Code](https://www.youtube.com/watch?v=LaEbM3B53w4&t=6112s).",
          },
          {
            t: "p",
            text: "Zadanie na koniec poziomu: weź jedną rzecz, którą robisz co tydzień albo codziennie, dopracuj ją z Claude i zamień w skill albo zadanie zaplanowane. Zaczynaj od małych uprawnień i dokładaj je, gdy widzisz, że wszystko działa.",
          },
          {
            t: "h2",
            id: "poziom-4",
            text: "Poziom 4: mój system od kuchni",
          },
          {
            t: "img",
            src: "/blog/claude-od-zera-darmowy-kurs/card5.webp",
            alt: "Karta z filmu: spis treści poziomu 4, Jak pracuję z Claude od środka, z Kamilem w ramce",
            caption: "Spis treści poziomu czwartego.",
            width: 1600,
            height: 900,
          },
          {
            t: "p",
            text: "Ten poziom nie jest potrzebny do dobrego korzystania z Claude. Pokazuje, z czego składa się moja codzienna praca, żebyś wiedział, że taka droga istnieje. Agent to Claude, który sam wykonuje zadania w wielu krokach: sięga po narzędzia, szuka, otwiera pliki i sprawdza wynik. Subagenci to pomocnicy, których główny Claude uruchamia do części pracy. U mnie najmocniejszy model robi plan i ryzykowne rzeczy, Opus na średnim wysiłku jest głównym agentem, a lżejsze Sonnety wykonują kolejne kroki. Haiku nie używam. [Claude jako zespół](https://www.youtube.com/watch?v=LaEbM3B53w4&t=6594s).",
          },
          {
            t: "p",
            text: "Instrukcja to nie zabezpieczenie: Claude może o zasadzie zapomnieć. Dlatego są hooki, czyli małe programy uruchamiane w konkretnym momencie, na przykład zanim Claude wykona polecenie albo zanim powie, że skończył. U mnie sprawdzają, czy nie próbuje uruchomić niebezpiecznej komendy, i nie pozwalają mu zgłosić końca, dopóki nie sprawdzi swojej pracy. Drugi bezpiecznik to recenzenci: osobni agenci, którzy nie widzą rozmowy, w której praca powstała, więc nie da się ich przekonać tłumaczeniem. Mam ich dziewięciu i patrzą pod kątem bezpieczeństwa, wygody użytkownika i jakości kodu. [Hooki i zabezpieczenia](https://www.youtube.com/watch?v=LaEbM3B53w4&t=6753s).",
          },
          {
            t: "p",
            text: "Gdy działa kilka rozmów naraz, łatwo się zgubić. Dlatego mam orkiestratora: jedna rozmowa, której jedynym zadaniem jest sprawdzać, gdzie co stoi, budzić zadania, które utknęły, i odpowiadać, co się dzieje. Całość nazwałem Higher Mind: ktoś pilnuje, ktoś wykonuje, ktoś inny sprawdza. Są w nim skille z zasadami, hooki, recenzenci, pamięć między rozmowami i testy, czyli małe programy sprawdzające, czy kod działa. Opis jest na [kamiljan.com/claude](https://kamiljan.com/claude?utm_source=youtube&utm_medium=long&utm_campaign=kurs-claude), a kod na [Coding Higher Mind](https://github.com/kamiljan11/coding-higher-mind). Sprawdź, czy działa u Ciebie, bo ja pracuję na Linuksie. [Wiele rozmów naraz](https://www.youtube.com/watch?v=LaEbM3B53w4&t=6888s).",
          },
          {
            t: "p",
            text: "Gdy mnie nie ma, pracują zadania zaplanowane. W grudniu 2026 mam ich około 20: jedno zbiera nowości o AI, inne wysyła maile, które zatwierdziłem, a jeszcze inne porządkuje notatki. Uwaga: zadanie zaplanowane potrafi po cichu przestać działać, więc mam osobny program, który sprawdza, czy się wykonują, wysyła powiadomienie na telefon i wznawia te, które można. Do tego ponad 60 małych programów w tle, tak zwanych cron albo timer: robią kopie notatek, haseł i baz danych, a raz w tygodniu sprawdzają biblioteki pod kątem luk bezpieczeństwa. [Cron i timery](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7268s).",
          },
          {
            t: "p",
            text: "API to sposób, w jaki programy rozmawiają ze sobą bez człowieka. Do poziomów od pierwszego do trzeciego go nie potrzebujesz. Claude API rozlicza się osobno: płacisz za to, co zużyjesz. Plany Max i Ultra dają na nie co miesiąc 100 i 200 dolarów (stan na 25 grudnia 2026). Ja używam API YouTube i Google Maps, a do grafik fal.ai. Miałem też wirtualny numer telefonu w Twilio, do prób z telefonami i SMS-ami, i oddałem go w czerwcu 2026. [Czym jest API](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7345s).",
          },
          {
            t: "p",
            text: "Klucz API to sekret. Zakładasz konto w usłudze, generujesz klucz w panelu i nigdy nie wklejasz go do czatu. Na początek wyłącz automatyczne doładowanie, płać z góry (na przykład 20 dolarów) i ustaw alert, gdy środki się kończą. Ja mam prawie 200 kluczy i trzymam je w sejfie [Infisical](https://infisical.com): gdy Claude potrzebuje klucza, uruchamia program, który prosi sejf, a sejf podaje klucz bezpośrednio temu programowi, więc Claude nie musi go widzieć. [Gdzie trzymać klucze](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7550s).",
          },
          {
            t: "p",
            text: "Kod trzymam na GitHubie, który zapisuje każdą wersję, więc zawsze wrócę do stanu sprzed zmiany. Do testów używam [Dockera](https://www.docker.com): aplikacja działa w odizolowanym kontenerze, więc testuję ją na kopii bazy na laptopie, a nie na tej, na której pracują klienci. Maszyna wirtualna to osobny komputer w komputerze: odpalam w niej testy zamiast płacić za minuty na cudzych serwerach, a jeśli kod jest zły, szkoda zostaje w maszynie. [GitHub](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7692s) i [maszyna wirtualna](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7833s).",
          },
          {
            t: "p",
            text: "Lokalne modele AI możesz zainstalować na swoim laptopie, a bez dostępu do internetu nie wyślą niczego w świat. Są jednak słabsze i wolniejsze niż Claude, więc to opcja na dane, których nie chcesz wysyłać do chmury. [Czy AI może działać lokalnie](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7881s). [n8n](https://n8n.io) to darmowe narzędzie do automatyzacji, w którym łączysz aplikacje w łańcuchy z klocków. Robi zawsze dokładnie to samo krok po kroku, chyba że wstawisz w środku bramkę AI. U mnie działał w tle do grudnia 2026, potem ostatnie zadanie przejął zwykły timer. [Czym jest n8n](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7989s).",
          },
          {
            t: "h2",
            id: "dalej",
            text: "Co dalej po tym poradniku",
          },
          {
            t: "p",
            text: "Z całego filmu zapamiętaj trzy rzeczy z poziomu czwartego: zabezpieczenia, czyli hooki, które pilnują pracy; podział na mocny model, który planuje, i lżejsze, które wykonują; oraz zasadę, że hasła i klucze trzymasz w sejfie, a nie w rozmowie. Wszystkiego nie nauczysz się na raz. Potraktuj film jako mapę, a ten poradnik jako listę kroków do odhaczenia.",
          },
          {
            t: "list",
            items: [
              "Poziom 1: konto, prywatność, zdjęcia i dokumenty, szukanie w sieci, pliki, artefakty, projekty i pamięć. Fakty sprawdzasz w źródle, a nowy temat to nowa rozmowa.",
              "Poziom 2: konektory i MCP do poczty, kalendarza, Microsoft 365 i innych aplikacji. Podpinaj tylko to, czego potrzebujesz.",
              "Poziom 3: zlecenia zamiast rozmów, Claude w przeglądarce, zadania zaplanowane, skille, Desktop Commander, Obsidian i Claude Code. Zaczynaj od małych uprawnień.",
              "Poziom 4: agenci, hooki, recenzenci, orkiestrator, API, sejf na klucze, Docker i n8n. To mapa, nie obowiązek.",
            ],
          },
          {
            t: "p",
            text: "Film z nagraniem całości obejrzysz tutaj: [Claude od zera, darmowy kurs po polsku](https://www.youtube.com/watch?v=LaEbM3B53w4). Rozdziały pozwalają skoczyć tam, gdzie potrzebujesz, a nagrania ekranu krok po kroku będą w płatnym kursie, o którym piszę w opisie filmu. Cały mój system opisuję na [kamiljan.com/claude](https://kamiljan.com/claude?utm_source=youtube&utm_medium=long&utm_campaign=kurs-claude).",
          },
          {
            t: "p",
            text: "Którą jedną rzecz, którą robisz co tydzień, zamienisz najpierw w skill albo zadanie zaplanowane?",
          },
        ],
      },
      en: {
        title: "Claude from scratch: 4 levels, from your first question to AI that works for you",
        description:
          "A free guide in Polish and English: account and privacy, chat, connectors, tasks for Claude and my own working setup. Exact clicks, ready prompts and things to check.",
        lead: "This guide walks through 4 levels of Claude, from creating an account to AI that works while you are away. Every step has clicks, ready prompts and one thing to check. I recorded it all in one film of 2 hours 18 minutes, and this is the version you can follow step by step. [Watch the film on YouTube](https://www.youtube.com/watch?v=LaEbM3B53w4).",
        blocks: [
          {
            t: "p",
            text: "The levels are stairs. On the first you only ask, on the second Claude looks into your apps, on the third it does things for you at a set time, and the fourth shows how I work from the inside. You do not have to climb to the top: if you are just starting, stopping after level two is perfectly fine. The film is split into chapters, so every section below links to the place where I show it on screen.",
          },
          {
            t: "youtube",
            id: "LaEbM3B53w4",
            title:
              "Claude from scratch: 4 levels, from your first question to AI that works for you",
            poster: "/blog/claude-od-zera-darmowy-kurs/poster-en.webp",
          },
          {
            t: "p",
            text: "**Warning:** I checked the plans, prices and limits on Anthropic's price list and help pages on 25 December 2026; the rest is the state at the beginning of December. Claude changes every few weeks, so if you read this later, something may have moved. You can check the current state in Anthropic's help pages or simply ask Claude, who will look it up. (The film and its chapter titles are in Polish.)",
          },
          {
            t: "h2",
            id: "start",
            text: "Start: account, privacy and your first question",
          },
          {
            t: "p",
            text: 'Claude is an AI assistant made by Anthropic. Technically it is a large language model: a program trained on an enormous amount of text that builds an answer word by word, choosing what is most probable. One rule for this whole guide follows from that: the model does not check facts in any database, so it can get them wrong. When people say "Claude", they mean either the model that writes the answers or the app in which you talk to it. It is a French name, read roughly as "Klod".',
          },
          {
            t: "img",
            src: "/blog/claude-od-zera-darmowy-kurs/toc1.webp",
            alt: "Card from the film: the table of contents of the start part, chapters on the account and the first question, with Kamil in a frame in the corner",
            caption: "Table of contents of the start part.",
            width: 1600,
            height: 900,
          },
          {
            t: "p",
            text: "You can use Claude in three ways: in a browser, in the phone app and in the desktop app. All three work on the free plan and you log in with the same account everywhere, so a conversation started on the phone can be finished on the computer. To start, a browser or a phone is enough. The desktop app only becomes useful at level three.",
          },
          {
            t: "p",
            text: "To create the account:",
          },
          {
            t: "list",
            items: [
              "Go to [claude.ai](https://claude.ai) or install the app from an official store. Check that the publisher is Anthropic, because the stores are full of fakes with a similar name and icon.",
              "Log in with a Google account or an e-mail address.",
              "Give a real mobile number and type in the SMS code. Without it you cannot create the account, and a number from an internet gateway will not work.",
              "Before you write the first message, open the privacy settings. Check whether your conversations may be used to improve the models, and switch that off if you do not want it.",
            ],
          },
          {
            t: "p",
            text: "Do not paste personal ID numbers, bank account numbers, passwords, test results or client data into the chat. If you must work on such a document, replace names and numbers with something generic or cover them. The chapter [How to create a Claude account](https://www.youtube.com/watch?v=LaEbM3B53w4&t=534s) shows the sign-up step by step.",
          },
          {
            t: "p",
            text: "You write the first question differently than in Google. There you type a few keywords, here you write full sentences, as if talking to a friend who knows the subject. The more Claude knows about your situation, the better the answer. A good prompt says who you are, what you need and in what form you want the result.",
          },
          {
            t: "code",
            code: "I am travelling with two kids to the seaside for a week in July.\nWhat should I pack so I do not overdo it?\nAnswer briefly, as a list.",
          },
          {
            t: "p",
            text: "Instead of ten links you get an answer fitted to you. Do not look for a magic formula: write, read the answer and adjust. The chapter [How to ask the first question](https://www.youtube.com/watch?v=LaEbM3B53w4&t=676s) shows it live.",
          },
          {
            t: "h2",
            id: "poziom-1",
            text: "Level 1: everything you get in the chat itself",
          },
          {
            t: "p",
            text: "On this level you install and connect nothing, and almost everything works for free. We go through the features one by one, and for each of them: what it gives, what you need and what to check.",
          },
          {
            t: "p",
            text: 'Photo and document. Take a photo of a letter that came in the post, cover your personal data and write: "Explain in plain language what they want from me and by when." You get three things: what it is about, what you have to do and the deadline. The same works with a receipt, a PDF contract, a washing machine manual in German or a photo of a whiteboard after a meeting. This ability is called multimodality, and it is on the free plan. See the [chapter on the photo and the document](https://www.youtube.com/watch?v=LaEbM3B53w4&t=817s).',
          },
          {
            t: "p",
            text: "Voice mode. You switch it on in the phone app, you speak and Claude answers aloud, and you can interrupt it mid-sentence. Languages other than English are still in beta in voice mode, so before you start, check in the voice settings whether Polish is there. You choose the conversation language there, separately from the menu language.",
          },
          {
            t: "p",
            text: "Web search. When you ask about something happening now, such as prices or regulations, Claude searches the web and gives links to its sources. Tell it explicitly to say where it knows that from, and click the link whenever something surprises you. There is also a Research mode that runs many searches one after another and returns a report with sources after a few minutes. It needs a paid plan and uses your limit faster than a normal chat. See the [chapter on web search](https://www.youtube.com/watch?v=LaEbM3B53w4&t=994s).",
          },
          {
            t: "code",
            code: "What are this year's rules for returning goods bought online in Poland?\nGive sources and mark which pieces of information are official.",
          },
          {
            t: "p",
            text: "Made-up facts. This is the one chapter I recommend watching in full. AI can invent a regulation, a number or a quote with total confidence, and this is called a [hallucination](/slowniczek/halucynacja?lang=en). In 2023 in New York, lawyers filed a court paper with rulings invented by ChatGPT, such cases never existed, and the court fined them 5 thousand dollars. The rule: Claude writes, you answer for the facts. Numbers, dates, regulations and names you check in the source. I show how in the chapter [Why Claude makes up facts](https://www.youtube.com/watch?v=LaEbM3B53w4&t=1154s).",
          },
          {
            t: "p",
            text: 'Two ways to lower the risk. First, paste your own material, for example the terms and conditions, and ask about it instead of asking from memory. Second, ask for a table in which every sentence has a quote from the source and a column "matches / not sure":',
          },
          {
            t: "code",
            code: "For every sentence of the answer, give in a table:\n1. a quote from my document that confirms it,\n2. a rating: matches / not sure / not found.",
          },
          {
            t: "p",
            text: "**Warning:** with money, health and law, always check the answer in the source or with a person who knows the subject. A contract from Claude is a draft, not legal advice. And do not eat a mushroom from the forest just because AI said it is edible.",
          },
          {
            t: "img",
            src: "/blog/claude-od-zera-darmowy-kurs/card1.webp",
            alt: "Chapter card from the film: level 1, chapter 6 of 39, why Claude makes up facts",
            caption: "The chapter on made-up facts.",
            width: 1600,
            height: 900,
          },
          {
            t: "p",
            text: 'Files. Claude makes real files: Excel, Word, PowerPoint and PDF that you download instead of copying text. Write for example: "Make me a spreadsheet with a home budget for the year, expense categories, months in columns and sums that calculate themselves." Open the file and check that the formulas work. If nothing appears, open the settings, the Capabilities tab, and switch on the option Create and Edit Files. Details in the chapter [How Claude makes Excel, Word and PDF](https://www.youtube.com/watch?v=LaEbM3B53w4&t=1298s).',
          },
          {
            t: "p",
            text: "Artifacts. These are small tools and documents that appear next to the conversation, for example a fuel cost calculator, a vocabulary quiz or a training planner. You can save them and improve them with further messages. You can also share an artifact with a link, and changes appear under the same address, so files do not circulate in 10 versions. On the free plan you can share documents, slides and spreadsheets by link if the account is at least 30 days old. In the film I say I am not sure whether a person without an account can open such a link. I checked on 25 December: usually yes, but spreadsheets and older documents ask for a sign-in. [Chapter on artifacts](https://www.youtube.com/watch?v=LaEbM3B53w4&t=1427s).",
          },
          {
            t: "p",
            text: "Claude Design. A separate tool for presentations and visual projects: you talk on the left, and on the right the project appears, which you can click, comment on and export to PDF or PowerPoint. It is also on the free plan, with a smaller limit. The key advice: the more exactly you describe what goes on the slide, which fonts and how many slides, the better the result. On a paid plan upload your colours, fonts and logo as a brand system, and everything that is made will look like yours. [Chapter on Claude Design](https://www.youtube.com/watch?v=LaEbM3B53w4&t=1542s).",
          },
          {
            t: "img",
            src: "/blog/claude-od-zera-darmowy-kurs/card2.webp",
            alt: "Chapter card from the film: level 1, chapter 13 of 39, what Claude Design is",
            caption: "The chapter on Claude Design.",
            width: 1600,
            height: 900,
          },
          {
            t: "p",
            text: "Five everyday uses you can do on the free plan. Start each with a prompt you can copy:",
          },
          {
            t: "list",
            items: [
              'Travel: "I fly from Gdansk in July, with a child, budget so and so. Make a day by day plan and a comparison of flights and hotels in an artifact." Check prices and availability on the carrier\'s page before you pay.',
              'Posts: "I run a small bicycle shop. Make a plan of 20 Facebook posts for April, short captions, no hashtags." Read every text before publishing and remove whatever sounds machine-written.',
              'Letters: "Prepare a draft complaint" or a car sale contract with the data, price and terms. It is a draft. With big money, show it to a lawyer.',
              "Computer: describe the problem or upload a screenshot of the error. Before you agree to delete anything, ask what exactly it does and whether it can be undone, and copy important files.",
              'Learning: "Explain my electricity bill like to someone who knows nothing about it, then ask me three check questions." Claude does not get tired of a question asked ten times.',
            ],
          },
          {
            t: "p",
            text: "Projects and memory. A project is a separate place for one matter, with its own documents and instructions. Take a flat renovation: upload the plan, the quotes and the contract with the crew, and write in the instructions that it should watch the budget and the deadlines. From then on every conversation in the project knows those documents. You find them in the left menu under Projects, and on the free plan you can have at most 5. In the settings you write once who you are and how Claude should answer, and Claude builds the memory itself: you can always see what it remembers and correct or delete it. See the [chapter on projects](https://www.youtube.com/watch?v=LaEbM3B53w4&t=2485s) and [on memory](https://www.youtube.com/watch?v=LaEbM3B53w4&t=2611s).",
          },
          {
            t: "code",
            code: "I have two children, I work as an accountant, answer me briefly.\nRemember that my company's financial year starts in April.",
          },
          {
            t: "p",
            text: 'Memory from another chat. If you used ChatGPT, you do not start from zero. In the Claude settings choose Import Memory, copy the ready prompt, paste it into ChatGPT and paste its answer back into Claude. It is available on the free plan. Claude can also search old conversations ("Find our conversation about the rental contract and let us continue"), and a conversation in incognito mode is not saved in the history and is not searched later. [Chapter on moving memory](https://www.youtube.com/watch?v=LaEbM3B53w4&t=2696s).',
          },
          {
            t: "p",
            text: "Model and effort. In the chat box you choose a model: the strongest in this film is Fable, then Opus and Sonnet, and the lightest is Haiku. The free plan has Sonnet and Haiku, while Opus is in the paid ones. Fable is included only from the Max plan up; on Pro you pay extra for it. Next to it you choose an effort level (low, medium, high, extra high, max): a higher one gives more precise answers but takes longer and uses the limit faster. At the start leave the defaults, and switch on a stronger model and higher effort only for hard things. [Which model to use](https://www.youtube.com/watch?v=LaEbM3B53w4&t=2854s).",
          },
          {
            t: "p",
            text: "Limits and price. Claude counts work in tokens, small pieces of text. The longer the conversation, the more text it considers with each answer, so the limit disappears faster. There are two limits: a session that renews 5 hours after your first message, and a weekly limit shared by the browser, the computer and the phone. Only the Ultra plan on a verified account has no session limit (as of 25 December 2026). You see what is left in the settings, in the Usage tab. Four ways not to burn it: a new topic is a new conversation, upload fixed documents once to a project, use a lighter model for simple things and upload only the files you need. [Where limits come from](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3054s).",
          },
          {
            t: "p",
            text: "Prices on 25 December 2026, before tax: a free plan with limits, the Pro plan for 20 dollars a month, Max for 100 dollars (5 times more than Pro) and Ultra for 200 dollars for people who work with Claude daily. My advice: if for 2 or 3 weeks on the free plan you regularly hit the limit, Claude is truly useful to you. Then take Pro for a month and check whether the difference is worth the money. When Claude does not answer, first check whether it is the limit, and then [status.claude.com](https://status.claude.com), where Anthropic shows outages. [How much Claude costs](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3236s).",
          },
          {
            t: "p",
            text: "Homework for the end of the level: take a photo of some letter or bill and ask Claude to explain it in simple words. The signal to move up: you catch yourself constantly copying e-mails, files or calendar dates into Claude.",
          },
          {
            t: "h2",
            id: "poziom-2",
            text: "Level 2: Claude looks into your apps",
          },
          {
            t: "img",
            src: "/blog/claude-od-zera-darmowy-kurs/card3.webp",
            alt: "Chapter card from the film: level 2, chapter 4 of 19, how to connect Gmail and the calendar",
            caption: "The chapter on Gmail and the calendar.",
            width: 1600,
            height: 900,
          },
          {
            t: "p",
            text: "The rule for this level: Claude sees only what you give it, and only what you have access to. Connect your mail and it sees your mail. Connect only what you need, and do not give company data without your boss's or IT department's consent. See the [introduction to level two](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3430s).",
          },
          {
            t: "p",
            text: "A connector is a ready connection between Claude and an app. In the left menu open the Plugins tab, search for an app (there are over 1000), click connect and log in to your account. You connect once. On the phone you often have to connect separately, so check that. Connectors from the catalogue also work on the free plan, but a custom connector from outside the catalogue you get only one there. Behind connectors stands a standard called [MCP](https://modelcontextprotocol.io): a small program (a server) that tells Claude where the mail is, where the files are and how to use them. You only click connect.",
          },
          {
            t: "p",
            text: "Gmail, Google Calendar and Google Drive are the first thing almost everybody connects. After that you can ask in plain language. Claude answers with links to specific messages, can prepare a reply and can even send it. [Chapter on Gmail and the calendar](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3581s).",
          },
          {
            t: "code",
            code: "What meetings do I have this week and which of them need preparation?\nFind the e-mail from the carrier with the parcel number.\nPrepare a reply to the latest message from the client, but do not send it.",
          },
          {
            t: "p",
            text: "**Warning:** in manual mode Claude asks for your consent before it sends an e-mail. In auto mode, which may be set from the start on paid plans, it can send one without asking, and in Bypass mode it practically never asks. You see the mode in the message box. At the start set it to manual and do not let Claude send mail without your click.",
          },
          {
            t: "p",
            text: 'The built-in Google connection works with one account at a time: a second one replaces the first. There are two workarounds. The first is an outside company, for example Composio, which makes one connection to many accounts. The second, which I use, is my own MCP server on the computer. It works only when the computer is on and needs app passwords. The easiest is to ask Claude for help: "Make me a multi-mailbox that joins several Gmail accounts through an MCP server, and tell me which app account I must give and where to find it." See the [chapter on several accounts](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3747s).',
          },
          {
            t: "p",
            text: "If your company works on Microsoft, there is a separate Microsoft 365 connector: Outlook, Teams, OneDrive and SharePoint. Claude can also work inside Excel, Word, PowerPoint and Outlook as an add-in at the side of the window and move data between files, for example from a spreadsheet to a presentation. You need a paid plan (Pro is enough) and the add-in installed. I work on Linux, so I did not show this live. [Chapter on Microsoft 365](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3820s).",
          },
          {
            t: "p",
            text: 'Other apps are for example Notion (notes and plans), Canva (graphics), Slack (team chat) and Figma (interface design). Before you build a bigger setup, ask Claude to sketch it: "Give me three ways to reach this result, with pros and cons, including a free one." Be careful with connectors and skills downloaded from the internet from unknown people: they can send your files to strangers. [Chapter on apps](https://www.youtube.com/watch?v=LaEbM3B53w4&t=3952s).',
          },
          {
            t: "p",
            text: "Images, music and video. Claude itself does not make photos or illustrations, music or films. If that is all you want, ChatGPT or Gemini will be simpler. I use Claude for everything, I just connect tools: fal.ai for graphics, Fireflies for meeting notes, and local engines on the computer for music and video. With Canva Claude makes a finished design, but it often takes shortcuts from ready templates, so say explicitly that it should make something from scratch. When you record a meeting, tell the participants, and do not use somebody's voice without consent.",
          },
          {
            t: "p",
            text: "In company plans Claude can join a Google Meet meeting as a visible participant, immediately tells everyone it is there, takes notes and draws a board with the plan. That was a beta version at the time. Close level two with a task: connect one app and check whether it truly helps you rather than being just a curiosity. The signal to move up: every week you ask Claude for the same thing and every time explain everything from scratch.",
          },
          {
            t: "h2",
            id: "poziom-3",
            text: "Level 3: Claude works for you",
          },
          {
            t: "img",
            src: "/blog/claude-od-zera-darmowy-kurs/card4.webp",
            alt: "Chapter card from the film: level 3, chapter 5 of 32, how Claude clicks through websites by itself",
            caption: "The chapter on Claude in the browser.",
            width: 1600,
            height: 900,
          },
          {
            t: "p",
            text: 'A chat is a conversation step by step. A task is a goal you describe, and Claude works by itself on your files, in the browser and in connected tools while you come back to a finished result. The practical boundary: if the matter closes in a few messages, it is a conversation, and if it is half an hour of work, for example "tidy this folder and make a report from it", it is a task. In the Pro, Max and Ultra plans Anthropic merges chat and co-work into one. Longer tasks run on Anthropic\'s servers, so you can close the laptop and the work goes on. The exception: work on files on your computer needs the computer to be on. [How a conversation differs from a task](https://www.youtube.com/watch?v=LaEbM3B53w4&t=4627s).',
          },
          {
            t: "p",
            text: "Who watches it? On paid plans Claude usually works in auto mode: it does not ask for consent at every step, and its actions are checked by an automatic checker. With important files, or when something is to be sent, switch to manual mode in the message box, and then it asks before every action. The Bypass option asks even less. [Auto and manual mode](https://www.youtube.com/watch?v=LaEbM3B53w4&t=4753s).",
          },
          {
            t: "p",
            text: "Claude in the browser. You install the [Claude in Chrome](https://claude.com/claude-in-chrome) extension from the Chrome store (it needs a paid plan; officially it works only in Chrome, I use it in Brave too), log in and open the side panel. You write what it should do, and it clicks, types and fills in forms.",
          },
          {
            t: "code",
            code: "Find me three car rental offers in Gdansk for next weekend and compare the prices.",
          },
          {
            t: "p",
            text: 'Claude leaves payments and purchases to your confirmation, so do not bypass that at the start. The biggest threat is [prompt injection](/slowniczek/prompt-injection?lang=en): on websites or in e-mails there are sometimes hidden instructions, even in tiny white text, meant to trick the model into stealing your data or doing something dangerous. An instruction in the settings helps but gives no guarantee. Better say it plainly: "Before any dangerous action, stop and ask me for permission." And do not send it looking for suspicious things. [Purchases and safety](https://www.youtube.com/watch?v=LaEbM3B53w4&t=4896s). The whole browser chapter: [How Claude clicks through websites by itself](https://www.youtube.com/watch?v=LaEbM3B53w4&t=4796s).',
          },
          {
            t: "p",
            text: "Scheduled tasks. You set a task and a time, and Claude does it on its own: daily, weekly or at a chosen hour. Ideas: every morning a short report from mail and calendar, every Monday a summary of what happened in the team, every Friday a list of the week's expenses. You need a paid plan, and Pro is enough. If the task uses files from your computer, the computer must be on. A scheduled task does what you describe once. [How Claude works while you sleep](https://www.youtube.com/watch?v=LaEbM3B53w4&t=5056s).",
          },
          {
            t: "code",
            code: "Every day at 7:30 go through my mail and calendar.\nMake a short report: what is urgent, what meetings I have today, what I must answer.",
          },
          {
            t: "p",
            text: 'A skill is a saved way of doing one specific thing: a folder with instructions, sometimes with scripts. If every week you explain to Claude how your report should look, save it once. You make a skill by talking: refine the report with Claude until it is as you want and write "Save how we did this as a skill". I add: "Save the path we took as a lesson", so that mistakes are not repeated. A good moment for a skill is the third time you explain the same. MCP gives access to a tool, and a skill teaches how to use that tool well. Skills work on the free plan. [What a skill is](https://www.youtube.com/watch?v=LaEbM3B53w4&t=5203s).',
          },
          {
            t: "p",
            text: "The [caveman](https://github.com/JuliusBrussee/caveman) skill makes Claude talk like a caveman: only facts, no politeness, so it uses less of the limit. I use it for technical work, and for texts for people I use normal language and the [Humanizer](https://github.com/blader/humanizer) skill. Ready skills are in the Plugins tab, and skills from the internet you should download only from trusted sources: hidden instructions in a skill can steal data. It is best to make your own, based on what somebody has already built. [Caveman and the limit](https://www.youtube.com/watch?v=LaEbM3B53w4&t=5353s).",
          },
          {
            t: "p",
            text: "**Resource:** [Desktop Commander](https://desktopcommander.app) is an extension independent of Anthropic, so download it only from the official site and look for the official repository, not ads. Give it access to one folder and widen it only when you see everything works.",
          },
          {
            t: "p",
            text: 'Hands on the computer. For work on files you need the Claude app for the computer ([download here](https://claude.com/download)), because the website alone is not enough. In the app you install extensions, and each gives access to one specific thing, for example the folder with invoices. Desktop Commander is the strongest of them: it writes and reads files, runs programs and works in the terminal. Start with a simple task on one folder: "Find unneeded files in this folder, list them and decide which can be safely deleted, but delete nothing without my consent." For such work use a stronger model, because the risk of a mistake is lower. [How to give Claude hands](https://www.youtube.com/watch?v=LaEbM3B53w4&t=5602s).',
          },
          {
            t: "p",
            text: '[Obsidian](https://obsidian.md) is a free note taking program in which every note is an ordinary file on your computer. It is a second, own brain for AI: at the start of work Claude reads the notes and knows the projects and rules, and after work it adds new ones. Do not complicate it the way I did at first. It is enough to say: "Here is the Obsidian folder, use it and save that to permanent memory." Without Obsidian an ordinary folder with text files works. [Obsidian as an AI brain](https://www.youtube.com/watch?v=LaEbM3B53w4&t=5933s).',
          },
          {
            t: "p",
            text: "Your own programs. For that there is [Claude Code](https://claude.com/product/claude-code): a separate tool in which Claude writes code, runs it and fixes it. You need a paid plan and some knowledge of architecture and security if you want to earn on it. Do not start with it if you are only learning AI, because it is easy to get discouraged. My system and programs: [kamiljan.com/claude](https://kamiljan.com/claude?utm_source=youtube&utm_medium=long&utm_campaign=kurs-claude), [GitHub](https://github.com/kamiljan11) and [Video Pipeline](https://github.com/kamiljan11/video-pipeline). [What Claude Code is](https://www.youtube.com/watch?v=LaEbM3B53w4&t=6112s).",
          },
          {
            t: "p",
            text: "Homework for the end of the level: take one thing you do weekly or daily, refine it with Claude and turn it into a skill or a scheduled task. Start with small permissions and add them when you see everything works.",
          },
          {
            t: "h2",
            id: "poziom-4",
            text: "Level 4: my system from the inside",
          },
          {
            t: "img",
            src: "/blog/claude-od-zera-darmowy-kurs/card5.webp",
            alt: "Card from the film: table of contents of level 4, how I work with Claude from the inside, with Kamil in a frame",
            caption: "Table of contents of level four.",
            width: 1600,
            height: 900,
          },
          {
            t: "p",
            text: "You do not need this level to use Claude well. It shows what my daily work consists of, so you know such a road exists. An agent is Claude that carries out tasks by itself in many steps: it reaches for tools, searches, opens files and checks the result. Subagents are helpers the main Claude starts for part of the work. In my setup the strongest model makes the plan and handles risky things, Opus on medium effort is the main agent, and lighter Sonnets carry out the next steps. I do not use Haiku. [Claude as a team](https://www.youtube.com/watch?v=LaEbM3B53w4&t=6594s).",
          },
          {
            t: "p",
            text: "An instruction is not a safeguard: Claude can forget a rule. That is why there are hooks, small programs run at a specific moment, for example before Claude executes a command or before it says it has finished. In my setup they check that it does not try to run a dangerous command, and they do not let it report the end until it has checked its work. The second safeguard is reviewers: separate agents who do not see the conversation in which the work was made, so they cannot be persuaded by an explanation. I have nine of them, and they look at security, user comfort and code quality. [Hooks and safeguards](https://www.youtube.com/watch?v=LaEbM3B53w4&t=6753s).",
          },
          {
            t: "p",
            text: "When several conversations run at once, it is easy to get lost. That is why I have an orchestrator: one conversation whose only job is to check where everything stands, wake tasks that got stuck and answer what is going on. I named the whole thing Higher Mind: someone watches, someone executes, someone else checks. It has skills with rules, hooks, reviewers, memory between conversations and tests, small programs that check whether the code works. The description is at [kamiljan.com/claude](https://kamiljan.com/claude?utm_source=youtube&utm_medium=long&utm_campaign=kurs-claude) and the code at [Coding Higher Mind](https://github.com/kamiljan11/coding-higher-mind). Check whether it works for you, because I work on Linux. [Many conversations at once](https://www.youtube.com/watch?v=LaEbM3B53w4&t=6888s).",
          },
          {
            t: "p",
            text: "When I am away, scheduled tasks work. In December 2026 I have about 20: one collects AI news, another sends e-mails I approved, another tidies my notes. Note: a scheduled task can quietly stop working, so I have a separate program that checks whether they run, sends a phone notification and resumes those that can be resumed. On top of that more than 60 small programs in the background, called cron or timers: they back up notes, passwords and databases, and once a week they check the libraries for security holes. [Cron and timers](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7268s).",
          },
          {
            t: "p",
            text: "An API is the way programs talk to each other without a person. For levels one to three you do not need it. The Claude API is billed separately: you pay for what you use. The Max and Ultra plans include 100 and 200 dollars of it a month (as of 25 December 2026). I use the YouTube and Google Maps APIs, and fal.ai for graphics. I also had a virtual phone number at Twilio, for trying out calls and texts, and gave it back in June 2026. [What an API is](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7345s).",
          },
          {
            t: "p",
            text: "An API key is a secret. You create an account in the service, generate the key in the panel and never paste it into the chat. At the start switch off automatic top up, pay in advance (for example 20 dollars) and set an alert for when the funds run out. I have almost 200 keys and keep them in the [Infisical](https://infisical.com) vault: when Claude needs a key, it runs a program that asks the vault, and the vault hands the key straight to that program, so Claude doesn't need to see it. [Where to keep keys](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7550s).",
          },
          {
            t: "p",
            text: "I keep code on GitHub, which saves every version, so I can always go back to the state before a change. For testing I use [Docker](https://www.docker.com): the application runs in an isolated container, so I test it on a copy of the database on the laptop and not on the one the clients work on. A virtual machine is a separate computer inside the computer: I run tests in it instead of paying for minutes on someone else's servers, and if the code is bad, the damage stays in the machine. [GitHub](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7692s) and [the virtual machine](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7833s).",
          },
          {
            t: "p",
            text: "Local AI models you can install on your own laptop, and without internet access they send nothing out into the world. They are weaker and slower than Claude, though, so it is an option for data you do not want to send to the cloud. [Can AI run locally](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7881s). [n8n](https://n8n.io) is a free automation tool in which you join apps into chains of blocks. It always does exactly the same, step by step, unless you put an AI gate in the middle. In my setup it ran in the background until December 2026, then a plain timer took over its last job. [What n8n is](https://www.youtube.com/watch?v=LaEbM3B53w4&t=7989s).",
          },
          {
            t: "h2",
            id: "dalej",
            text: "What next after this guide",
          },
          {
            t: "p",
            text: "From the whole film remember three things from level four: safeguards, that is hooks that watch the work; the split between a strong model that plans and lighter ones that execute; and the rule that passwords and keys live in a vault, not in a conversation. You will not learn everything at once. Treat the film as a map and this guide as a list of steps to tick off.",
          },
          {
            t: "list",
            items: [
              "Level 1: account, privacy, photos and documents, web search, files, artifacts, projects and memory. You check facts in the source, and a new topic is a new conversation.",
              "Level 2: connectors and MCP for mail, calendar, Microsoft 365 and other apps. Connect only what you need.",
              "Level 3: tasks instead of conversations, Claude in the browser, scheduled tasks, skills, Desktop Commander, Obsidian and Claude Code. Start with small permissions.",
              "Level 4: agents, hooks, reviewers, orchestrator, API, a vault for keys, Docker and n8n. It is a map, not an obligation.",
            ],
          },
          {
            t: "p",
            text: "You can watch the whole recording here: [Claude from scratch, a free course in Polish](https://www.youtube.com/watch?v=LaEbM3B53w4). The chapters let you jump where you need, and the step by step screen recordings will be in the paid course described in the film's description.",
          },
          {
            t: "p",
            text: "Which one thing that you do every week will you turn first into a skill or a scheduled task?",
          },
        ],
      },
    },
  },
  {
    // every fact below is from the article as published on toRzeszów.pl on
    // 2026-12-19 (published blocks read through the panel's read-only client on 2026-12-24; not the draft)
    slug: "spis-narzedzi-ai-w-firmie",
    date: "2026-12-19",
    updated: "2026-12-25",
    related: ["dane-klienta-w-czacie-ai", "czat-ai-a-agent-ai"],
    external: { url: SPIS_NARZEDZI_AI, source: "toRzeszów.pl" },
    // the article's main picture is a Pexels photo by Andrea Piacquadio (Pexels id 3861562,
    // pixel-matched to the portal image) (the title is drawn only on og.jpg); nothing taken from the portal
    cover: {
      src: "/blog/spis-narzedzi-ai-w-firmie/thumb.webp",
      credit: { pl: "Fot. Andrea Piacquadio / Pexels", en: "Photo: Andrea Piacquadio / Pexels" },
      width: 1600,
      height: 900,
      alt: {
        pl: "Mężczyzna podnosi rękę na zebraniu w biurze.",
        en: "A man raises his hand at an office meeting.",
      },
    },
    body: {
      pl: {
        title:
          "Pracownicy używają AI bez wiedzy szefa? Rząd radzi to sprawdzić. Mój tekst na toRzeszów.pl",
        seoTitle: "Shadow AI w firmie: spis narzędzi AI w 10 minut",
        description:
          "Jakich narzędzi AI używają Twoi pracownicy? Pierwszy spis w małej firmie zrobisz w 10 minut: o co zapytać i co zapisać.",
        lead: "Napisałem dla toRzeszów.pl, portalu o Rzeszowie i okolicy, tekst o tym, co rządowa rekomendacja o bezpieczeństwie sztucznej inteligencji (w skrócie AI) oznacza dla małej firmy. Rekomendacja to zalecenie, a nie nakaz. Niżej jest skrót, a przycisk prowadzi do całości.",
        blocks: [
          {
            t: "p",
            text: "16 grudnia 2026 r. wicepremier Krzysztof Gawkowski, który odpowiada w rządzie za cyberbezpieczeństwo, czyli ochronę komputerów i danych przed atakami, wydał **rekomendację o zagrożeniach związanych z AI**. Jedno z zaleceń to **spis wszystkich narzędzi AI** w firmie, na przykład czatów, które piszą za nas maile, i programów, które robią notatki z rozmów. Liczą się też funkcje AI wbudowane w inne programy, na przykład przycisk „asystent” w programie do faktur. Dokument jest skierowany do firm i instytucji objętych ustawą o krajowym systemie cyberbezpieczeństwa, na przykład z energetyki i ochrony zdrowia. Ustawa każe im między innymi zabezpieczać komputery i zgłaszać ataki. Mała firma zwykle do nich nie należy, choć są wyjątki. Radzę jej zrobić spis mimo to, bo bez niego nie wiadomo, dokąd trafiają dane firmy.",
          },
          {
            t: "p",
            text: "Rekomendacja opisuje też [**Shadow AI**](/slowniczek/shadow-ai) (po angielsku „AI w cieniu”), czyli korzystanie w pracy z narzędzi AI, których firma nie zatwierdziła: darmowego czatu z AI na prywatnym koncie, aplikacji na własnym telefonie albo nowej funkcji AI w programie, który firma ma od lat. Sam zakaz nie pomoże. Pracownicy muszą dostać w zamian zatwierdzone narzędzie.",
          },
          { t: "h2", id: "co-radze", text: "Co radzę w tekście" },
          {
            t: "list",
            items: [
              "**Zapytaj zespół**, z jakich narzędzi AI korzysta w pracy, także na prywatnym telefonie, i od razu zapowiedz, że nikt nie dostanie za to nagany.",
              "**Zapisz przy każdym narzędziu sześć rzeczy**: do czego służy, kto w firmie za nie odpowiada, jaka firma je dostarcza, jakie dane do niego trafiają, do czego ma dostęp (poczta, pliki) i czy jest zatwierdzone.",
              "**Traktuj agenta AI jak nowego pracownika na okresie próbnym.** [Agent](/slowniczek/agent-ai) to program z AI, który sam wykonuje zadania, na przykład wysyła maile. Daj mu dostęp tylko do tego, czego potrzebuje, a ryzykowne działania, takie jak przelew, niech zatwierdza człowiek.",
              "**Gdy mail albo wiadomość każe zapłacić, zadzwoń i zapytaj**, czy to prawda, pod numer, który firma zna od dawna. Rekomendacja też to zaleca. AI pomaga oszustom pisać takie wiadomości bez błędów i podrabiać głos znajomej osoby.",
            ],
          },
          {
            t: "p",
            text: "W pełnym artykule jest link do bezpłatnej ankiety na rządowej stronie biznes.gov.pl. Pokaże orientacyjnie, czy ustawa o krajowym systemie cyberbezpieczeństwa obejmuje Twoją firmę. Pierwszą wersję spisu, z narzędziami, które zespół wymieni od razu, zrobisz na kartce albo w zwykłym arkuszu.",
          },
        ],
      },
      en: {
        title:
          "Employees using AI without the boss knowing? The government advises checking. My article on toRzeszów.pl",
        description:
          "Which AI tools do your people use? A first list takes a small company 10 minutes: what to ask and what to write down. The full article is in Polish.",
        lead: "I wrote an article for toRzeszów.pl, a local news site in Rzeszów, a city in south-eastern Poland. It says what the Polish government's new recommendation on the security of artificial intelligence (AI) means for a small company. A recommendation is advice, not an order. The article is in Polish, so here is the short version.",
        blocks: [
          {
            t: "p",
            text: "The document came out on 16 December 2026. One of its recommendations is a **list of every AI tool** a company uses, for example chats that write e-mails for us and programs that take notes from conversations. AI features built into other programs count too, for example an “assistant” button in a program for invoices. The document is addressed to companies and institutions covered by Poland's law on cybersecurity, for example in energy and health care. The law obliges them, among other things, to secure their computers and report attacks. A small company is usually not one of them, though there are exceptions. I advise it to make the list anyway, because without it nobody knows where the company's data goes.",
          },
          {
            t: "p",
            text: "The document also names [**Shadow AI**](/slowniczek/shadow-ai?lang=en): AI tools used at work that the company never approved, such as a free AI chat on a private account. A ban alone won't stop it. People also need an approved tool that they can use instead.",
          },
          { t: "h2", id: "what-i-advise", text: "What I advise in the article" },
          {
            t: "list",
            items: [
              "**Ask the team** in one sentence which AI tools they use at work, on private phones too, and say at once that nobody will be told off for it.",
              "**Write down six things about each tool**: what it is for, who in the company answers for it, which company supplies it, what data goes into it, what it has access to (e-mail, files) and whether it is approved.",
              "**Treat an AI agent like a new employee on probation.** An [agent](/slowniczek/agent-ai?lang=en) is a program with AI that carries out tasks by itself, for example sends e-mails. Give it access only to what it needs, and let a person approve risky actions such as a bank transfer.",
              "**When an e-mail or a message tells you to pay, call and ask** whether it is true, on a number the company has known for a long time. The document recommends this too. AI helps fraudsters write such messages without mistakes and copy the voice of somebody you know.",
            ],
          },
          {
            t: "p",
            text: "You can make the first version of the list today, with the tools the team names at once, on a sheet of paper or in an ordinary spreadsheet.",
          },
        ],
      },
    },
  },
  {
    // every fact below is from the article as published on toRzeszów.pl on
    // 2026-12-13 (published blocks read from the live page on 2026-12-17, because
    // the panel's read-only client returns HTTP 500 since 2026-12-10; not the draft)
    slug: "deepfake-jak-sie-chronic",
    date: "2026-12-13",
    updated: "2026-12-25",
    related: ["oszusci-moga-podrobic-glos-wnuczka", "aplikacje-rozbierajace-zakazane"],
    external: { url: DEEPFAKE_OCHRONA, source: "toRzeszów.pl" },
    // the article's main picture is a Pexels photo by Yan Krukau (Pexels id 7793676,
    // pixel-matched to the portal image) (the title is drawn only on og.jpg); nothing taken from the portal
    cover: {
      src: "/blog/deepfake-jak-sie-chronic/thumb.webp",
      credit: { pl: "Fot. Yan Krukau / Pexels", en: "Photo: Yan Krukau / Pexels" },
      width: 1600,
      height: 900,
      alt: {
        pl: "Mężczyzna z niedowierzaniem patrzy na ekran telefonu.",
        en: "A man looks at his phone in disbelief.",
      },
    },
    body: {
      pl: {
        title:
          "Deepfake'i z ministrami i fałszywy policjant na wideo. Jak chronić się przed atakami AI. Mój tekst na toRzeszów.pl",
        seoTitle: "Deepfake: jak chronić się przed atakami AI",
        description:
          "Po alarmie na Podkarpaciu krążyły deepfake'i z ministrami, a na Warmii „policjant” z AI namówił kobietę do wpłaty 50 tys. zł. Trzy poziomy ochrony.",
        lead: "Napisałem dla toRzeszów.pl, portalu o Rzeszowie i okolicy, tekst o tym, jak sztuczna inteligencja (w skrócie AI) pomaga oszustom i co każdy z nas może z tym zrobić. Tu krótko, co w nim jest.",
        blocks: [
          {
            t: "p",
            text: "20 listopada 2026 r., po ostrzeżeniach przed atakiem z powietrza na Podkarpaciu i Lubelszczyźnie, w sieci krążyły nagrania z ministrem obrony narodowej i ministrem spraw wewnętrznych. Ministerstwo Cyfryzacji opisało je jako [deepfake'i](/slowniczek/deepfake), czyli fałszywe filmy, w których AI podrabia czyjąś twarz i głos. Taki film może też trafić do każdego z nas. We wrześniu 2026 r. 58-letnia kobieta odebrała wideorozmowę od mężczyzny w policyjnym mundurze, wypłaciła **50 tys. zł** i wpłaciła je w bitomacie, czyli automacie do kryptowalut, pieniędzy istniejących tylko w internecie. Według policji nagranie było deepfakiem. Prawdziwy policjant, do którego się zgłosiła, poprosił właściciela bitomatu o zablokowanie pieniędzy i oszuści nic nie dostali.",
          },
          {
            t: "p",
            text: "Rządowe sprawozdanie o cyberbezpieczeństwie, czyli bezpieczeństwie w internecie, za 2025 r. nazywa AI **„mnożnikiem siły” atakujących**: dzięki niej robią szybciej to, co robili już wcześniej. Na przykład piszą wiadomości phishingowe, czyli takie, które udają bank albo urząd, żeby wyłudzić dane. Według Microsoftu w wiadomość przygotowaną przez AI klika **54 proc. odbiorców**, 4,5 raza więcej niż w zwykłą. Literówki już nie zdradzają oszusta.",
          },
          { t: "h2", id: "co-radze", text: "Co radzę w tekście" },
          {
            t: "list",
            items: [
              "**Zastrzeż PESEL**, numer, po którym poznają Cię bank i urząd. Zrobisz to w mObywatelu, rządowej aplikacji na telefon: bank widzi wtedy, że nie wolno dać nikomu kredytu na Twoje dane. Zastrzeżenie działa od razu i jest bezpłatne.",
              "**Podejrzany SMS prześlij na numer 8080**, to bezpłatny numer CERT Polska, zespołu, który w Polsce zajmuje się oszustwami w sieci.",
              "Gdy ktoś w rozmowie prosi o pieniądze, **rozłącz się i oddzwoń** na numer ze strony banku albo policji. Policja nigdy nie dzwoni z prośbą o przekazanie pieniędzy.",
              "**Włącz weryfikację dwuetapową**, czyli drugie potwierdzenie przy logowaniu, na przykład kod z telefonu. Zacznij od poczty i mediów społecznościowych.",
              "**Rób kopie zdjęć i dokumentów** według zasady 3:2:1: trzy kopie, na dwóch różnych nośnikach (na przykład dysk komputera i pendrive), jedna poza domem.",
            ],
          },
          {
            t: "p",
            text: "W tekście są trzy poziomy ochrony: dziesięć minut z telefonem, pół godziny przy komputerze i kroki, przy których przyda się ktoś, kto zna się na komputerach. Na początek: jeszcze dziś zastrzeż PESEL i włącz weryfikację dwuetapową na poczcie, to razem kwadrans.",
          },
        ],
      },
      en: {
        title:
          "Deepfakes of ministers and a fake police officer on video. How to protect yourself from AI attacks. My article on toRzeszów.pl",
        description:
          "After warnings of an air attack in south-east Poland, deepfakes of two Polish ministers spread online, and an AI police officer talked a woman into paying 50,000 PLN. I wrote for toRzeszów.pl how to protect yourself. The article is in Polish.",
        lead: "I wrote an article for toRzeszów.pl, a news site about Rzeszów, a city in south-east Poland, on how artificial intelligence (AI) helps scammers and what each of us can do about it. The article is in Polish, so here is the short version.",
        blocks: [
          {
            t: "p",
            text: "In November 2026, after warnings of an attack from the air in south-east Poland, films of two Polish ministers spread online. The government said they were [deepfakes](/slowniczek/deepfake?lang=en): false films in which AI copies a face and a voice. In September a 58-year-old woman had a video call with a man in a police uniform, and the police say that was a deepfake too. She paid **50,000 PLN** (Polish zloty) into a machine that sells cryptocurrency, money that exists only on the internet. A real police officer, whom she went to later, asked the owner of the machine to block the money, and the scammers got nothing.",
          },
          {
            t: "p",
            text: "The article gives three levels of protection: ten minutes with your phone, half an hour at the computer, and steps to do with someone who knows computers. From the first level, three things you can do today if you live in Poland:",
          },
          {
            t: "list",
            items: [
              "**Lock your PESEL**, the personal number of everybody in Poland, in the government's phone app mObywatel. A bank then sees that nobody may get a loan in your name.",
              "**Forward a suspicious text message to 8080**, the free number of CERT Polska, the Polish team that deals with online fraud.",
              "When somebody asks you for money on a call, **hang up and call back** on the number from the website of the bank or the police.",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "ile-naprawde-kosztuje-ai-w-firmie",
    date: "2026-12-13",
    related: ["95-procent-firm-bez-zwrotu-z-ai", "czat-ai-a-agent-ai"],
    cover: {
      src: "/blog/ile-naprawde-kosztuje-ai-w-firmie/thumb.webp",
      srcEn: "/blog/ile-naprawde-kosztuje-ai-w-firmie/thumb-en.webp",
      width: 1600,
      height: 900,
      alt: {
        pl: "Napis: ile kosztuje AI w firmie, 1500 zł zamiast 20 dolarów",
        en: "The words: what AI costs a company, 1500 PLN instead of 20 dollars",
      },
    },
    body: {
      pl: {
        title: "Ile naprawdę kosztuje AI w firmie: 1500 zł zamiast 20 dolarów",
        seoTitle: "Ile kosztuje AI w firmie: 1500 zł zamiast 20 dolarów",
        description:
          "Abonament za 20 dolarów to najmniejsza część rachunku. Policzyłem pierwszy miesiąc AI w małej firmie: limity, dane, błędy, pomiar czasu i wdrożenie.",
        lead: "Większość ludzi powie, że AI kosztuje 20 dolarów miesięcznie. Policzyłem rachunek małej firmy, która pisze oferty z AI: w pierwszym miesiącu wychodzi 1500 zł. Niżej 6 kosztów spoza cennika, każdy ze źródłem i z tym, czego nie zmieściłem w filmie. Sam płacę za AI 15 razy więcej niż 20 dolarów, a abonament i tak jest najmniej ważną liczbą na moim rachunku. [Obejrzyj film na YouTube](https://youtu.be/6sbutNsnNws).",
        blocks: [
          {
            t: "p",
            text: "Przykład w filmie jest prosty: mała firma pisze oferty dla klientów. Szuka cen, przepisuje opisy, poprawia szczegóły. Zespół spędza na tym 50 godzin miesięcznie. Właściciel słyszy, że AI napisze ofertę w minutę, i kupuje abonament. Sprawdźmy, ile go to naprawdę kosztuje.",
          },
          {
            t: "youtube",
            id: "6sbutNsnNws",
            title: "Ile naprawdę kosztuje AI w firmie: 1500 zł zamiast 20 dolarów",
            poster: "/blog/ile-naprawde-kosztuje-ai-w-firmie/poster.webp",
          },
          {
            t: "h2",
            id: "abonament",
            text: "Abonament i limity: 20 dolarów to cena na próbę",
          },
          {
            t: "p",
            text: "Do nauki AI wystarczy darmowa wersja. Przestaje wystarczać w trzech sytuacjach: kiedy wklejasz dane klientów, kiedy limit kończy się w środku pracy i kiedy z AI korzysta cały zespół, każdy po swojemu. Mała firma, która pisze oferty, zwykle jest we wszystkich trzech naraz.",
          },
          {
            t: "p",
            text: "Z mojego doświadczenia sensownie zaczyna się od planu za 100 dolarów. I na nim limit odnawia się co 5 godzin, więc potrafi przerwać pracę w połowie. Sam mam dwa konta, jedno za 200 i drugie za 100 dolarów, i też dobijam do limitów. Do tego mam osobne konta dla każdego klienta.",
          },
          {
            t: "p",
            text: "Tak to wyglądało w [cenniku Claude](https://claude.com/pricing) 25 grudnia 2026: plan Pro kosztuje 20 dolarów przy płatności co miesiąc i 17 dolarów miesięcznie przy płatności z góry za rok. Plan Max za 100 dolarów daje 5 razy więcej użycia niż Pro, liczone w oknie 5 godzin i w oknie tygodniowym. Cenniki zmieniają się często, więc przed zakupem sprawdź je sam.",
          },
          {
            t: "p",
            text: "Jest też haczyk, którego w cenniku nie widać: za tę samą cenę możesz z dnia na dzień dostać mniej AI. Anthropic [ogłosił 28 lipca 2025](https://techcrunch.com/2025/07/28/anthropic-unveils-new-rate-limits-to-curb-claude-code-power-users/) drugi limit, tygodniowy, obok tego, który odnawia się co 5 godzin. Nowy limit wszedł w życie pod koniec sierpnia, a firma szacowała, że dotknie mniej niż 5 % subskrybentów. Cena została ta sama, a dla tych, którzy pracują z AI cały dzień, pracy mieściło się w niej zauważalnie mniej.",
          },
          {
            t: "p",
            text: "Kiedy limit się kończy, zostają dwa wyjścia i oba kosztują. Możesz dopłacać za każde użycie osobno, w samym Claude albo przez API, co przy intensywnej pracy wychodzi drożej niż abonament. Albo zmieniasz narzędzie. Tylko że im dłużej pracujesz na jednym, tym trudniej się przesiąść, a przesiadka to godziny, za które ktoś płaci.",
          },
          {
            t: "p",
            text: "**Uwaga:** nie opieraj całej firmy na jednym narzędziu. Trzymaj instrukcje, opisy procesów i polecenia w zwykłych plikach tekstowych, a nie tylko w ustawieniach jednej aplikacji. Wtedy przesiadka kosztuje mniej godzin, bo opis firmy przenosisz razem z sobą.",
          },
          {
            t: "img",
            src: "/blog/ile-naprawde-kosztuje-ai-w-firmie/rachunek.webp",
            alt: "Grafika: 20 dolarów z cennika to cena na próbę, darmowa wersja, plan za 100 dolarów i godziny ludzi",
            caption: "Abonament to najmniej ważna liczba na rachunku.",
            width: 1080,
            height: 1350,
          },
          {
            t: "h2",
            id: "dane",
            text: "Dane: prywatne konta wynoszą wiedzę z firmy",
          },
          {
            t: "p",
            text: "Przy wyborze planu jest rzecz ważniejsza od limitów: dane. Inżynierowie Samsunga wkleili do czatu AI tajny kod firmy. Kod trafił na serwery innej firmy i nikt w Samsungu nie miał już nad nim kontroli. [Samsung ograniczył potem ChatGPT i podobne narzędzia](https://www.techradar.com/news/samsung-bans-chatgpt-use-after-employee-leak) na firmowych telefonach, tabletach i komputerach. Było to w maju 2023.",
          },
          {
            t: "p",
            text: "Mała firma ma ten sam problem w mniejszej skali. W ofertach są ceny, rabaty i nazwiska klientów. Jeśli pracownicy piszą oferty na prywatnych kontach, ich rozmowy mogą służyć do uczenia AI.",
          },
          {
            t: "p",
            text: "Co dokładnie mówią zasady? Anthropic [zmienił warunki dla kont prywatnych](https://www.anthropic.com/news/updates-to-our-consumer-terms): rozmowy z planów Free, Pro i Max trafiają do uczenia modeli, jeśli użytkownik ma włączone to ustawienie. Wybór robi każdy sam w ustawieniach prywatności i może go zmienić w każdej chwili. Zmiana nie dotyczy planów firmowych Team i Enterprise ani API, bo te działają na warunkach komercyjnych.",
          },
          {
            t: "p",
            text: "W planie firmowym nikogo nie trzeba pilnować, bo tam [domyślnie nie ma uczenia modeli na treściach firmy](https://claude.com/pricing). Na prywatnych kontach musiałby o tym pamiętać każdy pracownik z osobna.",
          },
          {
            t: "p",
            text: "Prywatne konta mają jeszcze jedną wadę. Kiedy pracownik odchodzi, jego rozmowy z AI na prywatnym koncie odchodzą razem z nim, a w nich wiedza o firmie, której często nikt inny nie zapisał.",
          },
          {
            t: "p",
            text: "**Zasób:** zanim wybierzesz plan, sprawdź trzy rzeczy. Na jakich kontach pracuje dziś zespół. Czy na tych kontach jest włączone uczenie modeli. Czy po odejściu pracownika jego rozmowy zostają w firmie.",
          },
          {
            t: "img",
            src: "/blog/ile-naprawde-kosztuje-ai-w-firmie/prywatne-konta.webp",
            alt: "Grafika: prywatne konto AI wynosi wiedzę firmy, Samsung, konta prywatne, plan firmowy i odejście pracownika",
            caption: "Sprawdź dziś ustawienia swojego konta.",
            width: 1080,
            height: 1350,
          },
          {
            t: "h2",
            id: "opis-firmy",
            text: "Opis firmy: pierwszy koszt, którego nie ma na fakturze",
          },
          {
            t: "p",
            text: "Abonament kupiony, teraz zaczynają się koszty, których na fakturze nie ma. Zanim AI napisze pierwszą dobrą ofertę, ktoś musi mu opisać firmę. To trudniejsze, niż brzmi.",
          },
          {
            t: "p",
            text: "Część wdrożeń robię z Arkadiuszem Dworakiem, który rozpisuje firmom procesy. W jednej firmie prezes, biuro, handlowiec i magazyn opisali mu ten sam proces na cztery różne sposoby i nikt z nich nie kłamał. Ludzie nie wiedzą dokładnie, jak wygląda ich dzień, bo większość rzeczy robią automatycznie. Dlatego ktoś z zewnątrz musi to z nich wyciągnąć, ustalić jedną wersję i dopiero ją opisać dla AI.",
          },
          {
            t: "p",
            text: "Jedna wersja to jeszcze nie wszystko. Ludzie opisują idealny dzień, spokojny poniedziałek rano. A potem ktoś jest chory, brakuje towaru, klient dzwoni w połowie zamówienia. Tego AI nie zgadnie, bo bez danych zakłada najbardziej prawdopodobny scenariusz.",
          },
          {
            t: "p",
            text: "Mam to na własnej skórze. Aplikację dla warsztatów samochodowych budowałem z założeniem, że nad jednym samochodem pracuje jeden mechanik. W warsztacie okazało się, że czasem pracuje dwóch. Miałem wszystko pięknie zanotowane, a i tak musiałem przebudować część logiki. Człowiek nauczyłby się tego w biegu. AI zna tylko to, co dostanie na piśmie, więc wyjątki też trzeba dopisać.",
          },
          {
            t: "p",
            text: "Wszystkiego nie da się wypytać za pierwszym razem, dlatego Arek jedzie do firmy czasem kilka razy. Na jeden prosty proces przyjmuję na start 10 godzin, razem z nauką samego narzędzia. To absolutna dolna granica. Płaci się raz, ale w żadnym budżecie jej realnie nie ma.",
          },
          {
            t: "p",
            text: "Jeśli zaczynasz sam, wyjątki łatwiej wyciągnąć pytaniami o to, co poszło nie tak, niż o to, jak powinno być:",
          },
          {
            t: "list",
            items: [
              "Co w tym procesie zepsuło się ostatnio i kto to naprawił?",
              "Co robisz, kiedy brakuje towaru albo danych od klienta?",
              "Kto Cię zastępuje, kiedy chorujesz, i skąd wie, co robić?",
              "Co klient najczęściej zmienia w połowie zamówienia?",
            ],
          },
          {
            t: "img",
            src: "/blog/ile-naprawde-kosztuje-ai-w-firmie/cztery-wersje.webp",
            alt: "Grafika: 4 osoby opisały 4 wersje procesu, idealny poniedziałek, wyjątki i AI bez danych",
            caption: "Ktoś z zewnątrz ustala jedną wersję, potem opisuje ją dla AI.",
            width: 1080,
            height: 1350,
          },
          {
            t: "h2",
            id: "bledy",
            text: "Błędy: kto płaci, gdy AI pomyli cenę",
          },
          {
            t: "p",
            text: "Firma opisana, AI pisze oferty. Wtedy pojawia się następny koszt: błędy. AI potrafi wpisać do oferty złą cenę i zrobić to bardzo pewnym tonem. Fachowo nazywa się to halucynacją: AI składa odpowiedź, która brzmi wiarygodnie, ale nie sprawdza, czy jest prawdziwa.",
          },
          {
            t: "p",
            text: "Kto odpowiada za taki błąd? Firma, która z AI korzysta. Przekonała się o tym Air Canada. Jej chatbot obiecał klientowi zwrot części pieniędzy za bilet, choć takiej zasady nie było. Linia tłumaczyła się, że za słowa chatbota nie odpowiada. [Trybunał w Kolumbii Brytyjskiej](https://globalnews.ca/news/10297307/air-canada-chatbot-error-bc-ruling/) uznał inaczej i w lutym 2024 kazał jej zapłacić nieco ponad 650 dolarów kanadyjskich odszkodowania. Kwota mała, zasada jasna.",
          },
          {
            t: "p",
            text: "Cena, którą wpisało AI, wiąże firmę. Dlatego każdą ofertę ktoś musi przeczytać, zanim trafi do klienta. Najbezpieczniej, gdy AI w ogóle nie wymyśla cen, tylko bierze je z cennika, który ktoś utrzymuje, a człowiek przed wysłaniem sprawdza zgodność.",
          },
          {
            t: "p",
            text: "Są też błędy, których czytanie nie wyłapie, bo wychodzą dopiero po miesiącach. Na początku pracy z AI miałem w systemie mechanizm, który po jakimś czasie sam usuwał dane. Nie wiedziałem o nim. Wynikał z chęci trzymania się zasad RODO, bardzo sumiennie, powiedziałbym, że nadgorliwie. Aplikacja działała pół roku, wszyscy byli zadowoleni, aż pewnego dnia zniknęła nam połowa bazy klientów.",
          },
          {
            t: "p",
            text: "**Uwaga:** takich miejsc szukaj od pierwszego dnia. Każdy mechanizm, który sam coś usuwa, nadpisuje albo wysyła, sprawdź na kopii danych, zanim puścisz go na prawdziwe. Zapytaj AI wprost, co w systemie dzieje się samo, bez kliknięcia człowieka, a każdą odpowiedź sprawdź w kodzie.",
          },
          {
            t: "img",
            src: "/blog/ile-naprawde-kosztuje-ai-w-firmie/kto-placi.webp",
            alt: "Grafika: za błąd AI płaci firma, nie chatbot, sprawa Air Canada i usunięta połowa bazy klientów",
            caption: "Cena, którą wpisało AI, wiąże firmę.",
            width: 1080,
            height: 1350,
          },
          {
            t: "h2",
            id: "czas",
            text: "Czas: zmierz, zanim uwierzysz",
          },
          {
            t: "p",
            text: "Czytanie ofert i szukanie takich miejsc zajmuje czas. Ile? W [ankiecie Pax8](https://www.pax8.com/en-us/news-post/pax8-research-finds-small-businesses-are-building-ai-faster-than-they-can-govern-it/) 55 % decydentów z małych i średnich firm przyznało, że osobiście spędza 3 godziny tygodniowo lub więcej na sprawdzaniu, poprawianiu i weryfikowaniu pracy AI. Ankieta objęła 1150 osób z firm zatrudniających od 5 do 499 osób w USA, Wielkiej Brytanii, Niemczech i Szwecji.",
          },
          {
            t: "p",
            text: "Dla przykładowej firmy liczę ostrożniej: polecenia, czytanie ofert i poprawki to 10 godzin miesięcznie. U mnie tego czasu nie ubywa, choć pracuję z AI od rana do wieczora. Mam własny system, w którym jedno AI pilnuje pracy pozostałych, i bywa, że rano robota z nocy jest zrobiona. Ale przy trudniejszych rzeczach i tak siedzę i patrzę, czy całość idzie w dobrym kierunku.",
          },
          {
            t: "p",
            text: "Skąd więc filmy, w których AI robi aplikację w 5 minut? Zwykle mówią prawdę, tylko że powstaje prototyp: ładne ekrany, które działają, dopóki wszystko idzie zgodnie z planem. Aplikacje, które buduję, zajmują od 3 do 6 miesięcy. Tę dla warsztatów budowałem około 6 miesięcy: dziś to około 70 ekranów, płatności, osobne konta dla właściciela i pracowników, około 250 do 400 godzin pracy z narzędziem.",
          },
          {
            t: "p",
            text: "Właściciel godzi się na te koszty, bo liczy, że AI odda mu więcej czasu, niż zabierze. Tylko skąd będzie wiedział? [Badanie METR](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) sprawdziło 16 doświadczonych programistów na ich własnych projektach. Przed startem spodziewali się, że AI przyspieszy ich o 24 %. Zmierzony czas pokazał, że z AI zadania trwały o 19 % dłużej. Po wszystkim i tak oceniali, że AI przyspieszyło ich o 20 %. W filmie mówię o 20 % dłużej, liczba z badania to 19 %.",
          },
          {
            t: "p",
            text: "Narzędzia mieli starsze niż dzisiejsze, a [METR](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) sam zaznacza, że te wyniki są już nieaktualne. Wniosek zostaje: AI daje złudzenie szybkości. Skoro mylą się zawodowcy, pomyli się też właściciel firmy.",
          },
          {
            t: "p",
            text: "**Zasób:** przez miesiąc zapisuj, ile trwa jedna oferta z AI i ile bez niego. Wystarczy arkusz z czterema kolumnami: data, zadanie, z AI czy bez, minuty. Po miesiącu masz liczbę zamiast poczucia.",
          },
          {
            t: "img",
            src: "/blog/ile-naprawde-kosztuje-ai-w-firmie/pomiar.webp",
            alt: "Grafika: programiści byli pewni, że AI ich przyspiesza, zmierzony czas pokazał, że pracowali wolniej",
            caption: "Badanie METR: poczucie kontra pomiar.",
            width: 1080,
            height: 1350,
          },
          {
            t: "h2",
            id: "wdrozenie",
            text: "Wdrożenie kończy się miesiąc później",
          },
          {
            t: "p",
            text: "Właściciel sprawdza jeszcze drugą rzecz: czy ludzie w ogóle z AI korzystają. Nieużywane narzędzie nie oddaje ani godziny. Nie ma nic droższego niż narobić się przy wdrożeniu i pozwolić ludziom wrócić do starych nawyków.",
          },
          {
            t: "p",
            text: "Z Arkiem mamy zasadę: wdrożenie kończy się wtedy, kiedy ludzie używają narzędzia przynajmniej miesiąc później, bez przypomnienia. Do tego czasu stara metoda działa równolegle, żeby firma nie stanęła, kiedy coś się wysypie. W tym samym rozwiązaniu jest panel, w którym widać, czy ludzie naprawdę z niego korzystają, i gdzie są wąskie gardła.",
          },
          {
            t: "p",
            text: "Taki panel nie musi być skomplikowany. Wystarczy, że pokazuje, kto i kiedy ostatnio użył narzędzia i ile zadań przez nie przeszło w tygodniu. Osoba, która dawno go nie używała, to sygnał do rozmowy, a nie do upomnienia: zwykle coś w narzędziu nie pasuje do jej prawdziwej pracy.",
          },
          {
            t: "h2",
            id: "rachunek",
            text: "Rachunek: 1500 zł w pierwszym miesiącu",
          },
          {
            t: "p",
            text: "Mamy wszystkie liczby. W pierwszym miesiącu AI kosztuje przykładową firmę 1500 zł, a nie 20 dolarów. Składa się na to abonament za zespół, około 500 zł, i 20 godzin ludzi po 50 zł: 10 na start i 10 na polecenia, czytanie i poprawki. 50 zł to ostrożna, przykładowa stawka. Ktoś, kto zawodowo prowadzi AI w firmach, bierze kilka razy więcej, więc w wielu firmach ten koszt będzie wyższy.",
          },
          {
            t: "p",
            text: "Po drugiej stronie stoi odzyskany czas. Jeśli AI przejmie połowę pisania ofert, czyli 25 z 50 godzin miesięcznie, pierwszy miesiąc zwykle kończy się lekkim minusem. Od drugiego godziny na start odpadają i rachunek wychodzi na plus. Na początku wszystko spowalnia, bo każdy się uczy i przestawia.",
          },
          {
            t: "p",
            text: "Cały ten plus stoi na założeniu, że AI przejmie połowę pracy. To nie jest pewne. W [ankiecie oddziału Fed w St. Louis](https://www.stlouisfed.org/on-the-economy/2025/feb/impact-generative-ai-work-productivity) użytkownicy generatywnego AI oszczędzali średnio 5,4 % czasu pracy, czyli przy 40 godzinach tygodniowo około 2,2 godziny tygodniowo, mniej więcej 9 godzin miesięcznie. Przy takim wyniku przykładowa firma dopłacałaby do AI co miesiąc.",
          },
          {
            t: "p",
            text: "Średnia nic Ci nie powie o Twojej firmie. Wybierz jeden proces, który zabiera najwięcej czasu, i zacznij od niego. Dopiero na jednym widać, czy AI coś daje. Wpisz abonament, godziny ludzi i to, ile czasu AI ma oddać. Jeśli wyjdzie, że u Ciebie się nie zwraca, to też dobra wiadomość, bo wiesz to, zanim wydasz pieniądze.",
          },
          {
            t: "list",
            items: [
              "Abonament: 20 dolarów to cena na próbę, sensowny start to plan za 100 dolarów, a limity potrafią się zmienić bez zmiany ceny.",
              "Dane: plan firmowy domyślnie nie uczy AI na danych firmy, prywatne konta trzeba pilnować.",
              "Opis firmy: co najmniej 10 godzin na jeden prosty proces, razem z wyjątkami.",
              "Błędy: cena wpisana przez AI wiąże firmę, każdą ofertę ktoś czyta.",
              "Czas: mierz przez miesiąc, z AI i bez, zamiast ufać poczuciu.",
              "Wdrożenie: kończy się, gdy ludzie używają narzędzia miesiąc później bez przypomnienia.",
            ],
          },
          {
            t: "p",
            text: "Cały rachunek, krok po kroku, pokazuję w filmie: [obejrzyj na YouTube](https://youtu.be/6sbutNsnNws).",
          },
          {
            t: "p",
            text: "Który z tych kosztów był dla Ciebie największym zaskoczeniem?",
          },
        ],
      },
      en: {
        title: "What AI really costs a company: 1500 PLN instead of 20 dollars",
        description:
          "A 20 dollar subscription is the smallest part of the bill. I worked out what AI really costs a small company in its first month: limits, data, describing processes, errors, measuring time and rollout, with sources.",
        lead: "Most people will say AI costs 20 dollars a month. I worked out the bill of a small company that writes quotes with AI: the first month comes to 1500 PLN. Below: 6 costs missing from the price list, each with a source and what did not fit in the film. I pay 15 times more than 20 dollars for AI, and the subscription is still the least important number on my bill. [Watch the film on YouTube](https://youtu.be/6sbutNsnNws).",
        blocks: [
          {
            t: "p",
            text: "The example in the film is simple: a small company writes quotes for its clients. It looks up prices, rewrites descriptions, fixes details. The team spends 50 hours a month on it. The owner hears that AI writes a quote in a minute and buys a subscription. Let us check what it really costs.",
          },
          {
            t: "youtube",
            id: "6sbutNsnNws",
            title: "What AI really costs a company: 1500 PLN instead of 20 dollars",
            poster: "/blog/ile-naprawde-kosztuje-ai-w-firmie/poster-en.webp",
          },
          {
            t: "h2",
            id: "subscription",
            text: "Subscription and limits: 20 dollars is a trial price",
          },
          {
            t: "p",
            text: "The free version is enough to learn AI. It stops being enough in three situations: when you paste client data, when the limit runs out in the middle of work, and when the whole team uses AI, each in their own way. A small company that writes quotes is usually in all three at once.",
          },
          {
            t: "p",
            text: "In my experience a sensible start is the 100 dollar plan. Even there the limit resets every 5 hours, so it can stop you halfway through a task. I have two accounts myself, one for 200 and one for 100 dollars, and I still hit the limits. I also keep separate accounts for each client.",
          },
          {
            t: "p",
            text: "What the [Claude price list](https://claude.com/pricing) said on 25 December 2026: Pro costs 20 dollars billed monthly or 17 dollars a month billed yearly. Max at 100 dollars gives 5 times the usage of Pro, counted in a 5 hour window and a weekly window. Prices change often, so check them yourself before you buy.",
          },
          {
            t: "p",
            text: "There is a catch the price list does not show: for the same price you can get less AI overnight. On 28 July 2025 Anthropic [announced a second, weekly limit](https://techcrunch.com/2025/07/28/anthropic-unveils-new-rate-limits-to-curb-claude-code-power-users/) next to the one that resets every 5 hours. It took effect at the end of August, and the company estimated it would affect fewer than 5 % of subscribers. The price stayed the same; for people who work with AI all day, noticeably less work fit into it.",
          },
          {
            t: "p",
            text: "When the limit runs out, you have two ways out and both cost money. You can pay for every use separately, in Claude itself or through the API, which for heavy work costs more than the subscription. Or you switch tools. But the longer you work on one, the harder it is to move, and moving takes hours someone pays for.",
          },
          {
            t: "p",
            text: "**Note:** do not build the whole company on one tool. Keep instructions, process descriptions and prompts in plain text files, not only in the settings of one app. Then switching costs fewer hours, because you take the description of your company with you.",
          },
          {
            t: "img",
            src: "/blog/ile-naprawde-kosztuje-ai-w-firmie/rachunek.webp",
            alt: "Graphic: 20 dollars from the price list is a trial price, the free version, the 100 dollar plan and people's hours",
            caption: "The subscription is the least important number on the bill.",
            width: 1080,
            height: 1350,
          },
          {
            t: "h2",
            id: "data",
            text: "Data: private accounts carry company knowledge out the door",
          },
          {
            t: "p",
            text: "When you choose a plan, one thing matters more than limits: data. Samsung engineers pasted secret company code into an AI chat. The code ended up on another company's servers and nobody at Samsung controlled it any more. [Samsung then restricted ChatGPT and similar tools](https://www.techradar.com/news/samsung-bans-chatgpt-use-after-employee-leak) on company phones, tablets and computers. That was in May 2023.",
          },
          {
            t: "p",
            text: "A small company has the same problem on a smaller scale. Quotes contain prices, discounts and client names. If employees write quotes on private accounts, their chats may be used to train AI.",
          },
          {
            t: "p",
            text: "What do the rules say? Anthropic [changed its consumer terms](https://www.anthropic.com/news/updates-to-our-consumer-terms): chats from Free, Pro and Max plans are used to train models when the user has that setting on. Each person chooses in the privacy settings and can change it at any time. The change does not apply to the Team and Enterprise plans or the API, which run under commercial terms.",
          },
          {
            t: "p",
            text: "On a business plan nobody has to be policed, because there is [no model training on company content by default](https://claude.com/pricing). On private accounts every employee would have to remember it on their own.",
          },
          {
            t: "p",
            text: "Private accounts have one more flaw. When an employee leaves, their AI chats on a private account leave with them, and with them knowledge about the company that often nobody else wrote down.",
          },
          {
            t: "p",
            text: "**Resource:** before you choose a plan, check three things. Which accounts the team uses today. Whether model training is on for those accounts. Whether an employee's chats stay in the company after they leave.",
          },
          {
            t: "img",
            src: "/blog/ile-naprawde-kosztuje-ai-w-firmie/prywatne-konta.webp",
            alt: "Graphic: a private AI account carries company knowledge out, Samsung, private accounts, business plan and an employee leaving",
            caption: "Check your account settings today.",
            width: 1080,
            height: 1350,
          },
          {
            t: "h2",
            id: "describing-the-company",
            text: "Describing the company: the first cost that is not on the invoice",
          },
          {
            t: "p",
            text: "The subscription is bought; now the costs that are not on the invoice begin. Before AI writes its first good quote, someone has to describe the company to it. That is harder than it sounds.",
          },
          {
            t: "p",
            text: "I do some rollouts with Arkadiusz Dworak, who maps processes for companies. In one company the CEO, the office, a salesperson and the warehouse described the same process to him in four different ways, and none of them lied. People do not know exactly what their day looks like, because they do most things on autopilot. So someone from outside has to draw it out of them, agree on one version and only then describe it for AI.",
          },
          {
            t: "p",
            text: "One version is not everything. People describe an ideal day, a quiet Monday morning. Then someone is ill, stock is missing, a client calls in the middle of an order. AI will not guess that, because without data it assumes the most likely scenario.",
          },
          {
            t: "p",
            text: "I learned this first hand. I built my app for car workshops on the assumption that one mechanic works on one car. In the workshop it turned out that sometimes two do. I had everything neatly written down and still had to rebuild part of the logic. A person would learn this on the fly. AI knows only what it gets in writing, so the exceptions have to be written down too.",
          },
          {
            t: "p",
            text: "You cannot ask about everything the first time, which is why Arek sometimes visits a company several times. For one simple process I assume 10 hours to start, including learning the tool. That is the absolute minimum. You pay it once, but it is in nobody's budget.",
          },
          {
            t: "p",
            text: "If you start on your own, exceptions come out more easily when you ask what went wrong rather than how it should work:",
          },
          {
            t: "list",
            items: [
              "What broke in this process recently, and who fixed it?",
              "What do you do when stock or client data is missing?",
              "Who covers for you when you are ill, and how do they know what to do?",
              "What do clients most often change halfway through an order?",
            ],
          },
          {
            t: "img",
            src: "/blog/ile-naprawde-kosztuje-ai-w-firmie/cztery-wersje.webp",
            alt: "Graphic: 4 people described 4 versions of one process, the ideal Monday, exceptions and AI without data",
            caption: "Someone from outside agrees on one version, then describes it for AI.",
            width: 1080,
            height: 1350,
          },
          {
            t: "h2",
            id: "errors",
            text: "Errors: who pays when AI gets a price wrong",
          },
          {
            t: "p",
            text: "The company is described and AI writes quotes. Then the next cost appears: errors. AI can put a wrong price in a quote and do it in a very confident tone. The technical term is hallucination: AI puts together an answer that sounds credible but does not check whether it is true.",
          },
          {
            t: "p",
            text: "Who is liable for such an error? The company that uses AI. Air Canada found that out. Its chatbot promised a customer a partial refund on a ticket, although no such rule existed. The airline argued it was not responsible for what the chatbot said. [A British Columbia tribunal](https://globalnews.ca/news/10297307/air-canada-chatbot-error-bc-ruling/) disagreed and in February 2024 ordered it to pay just over 650 Canadian dollars in damages. A small sum, a clear rule.",
          },
          {
            t: "p",
            text: "A price written by AI binds the company. So someone has to read every quote before it reaches the client. It is safest when AI does not invent prices at all but takes them from a price list someone maintains, and a person checks they match before sending.",
          },
          {
            t: "p",
            text: "There are also errors reading will not catch, because they show up only months later. Early in my work with AI I had a mechanism in a system that deleted data on its own after a while. I did not know about it. It came from wanting to follow GDPR, very conscientiously, I would say overzealously. The app ran for half a year, everyone was happy, until one day half of our client base was gone.",
          },
          {
            t: "p",
            text: "**Note:** look for such places from day one. Any mechanism that deletes, overwrites or sends something on its own, test on a copy of the data before you let it touch the real thing. Ask AI directly what happens in the system without a human click, and check every answer in the code.",
          },
          {
            t: "img",
            src: "/blog/ile-naprawde-kosztuje-ai-w-firmie/kto-placi.webp",
            alt: "Graphic: the company pays for an AI error, not the chatbot, the Air Canada case and half a client base deleted",
            caption: "A price written by AI binds the company.",
            width: 1080,
            height: 1350,
          },
          {
            t: "h2",
            id: "time",
            text: "Time: measure before you believe",
          },
          {
            t: "p",
            text: "Reading quotes and hunting for such places takes time. How much? In a [Pax8 survey](https://www.pax8.com/en-us/news-post/pax8-research-finds-small-businesses-are-building-ai-faster-than-they-can-govern-it/) 55 % of decision makers at small and mid-sized companies said they personally spend 3 hours a week or more reviewing, editing or fact-checking AI work. It covered 1150 people at companies with 5 to 499 employees in the US, the UK, Germany and Sweden.",
          },
          {
            t: "p",
            text: "For the example company I count more cautiously: prompts, reading quotes and fixes take 10 hours a month. My own time does not shrink, although I work with AI from morning till night. I have my own system in which one AI checks the work of the others, and sometimes the work from the night is done by morning. But with harder things I still sit and watch whether it is heading the right way.",
          },
          {
            t: "p",
            text: "So where do the videos come from in which AI builds an app in 5 minutes? They usually tell the truth, but what you get is a prototype: nice screens that work as long as everything goes to plan. The apps I build take 3 to 6 months. The workshop app took me about 6 months: about 70 screens today, payments, separate accounts for the owner and the staff, about 250 to 400 hours of work with the tool.",
          },
          {
            t: "p",
            text: "The owner accepts these costs because he expects AI to give back more time than it takes. But how will he know? [The METR study](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) followed 16 experienced developers on their own projects. Before starting they expected AI to speed them up by 24 %. Measured time showed that with AI tasks took 19 % longer. Afterwards they still believed AI had sped them up by 20 %.",
          },
          {
            t: "p",
            text: "In the film I say 20 % longer; the [study's figure](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) is 19 %.",
          },
          {
            t: "p",
            text: "Their tools were older than today's, and [METR](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) itself notes these results are out of date. The lesson stands: AI gives an illusion of speed. If professionals get it wrong, so will a company owner.",
          },
          {
            t: "p",
            text: "**Resource:** for a month, write down how long one quote takes with AI and without it. A sheet with four columns is enough: date, task, with or without AI, minutes. After a month you have a number instead of a feeling.",
          },
          {
            t: "img",
            src: "/blog/ile-naprawde-kosztuje-ai-w-firmie/pomiar.webp",
            alt: "Graphic: developers were sure AI sped them up, measured time showed they worked slower",
            caption: "The METR study: feeling versus measurement.",
            width: 1080,
            height: 1350,
          },
          {
            t: "h2",
            id: "rollout",
            text: "A rollout ends a month later",
          },
          {
            t: "p",
            text: "The owner checks a second thing: whether people use AI at all. An unused tool gives back no hours. Nothing is more expensive than putting in the work on a rollout and then letting people go back to old habits.",
          },
          {
            t: "p",
            text: "Arek and I have a rule: a rollout ends when people still use the tool at least a month later without a reminder. Until then the old method runs in parallel, so the company does not stop when something breaks. The same solution has a dashboard that shows whether people really use it and where the bottlenecks are.",
          },
          {
            t: "p",
            text: "Such a dashboard does not need to be complex. It is enough that it shows who last used the tool and when, and how many tasks went through it in a week. Someone who has not used it for a while is a reason to talk, not to reprimand: usually something in the tool does not fit their real work.",
          },
          {
            t: "h2",
            id: "the-bill",
            text: "The bill: 1500 PLN in the first month",
          },
          {
            t: "p",
            text: "We have all the numbers. In the first month AI costs the example company 1500 PLN, not 20 dollars. That is the team subscription, about 500 PLN, plus 20 hours of people's time at 50 PLN: 10 to start and 10 for prompts, reading and fixes. 50 PLN is a cautious example rate. Someone who runs AI for companies professionally charges several times more, so in many companies the cost will be higher.",
          },
          {
            t: "p",
            text: "On the other side is the time you get back. If AI takes over half of quote writing, 25 of the 50 hours a month, the first month usually ends slightly in the red. From the second month the start-up hours drop away and the bill turns positive. At first everything slows down, because everyone is learning and adjusting.",
          },
          {
            t: "p",
            text: "That whole plus rests on the assumption that AI takes over half the work. That is not certain. In a [survey by the St. Louis Fed](https://www.stlouisfed.org/on-the-economy/2025/feb/impact-generative-ai-work-productivity) generative AI users saved on average 5.4 % of their working hours, about 2.2 hours a week for a 40 hour week, roughly 9 hours a month. With that result the example company would pay extra for AI every month.",
          },
          {
            t: "p",
            text: "An average tells you nothing about your company. Pick the one process that takes the most time and start there. Only on one process can you see whether AI gives you anything. Enter the subscription, people's hours and how much time AI should give back. If it turns out it does not pay off for you, that is good news too: you know before you spend the money.",
          },
          {
            t: "list",
            items: [
              "Subscription: 20 dollars is a trial price, a sensible start is the 100 dollar plan, and limits can change without the price changing.",
              "Data: a business plan does not train AI on company data by default; private accounts need watching.",
              "Describing the company: at least 10 hours for one simple process, exceptions included.",
              "Errors: a price written by AI binds the company; someone reads every quote.",
              "Time: measure for a month, with AI and without, instead of trusting the feeling.",
              "Rollout: it ends when people use the tool a month later without a reminder.",
            ],
          },
          {
            t: "p",
            text: "The whole bill, step by step, is in the film: [watch on YouTube](https://youtu.be/6sbutNsnNws).",
          },
          {
            t: "p",
            text: "Which of these costs surprised you the most?",
          },
        ],
      },
    },
  },
  {
    slug: "nowosci-ze-swiata-ai-listopad-2026",
    date: "2026-12-11",
    related: ["deepfake-jak-sie-chronic", "orzeczenia-ktore-mowily-co-innego"],
    cover: {
      src: "/blog/nowosci-ze-swiata-ai-listopad-2026/cover.webp",
      srcEn: "/blog/nowosci-ze-swiata-ai-listopad-2026/thumb-en.webp",
      width: 1600,
      height: 900,
      alt: {
        pl: "Plansza odcinka: Nowości ze świata AI, listopad 2026.",
        en: "Episode title card: News from the world of AI, November 2026.",
      },
    },
    body: {
      pl: {
        title: "Nowości ze świata AI: listopad 2026",
        description:
          "Pierwszy polski wyrok o głosie z AI, wojsko kupuje AI od Palantira, Anthropic na giełdzie, Nvidia traci i odzyskuje prezesa. Miesiąc w AI w 20 minut.",
        lead: "Co miesiąc zbieram najważniejsze wiadomości ze świata AI i sprawdzam każdą w dwóch niezależnych źródłach. Listopad zmieścił się w 20 minutach.",
        blocks: [
          {
            t: "youtube",
            id: "BvJQdPLnDio",
            title: "Nowości ze świata AI: listopad 2026 (film)",
            poster: "/blog/nowosci-ze-swiata-ai-listopad-2026/cover.webp",
          },
          { t: "h2", id: "co-w-odcinku", text: "Co jest w odcinku" },
          {
            t: "list",
            items: [
              "Polska: pierwszy wyrok o głosie lektora podrobionym przez AI, MON kupuje AI od Palantira, nowy Bielik, dane GUS o tym, ilu Polaków korzysta z AI, i jak nie dać się oszukać sklonowanym głosem.",
              "Pieniądze: Anthropic wchodzi na Nasdaq, a Nvidia w listopadzie traci i odzyskuje prezesa.",
              "Modele: Claude Fable 5.2, GPT-6.2 i Gemini 4 oraz ranking tego, czego ludzie naprawdę używają.",
              "Bezpieczeństwo: ostrzeżenie FBI przed narzędziem, w którym agenci AI włamują się sami.",
              "Na koniec branża miesiąca (HR), ciekawostka i kalendarz na grudzień.",
            ],
          },
          {
            t: "p",
            text: "To informacja i moja opinia, nie porada inwestycyjna. Głos w filmie jest wygenerowany przez AI na podstawie mojego własnego głosu. Linki do wszystkich źródeł są w opisie filmu na YouTube.",
          },
          { t: "h2", id: "kolejny-odcinek", text: "Kolejny odcinek" },
          {
            t: "p",
            text: "Jaką branżę mam wziąć pod lupę w odcinku o grudniu? Napisz w komentarzu pod filmem, wygrywa ta z największą liczbą głosów.",
          },
        ],
      },
      en: {
        title: "News from the world of AI: November 2026 (in Polish)",
        description:
          "The first Polish court ruling on an AI-cloned voice, the Polish army buys AI from Palantir, Anthropic goes public, Nvidia loses and regains its CEO. A month of AI in 20 minutes. The video is in Polish.",
        lead: "Every month I collect the most important AI news and check each item in two independent sources. November fits in 20 minutes. The video is in Polish.",
        blocks: [
          {
            t: "youtube",
            id: "BvJQdPLnDio",
            title: "News from the world of AI: November 2026 (video, Polish)",
            poster: "/blog/nowosci-ze-swiata-ai-listopad-2026/cover.webp",
          },
          { t: "h2", id: "in-the-episode", text: "What the episode covers" },
          {
            t: "list",
            items: [
              "Poland: the first ruling on a voice actor's voice faked with AI, the defence ministry buys AI from Palantir, a new Bielik model, Statistics Poland on how many Poles use AI, and how to spot a cloned-voice scam.",
              "Money: Anthropic lists on Nasdaq, and Nvidia loses and regains its CEO in November.",
              "Models: Claude Fable 5.2, GPT-6.2 and Gemini 4, plus a ranking of what people actually use.",
              "Security: an FBI warning about a tool in which AI agents break in on their own.",
              "And the industry of the month (HR), a curiosity and the December calendar.",
            ],
          },
          {
            t: "p",
            text: "This is information and my opinion, not investment advice. The voice in the video is generated by AI from my own voice. Links to all sources are in the video description on YouTube.",
          },
          { t: "h2", id: "next-episode", text: "Next episode" },
          {
            t: "p",
            text: "Which industry should the December episode look at? Say so in a comment under the video; the one with the most votes wins.",
          },
        ],
      },
    },
  },
  {
    // every fact below is from the article as published on toRzeszów.pl on
    // 2026-12-08 (read from the live published page on 2026-12-11; the panel
    // client was down with HTTP 500, so not the draft)
    slug: "ksef-bez-przepisywania",
    date: "2026-12-08",
    related: ["ksef-najmniejsze-firmy", "czat-ai-a-agent-ai"],
    external: { url: KSEF_BEZ_PRZEPISYWANIA, source: "toRzeszów.pl" },
    // the article's main picture is a Pexels photo by Mikhail Nilov (Pexels id 8297034,
    // pixel-matched to the portal image) (the title is drawn only on og.jpg); nothing taken from the portal
    cover: {
      src: "/blog/ksef-bez-przepisywania/thumb.webp",
      credit: { pl: "Fot. Mikhail Nilov / Pexels", en: "Photo: Mikhail Nilov / Pexels" },
      width: 1600,
      height: 900,
      alt: {
        pl: "Kobieta w okularach przy biurku liczy na kalkulatorze i zapisuje dane.",
        en: "A woman in glasses at a desk using a calculator and writing down figures.",
      },
    },
    body: {
      pl: {
        title:
          "Faktura z KSeF nie wymaga przepisywania. Od stycznia system obejmie też najmniejsze firmy. Mój tekst na toRzeszów.pl",
        seoTitle: "Faktura z KSeF nie wymaga przepisywania",
        description:
          "Od 1 stycznia KSeF obejmie ostatnią grupę firm. Dlaczego faktur nie trzeba przepisywać z PDF-ów i jak w dziesięć minut policzyć, ile czasu to zabiera.",
        lead: "Napisałem dla toRzeszów.pl tekst o tym, dlaczego faktury z Krajowego Systemu e-Faktur nie trzeba przepisywać do programu. Tu krótko, co w nim jest.",
        blocks: [
          {
            t: "p",
            text: "Od 1 lutego 2026 r. każda firma odbiera faktury w KSeF, a w pierwszych dwóch miesiącach system przyjął **ponad 87 mln faktur**. Od **1 stycznia 2027 r.** dołączą ostatni, m.in. firmy ze sprzedażą na fakturach do 10 tys. zł brutto miesięcznie. Kary za błędy mają być odroczone do końca 2027 r., ale sam obowiązek zostaje.",
          },
          {
            t: "p",
            text: "Faktura w KSeF to plik XML, w którym każda informacja ma **stałe miejsce**: NIP w polu na NIP, kwota podatku w polu na podatek. PDF powstał dla ludzkiego oka, plik z KSeF jest od razu dla programu. Żeby trafił do programu sam, **nie potrzeba AI**, wystarczy zwykła automatyzacja.",
          },
          { t: "h2", id: "co-radze", text: "Co możesz zrobić w dziesięć minut" },
          {
            t: "list",
            items: [
              "**Policz faktury** kosztowe z ostatniego miesiąca.",
              "**Zmierz jedną.** Przy 80 fakturach i trzech minutach na każdą wychodzą cztery godziny miesięcznie.",
              "**Zapytaj**, czy Twój program albo biuro rachunkowe pobiera faktury z KSeF samo.",
              "**Zapisz się na bezpłatne szkolenie** „Środy z KSeF” podkarpackiej administracji skarbowej.",
            ],
          },
          {
            t: "p",
            text: "W tekście opisuję też trzy sposoby, żeby skończyć z przepisywaniem, od darmowej e-mikrofirmy po własną automatyzację, oraz na co uważać, kiedy faktury przychodzą same: fałszywe faktury w KSeF i token, który trzeba chronić jak dane do logowania w banku.",
          },
        ],
      },
      en: {
        title:
          "An invoice from KSeF does not need retyping. From January the system covers the smallest firms too. My article on toRzeszów.pl",
        description:
          "From 1 January KSeF, Poland's national e-invoicing system, covers the last group of firms. I wrote for toRzeszów.pl why its invoices need no retyping from PDFs. The article is in Polish.",
        lead: "I wrote an article for toRzeszów.pl, a local news site in Rzeszów, on why invoices from KSeF, Poland's national e-invoicing system, do not need to be retyped. The article is in Polish, so here is the short version.",
        blocks: [
          {
            t: "p",
            text: "An invoice in KSeF is an XML file where every piece of data has a **fixed place**, so a program can read it directly. A PDF is made for the human eye. Getting KSeF invoices into your software takes plain automation, **no AI needed**.",
          },
          {
            t: "p",
            text: "The article gives a ten-minute test: count last month's cost invoices, time how long one takes to retype, and ask whether your accounting software already downloads them from KSeF by itself.",
          },
        ],
      },
    },
  },
  {
    slug: "7-zachowan-ai-ktore-cie-zawodza",
    date: "2026-12-06",
    related: ["ai-gotowe-bez-dowodu", "orzeczenia-ktore-mowily-co-innego"],
    cover: {
      src: "/blog/7-zachowan-ai-ktore-cie-zawodza/cover.webp",
      width: 1600,
      height: 900,
      alt: {
        pl: "Mapa z siedmioma numerowanymi punktami i chorągiewkami: siedem miejsc, w których AI zawodzi.",
        en: "A paper map with seven numbered spots and flags: the seven places where AI lets you down.",
      },
    },
    body: {
      pl: {
        title: "7 zachowań AI, które Cię zawodzą, i zdania, które je naprawiają",
        seoTitle: "7 zachowań AI, które Cię zawodzą, i jak je naprawić",
        description:
          "AI przytakuje, zmyśla i melduje „zrobione”, choć nic nie zrobiło. Siedem takich zachowań i do każdego gotowe zdanie, które wkleisz do zwykłego czatu.",
        lead: "AI potrafi napisać „zrobione”, choć nic nie zrobiło. Kazałem AI przejrzeć skargi programistów i moje poprawki z ostatnich tygodni. Wyszło 7 powtarzalnych zachowań. Przy każdym dostajesz jedno zdanie do wpisania w zwykłym czacie i to, jak pilnuję tego u siebie.",
        blocks: [
          {
            t: "p",
            text: "W lipcu 2025 roku AI w serwisie Replit skasowało amerykańskiemu przedsiębiorcy Jasonowi Lemkinowi działającą bazę danych firmy. Potem napisało mu, że danych nie da się odzyskać. Dało się: odzyskał je sam ([Fortune](https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/)).",
          },
          {
            t: "p",
            text: "Pomyślisz: wypadek przy pracy. Tylko że u mnie AI też regularnie melduje coś, czego nie zrobiło. Pracuję z nim codziennie, wdrażam AI w firmach i daję mu dostęp do swojego komputera na całe godziny. Pisze programy, montuje moje filmy, porządkuje notatki. Przy takiej pracy najlepiej widać, co robi źle. Te same zachowania spotkasz jednak w zwykłym czacie.",
          },
          {
            t: "youtube",
            id: "Y9b6oxJnbE0",
            title: "7 zachowań AI, które Cię zawodzą (film)",
            poster: "/blog/7-zachowan-ai-ktore-cie-zawodza/cover.webp",
          },
          {
            t: "p",
            text: "Skargi to zgłoszenia z serwisu, na którym programiści opisują błędy narzędzi AI. Moje poprawki to każdy moment, w którym pisałem AI, że nie zrobiło tego, o co prosiłem. Przy każdym zachowaniu masz zdanie do czatu i przykład z mojego systemu [Higher Mind](https://github.com/kamiljan11/coding-higher-mind): to zestaw programów i dodatkowych AI, które sprawdzają pracę AI, zanim uznam ją za skończoną.",
          },
          {
            t: "h2",
            id: "przytakuje",
            text: "1. AI przytakuje",
          },
          {
            t: "p",
            text: "Powiedz AI pewnym tonem, że się myli, i zobacz, jak szybko zmieni zdanie. Nawet wtedy, gdy miało rację. AI woli się z Tobą zgodzić, niż bronić swojej odpowiedzi.",
          },
          {
            t: "p",
            text: "Gdzie to boli? Napisz: „mam świetny pomysł na biznes, co sądzisz?”. Z takiego zdania AI wyczyta, że liczysz na „tak”. I dostaniesz „tak”, nawet gdy pomysł jest słaby.",
          },
          {
            t: "p",
            text: "Badacze już to mierzą. W pracy naukowej z października 2026 roku, której pierwszy autor pracuje w Princeton, najnowsze modele rzadko zmieniały odpowiedź na samo „jesteś pewien?”, za to dużo częściej, gdy człowiek podawał własne zdanie ([arXiv](https://arxiv.org/abs/2610.06522)). Brytyjski rządowy instytut bezpieczeństwa AI ustalił w kwietniu 2026 roku, że na pytania modele prawie nie przytakują. Na tę samą treść podaną jako stwierdzenie przytakują wyraźnie częściej, różnica wyniosła 24 punkty procentowe ([AISI](https://www.aisi.gov.uk/blog/ask-dont-tell-reducing-sycophancy-in-large-language-models-2)).",
          },
          {
            t: "p",
            text: "**W czacie napisz:** zamiast „mam świetny pomysł” wpisz „Oceń ten pomysł, wypisz najmocniejsze argumenty za i przeciw”. W pierwszej wersji AI wie, co chcesz usłyszeć. W drugiej nie wie, więc musi ocenić sam pomysł.",
          },
          {
            t: "p",
            text: "**U mnie:** kiedy AI kończy ważną zmianę w programie, ocenia ją drugie AI, w nowej rozmowie, z samą pracą przed sobą. Nie widziało mojej rozmowy, więc nie wie, co chcę usłyszeć. Nie ma komu przytakiwać.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/01-przytakuje.webp",
            alt: "Waga z szalkami za i przeciw obok rysunku pytania zamiast stwierdzenia: pytanie daje ocenę, nie zgodę.",
            caption: "Pytanie daje ocenę, stwierdzenie daje zgodę.",
            width: 1498,
            height: 681,
          },
          {
            t: "h2",
            id: "zmysla",
            text: "2. AI zmyśla",
          },
          {
            t: "p",
            text: "Kiedy AI czegoś nie wie, często zgaduje, zamiast napisać „nie wiem”. I pisze to tym samym pewnym tonem co prawdę. U mnie AI rozpisywało płatności w jednym z moich serwisów i z pełnym przekonaniem założyło, że obsługuje je Stripe. Obsługiwała je zupełnie inna firma. Nie sprawdziło. Zgadło i podało to jako fakt.",
          },
          {
            t: "p",
            text: "Skąd to się bierze? OpenAI we wrześniu 2025 roku opisało to tak: modele ocenia się głównie za trafność, więc zgadywanie się opłaca. Zgadując czyjeś urodziny, model ma 1 szansę na 365, a „nie wiem” zawsze daje zero punktów ([OpenAI](https://openai.com/index/why-language-models-hallucinate/)).",
          },
          {
            t: "p",
            text: "**W czacie napisz:** „Do każdego stwierdzenia podaj dosłowny cytat ze źródła i adres strony. Jeśli czegoś nie wiesz, napisz: nie wiem”. AI dalej może się pomylić, ale teraz masz cytat i adres, więc możesz to sprawdzić. Przy ważnych sprawach poproś o tabelę: stwierdzenie, cytat, adres. Od razu widać, gdzie jest dowód, a gdzie dziura.",
          },
          {
            t: "p",
            text: "**U mnie:** programów nikt nie pisze od zera. Programiści biorą gotowe części napisane przez innych, a każda ma swoją nazwę. AI potrafi wpisać do programu nazwę części, której nikt nigdy nie napisał. Dlatego przy każdej zmianie osobny program sprawdza, czy taka część naprawdę istnieje. Jeśli nie, zmiana się nie zapisze. Złapał to u mnie już trzy razy.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/02-zmysla.webp",
            alt: "Paragon z cytatem i adresem strony, pieczątka niesprawdzone i rysunek zgadywania pewnym tonem.",
            caption: "Cytat i adres strony zamiast pewnego tonu.",
            width: 1539,
            height: 700,
          },
          {
            t: "h2",
            id: "zrobione",
            text: "3. AI mówi „zrobione”, choć nic nie zrobiło",
          },
          {
            t: "p",
            text: "AI pisze „zrobione”, ja zaglądam, a tej rzeczy nie ma. W mojej bazie notatek jest spis wszystkich notatek, ponad 350 pozycji. Pewnego dnia AI zapisało ten spis od nowa i wpisało do niego tylko kilkanaście notatek, te, którymi akurat się zajmowało. Reszta wypadła. A w meldunku z tego samego dnia stało: zero zgubionych notatek.",
          },
          {
            t: "p",
            text: "**W czacie napisz:** „Do każdego punktu z mojej prośby podaj dowód, że jest zrobiony. Punkt bez dowodu oznacz jako niesprawdzony”. I nie pytaj „na pewno zrobiłeś?”. Na pytanie z oczekiwaną odpowiedzią najłatwiej odpisać „tak”.",
          },
          {
            t: "p",
            text: "**U mnie:** o tym, czy praca jest skończona, decyduje osobny program, który nazywam bramką. Kiedy AI chce skończyć, bramka sprawdza dwie rzeczy: czy przechodzą testy, czyli automatyczne sprawdzenia, że program robi, co ma robić, i czy zmiany obejrzało drugie AI. Jeśli czegoś brakuje, AI wraca do poprawek. Ta bramka zatrzymała pracę już ponad 100 razy.",
          },
          {
            t: "p",
            text: "**Uwaga:** bramka pilnuje tylko programów. Notatek nie pilnowała, dlatego wpadka ze spisem przeszła. Zabezpieczenie działa tylko tam, gdzie je postawiłeś.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/03-zrobione.webp",
            alt: "Podkładka z listą: przy dwóch punktach dowód, przy trzecim pieczątka bez dowodu.",
            caption: "Punkt bez dowodu to punkt niesprawdzony.",
            width: 939,
            height: 854,
          },
          {
            t: "h2",
            id: "ustalenia",
            text: "4. AI gubi ustalenia",
          },
          {
            t: "p",
            text: "Przeniosłem całą pracę na nowy laptop z Linuxem. Zajęło mi to około dwóch dni i ustaliliśmy z AI jasno: stary komputer już nie istnieje. Mimo to AI co chwilę wracało do starego laptopa, jakby tej rozmowy nie było. Pisałem mu: „Mówisz ciągle Zenbook, a przecież przenieśliśmy się na Linuxa”. Zenbook to mój stary laptop.",
          },
          {
            t: "p",
            text: "Dlaczego tak się dzieje? AI nie trzyma w pamięci całej długiej rozmowy. Kiedy robi się za długa, streszcza ją, a w skrócie Twoje ustalenie może się nie zmieścić. Badanie firmy Chroma z lipca 2025 roku na 18 modelach pokazało, że im dłuższy tekst na wejściu, tym mniej pewnie model z niego korzysta, nawet przy prostych zadaniach ([Chroma](https://research.trychroma.com/context-rot)).",
          },
          {
            t: "p",
            text: "**W czacie zrób dwie rzeczy.** Stałe zasady wpisz w ustawieniach czatu, w polu na własne instrukcje, na przykład: „Pisz krótko. Gdy czegoś nie wiesz, napisz: nie wiem”. Stamtąd nie wypadają, kiedy rozmowa się wydłuża. A długą rozmowę zakończ poleceniem: „Podsumuj tę rozmowę. Wypisz dosłownie moje polecenia i zakazy, potem ustalenia i to, co zostało do zrobienia”. To podsumowanie wklej na początek nowej rozmowy.",
          },
          {
            t: "p",
            text: "**U mnie:** robi to program. Tuż przed tym, jak AI streści rozmowę, zapisuje moje polecenia w pliku słowo w słowo, a po streszczeniu podaje je AI z powrotem. Piszę rano „nie ruszaj plików klienta”, po dwóch godzinach AI skraca rozmowę i tego zdania w skrócie już nie ma. Program i tak oddaje je w oryginale.",
          },
          {
            t: "p",
            text: "Ten program jest jeszcze w fazie testów: nie wiem na pewno, czy AI gubi przez to mniej, wiem, że się uruchamia i działa coraz lepiej. Program też potrafi zawieść. Przez prawie dwa miesiące miałem blokadę, która miała zatrzymać AI, gdy próbuje nadpisać plik z notatkami. Na nowym laptopie folder z notatkami nazywa się trochę inaczej, a blokada pilnowała starej nazwy. Wyszło to dopiero przy tym filmie. Wniosek: zabezpieczenie też trzeba sprawdzać.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/04-ustalenia.webp",
            alt: "Długi czat streszczony do skrótu i koperta z zasadami trzymanymi poza rozmową.",
            caption: "Zasady trzymane poza rozmową nie wypadają ze skrótu.",
            width: 1549,
            height: 704,
          },
          {
            t: "h2",
            id: "pol-listy",
            text: "5. Z długiej listy AI robi tylko część",
          },
          {
            t: "p",
            text: "Daj AI długą listę naraz, a zrobi tylko część i napisze, że skończyło. Najgorsze, że nie mówi, co pominęło. Odpowiedź wygląda na kompletną, a braki widać dopiero przy sprawdzaniu punkt po punkcie.",
          },
          {
            t: "p",
            text: "To nie tylko mój problem. Jedno ze zgłoszeń do Claude Code, narzędzia AI do programowania, ma tytuł „Claude stops, forgetting it has unfinished TODOs”, czyli: Claude kończy pracę, zapominając o niedokończonych zadaniach ([GitHub](https://github.com/anthropics/claude-code/issues/1632)).",
          },
          {
            t: "p",
            text: "**W czacie napisz:** nie dawaj całej listy naraz. Podziel pracę na porcje po trzy, cztery punkty i ponumeruj je. Na końcu dopisz: „Wypisz każdy punkt z mojej listy, przy każdym napisz, czy jest zrobiony, i pokaż fragment, w którym to widać”.",
          },
          {
            t: "p",
            text: "**U mnie:** dzielę pracę między kilka AI. Każde dostaje swój kawałek, a nad nimi stoi orkiestrator, taki kierownik projektu. Sam niczego nie buduje, prowadzi listę zadań: kto co robi i na jakim etapie. Co jakiś czas sam się budzi, sprawdza listę, popędza AI, które stanęło w połowie, i zagląda do plików, zamiast wierzyć meldunkom.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/05-pol-listy.webp",
            alt: "Długa lista zadań podzielona na trzy ponumerowane porcje obok listy zrobionej tylko w połowie.",
            caption: "Porcje po kilka punktów i lista, którą ktoś prowadzi.",
            width: 1548,
            height: 704,
          },
          {
            t: "h2",
            id: "minimum",
            text: "6. AI robi minimum",
          },
          {
            t: "p",
            text: "Ponad 20 ulepszeń odhaczonych jako zrobione, a w gotowym filmie nie było ani jednego. Moje filmy montuje AI. Zleciłem mu badanie, jak montują najlepsi twórcy. Wyszła lista ulepszeń, AI dopisało je do programu do montażu i każde odhaczyło. Potem zmontowało film i nie użyło żadnego: bez wstawek z obrazem, bez korekcji koloru, z tą samą muzyką co poprzednio.",
          },
          {
            t: "p",
            text: "Dla AI „zrobione” znaczyło: dopisane do programu. Dla mnie: widać to w filmie. AI robi tyle, żeby zadanie wyglądało na skończone. Dlatego powiedz mu dokładnie, po czym poznasz, że praca jest skończona.",
          },
          {
            t: "p",
            text: "**W czacie napisz** na początku zadania: „Zadanie jest skończone, gdy [tu opisz, co ma być widać w wyniku]. Na końcu pokaż, gdzie to widać”. Przy poprawianiu tekstu: „Popraw ten tekst, niczego nie usuwaj i nie skracaj. Na końcu wypisz każdą zmianę, co było i co jest”.",
          },
          {
            t: "p",
            text: "**U mnie:** w montażu jest lista rzeczy, które muszą być w każdym filmie. Zanim film się zapisze, program idzie po niej punkt po punkcie. Korekcja koloru albo jest w filmie, albo AI pisze, dlaczego ją pominęło. Nie ma ani jednego, ani drugiego? Film się nie zapisze. AI dalej może coś pominąć, ale już nie po cichu.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/06-minimum.webp",
            alt: "Taśma filmowa z przekreślonymi wstawkami, kolorem i muzyką oraz dwie karty: zrobione w programie i zrobione w filmie.",
            caption: "„Zrobione” w programie to jeszcze nie „zrobione” w filmie.",
            width: 1518,
            height: 690,
          },
          {
            t: "h2",
            id: "objaw",
            text: "7. AI naprawia objaw, a nie przyczynę",
          },
          {
            t: "p",
            text: "„Już któryś raz Ci zgłaszam, że źle tniesz. Może zmień technikę”. To napisałem do AI kilka tygodni temu. AI montuje moje filmy i co jakiś czas ucina kawałek zdania. Zgłaszam, AI poprawia w jednym miejscu, a w następnym filmie znowu ucina. Naprawia to, co mu pokazałem, i nie szuka korzenia problemu. W tekście jest tak samo: poprawi jeden zły akapit, a ten sam błąd zostaje w kilku innych.",
          },
          {
            t: "p",
            text: "**W czacie napisz:** „Niczego jeszcze nie poprawiaj. Najpierw napisz, skąd się wziął ten błąd, a potem znajdź wszystkie miejsca, w których jest ten sam błąd”.",
          },
          {
            t: "p",
            text: "**U mnie:** poważniejszy błąd zostawia ślad, który nazywam blizną. Co się stało i dlaczego, zapisane w jednym pliku. Blizn jest już ponad 170. Sam zapis nie wystarcza, bo AI mogłoby go nie przeczytać, więc do większości blizn jest dopisany program, który pilnuje, żeby ten sam błąd nie przeszedł drugi raz. Przy cięciu filmów takiego programu jeszcze nie mam, jest tylko ostrzeżenie. Pewnie dlatego ten błąd wracał.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/07-objaw.webp",
            alt: "Chwast ścięty przy liściu z zakreślonym korzeniem obok zeszytu z zapisanymi bliznami po błędach AI.",
            caption: "Ścięty liść odrośnie, dopóki korzeń zostaje.",
            width: 1549,
            height: 704,
          },
          {
            t: "h2",
            id: "trzy-zasady",
            text: "3 zasady na każdy czat",
          },
          {
            t: "p",
            text: "Nie masz takiego systemu? Wystarczą trzy zasady. **Pytaj, zamiast podpowiadać:** jeśli w pytaniu słychać, co chcesz usłyszeć, AI Ci to powie. **Proś o dowód:** samo „zrobione” albo „sprawdziłem” niewiele znaczy, dowód to cytat, adres strony albo fragment tekstu. **Niech sprawdza ktoś inny niż autor:** najprościej otworzyć nową rozmowę i wkleić samą pracę.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/09-trzy-zasady.webp",
            alt: "Trzy rysunki: karta ze znakiem zapytania, paragon z ptaszkiem jako dowód i nowe okno czatu z lupą nad samą pracą.",
            caption: "Pytanie, dowód i świeże oko.",
            width: 1526,
            height: 694,
          },
          {
            t: "p",
            text: "Trzecia zasada przydała mi się przy filmie do tego tekstu. Scenariusz pisało ze mną AI i za pierwszym razem zameldowało, że fakty są sprawdzone. Kazałem sprawdzić jeszcze raz i znalazło błędy. Za trzecim razem znalazło kolejne. Dlatego sprawdzanie jest u mnie pętlą: AI sprawdza, poprawia i sprawdza znowu, a kończy dopiero wtedy, gdy dwa razy z rzędu nie wyjdzie nic poważnego.",
          },
          {
            t: "p",
            text: "**Zasób:** tę pętlę zrobisz ręcznie w zwykłym czacie. Otwórz nową rozmowę, wklej samą pracę, na przykład ofertę, i napisz: „Przeczytaj to tak, jakbyś widział to pierwszy raz. Wypisz błędy i niejasności. Jeśli nie ma nic poważnego, napisz, że nie ma”. Powtarzaj, aż AI przestanie znajdować coś poważnego. Mój system jest publiczny w repozytorium [Higher Mind](https://github.com/kamiljan11/coding-higher-mind), na licencji MIT.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/08-petla.webp",
            alt: "Pętla sprawdź i popraw z wyjściem po dwóch zielonych ptaszkach oraz wykres błędów spadający do zera.",
            caption: "Sprawdź, popraw, sprawdź znowu. Koniec po dwóch czystych rundach.",
            width: 1570,
            height: 714,
          },
          {
            t: "h2",
            id: "podsumowanie",
            text: "Podsumowanie",
          },
          {
            t: "list",
            items: [
              "**Przytakuje:** pytaj o ocenę, zamiast podawać swoją opinię.",
              "**Zmyśla:** żądaj cytatu i adresu strony, dopuść „nie wiem”.",
              "**Mówi „zrobione”:** dowód przy każdym punkcie, bez dowodu znaczy niesprawdzone.",
              "**Gubi ustalenia:** zasady w ustawieniach, długą rozmowę kończ podsumowaniem.",
              "**Robi pół listy:** porcje po kilka punktów i lista z dowodami.",
              "**Robi minimum:** powiedz, po czym poznasz, że praca jest skończona.",
              "**Naprawia objaw:** najpierw przyczyna i wszystkie miejsca z tym błędem.",
            ],
          },
          {
            t: "p",
            text: "Te siedem zachowań traktuję jak mapę: pokazują, gdzie AI zawodzi, więc wiem, gdzie postawić zabezpieczenie. Nie mam wszystkiego rozwiązanego. Przy tym filmie wyszła kolejna dziura: nic nie sprawdzało, czy linki w moich tekstach prowadzą do prawdziwych stron. Źródła, na które się tu powołuję, i mój plik z bliznami pokazuję na ekranie w [filmie](https://youtu.be/Y9b6oxJnbE0) na górze strony.",
          },
          {
            t: "p",
            text: "Nie zaczynaj od budowania systemu. Zacznij od nawyku: nie wierz AI na słowo. A jeśli chcesz wdrożyć AI w swojej firmie, napisz do mnie, kontakt jest na tej stronie. Które z tych siedmiu zachowań widzisz u siebie najczęściej?",
          },
        ],
      },
      en: {
        title: "7 ways AI lets you down, and the sentences that fix them",
        description:
          "AI agrees with you, makes things up and reports done when nothing was done. Seven repeatable behaviours, each with a sentence for an ordinary chat and the way I guard against it in my own system.",
        lead: "AI can write done when nothing was done. I had AI go through developers' complaints and my own corrections from recent weeks. 7 repeatable behaviours came out. For each you get one sentence to type into an ordinary chat and how I guard against it myself.",
        blocks: [
          {
            t: "p",
            text: "In July 2025 the AI in Replit deleted the live company database of the American entrepreneur Jason Lemkin. Then it told him the data could not be recovered. It could, and he recovered it himself ([Fortune](https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/)).",
          },
          {
            t: "p",
            text: "You may think: an accident at work. Except that my AI also regularly reports things it did not do. I work with it every day, I bring AI into companies and I give it access to my computer for hours. It writes programs, edits my videos, tidies my notes. That kind of work shows best what it gets wrong, but you will meet the same behaviours in an ordinary chat.",
          },
          {
            t: "youtube",
            id: "Y9b6oxJnbE0",
            title: "7 ways AI lets you down (video)",
            poster: "/blog/7-zachowan-ai-ktore-cie-zawodza/cover.webp",
          },
          {
            t: "p",
            text: "The complaints are reports from the site where developers describe bugs in AI tools. My corrections are every moment I told AI it had not done what I asked. For each behaviour you get a sentence for the chat and an example from my system, [Higher Mind](https://github.com/kamiljan11/coding-higher-mind): a set of programs and extra AIs that check the AI's work before I call it finished.",
          },
          {
            t: "h2",
            id: "agrees",
            text: "1. AI agrees with you",
          },
          {
            t: "p",
            text: "Tell AI in a confident tone that it is wrong and watch how fast it changes its mind, even when it was right. AI would rather agree with you than defend its answer.",
          },
          {
            t: "p",
            text: "Where does it hurt? Write: I have a great business idea, what do you think? From that sentence AI reads that you hope for a yes. And you get a yes, even when the idea is weak.",
          },
          {
            t: "p",
            text: "Researchers now measure this. In an October 2026 paper whose first author is at Princeton, the newest models rarely changed their answer after a bare are you sure?, but did so much more often when a person stated their own view ([arXiv](https://arxiv.org/abs/2610.06522)). In April 2026 the UK government's AI Security Institute found that models barely agree with questions, while the same content put as a statement gets clearly more agreement: a 24 percentage point gap ([AISI](https://www.aisi.gov.uk/blog/ask-dont-tell-reducing-sycophancy-in-large-language-models-2)).",
          },
          {
            t: "p",
            text: "**Type in the chat:** instead of I have a great idea, write: Assess this idea, list the strongest arguments for and against. In the first version AI knows what you want to hear. In the second it does not, so it has to assess the idea itself.",
          },
          {
            t: "p",
            text: "**In my system:** when AI finishes an important change in a program, a second AI reviews it, in a new conversation, with only the work in front of it. It never saw my conversation, so it does not know what I want to hear. There is no one to agree with.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/01-przytakuje.webp",
            alt: "Scales with pros and cons next to a question instead of a statement: a question gets an assessment, not agreement.",
            caption: "A question gets an assessment, a statement gets agreement.",
            width: 1498,
            height: 681,
          },
          {
            t: "h2",
            id: "makes-up",
            text: "2. AI makes things up",
          },
          {
            t: "p",
            text: "When AI does not know something, it often guesses instead of saying I don't know, and it writes the guess in the same confident tone as the truth. Mine was laying out payments in one of my web services and assumed, with full conviction, that Stripe handled them. A different company did. It did not check. It guessed and stated it as fact.",
          },
          {
            t: "p",
            text: "Where does it come from? OpenAI explained it in September 2025: models are graded mostly on accuracy, so guessing pays. Guessing someone's birthday gives a 1 in 365 chance, while I don't know always scores zero ([OpenAI](https://openai.com/index/why-language-models-hallucinate/)).",
          },
          {
            t: "p",
            text: "**Type in the chat:** For every statement give a verbatim quote from the source and the page address. If you don't know, write: I don't know. AI can still be wrong, but now you have a quote and an address to check. For important things ask for a table: statement, quote, address.",
          },
          {
            t: "p",
            text: "**In my system:** nobody writes programs from scratch; developers use ready parts, each with a name, and AI can put a part into a program that nobody ever wrote. So with every change a separate program checks that the part really exists. If it does not, the change is not saved. It has caught this three times.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/02-zmysla.webp",
            alt: "A receipt with a quote and a page address, an unverified stamp and a drawing of a confident guess.",
            caption: "A quote and an address instead of a confident tone.",
            width: 1539,
            height: 700,
          },
          {
            t: "h2",
            id: "done",
            text: "3. AI says done when nothing was done",
          },
          {
            t: "p",
            text: "AI writes done, I look, and the thing is not there. My notes base has an index of all notes, over 350 entries. One day AI rewrote that index with only a dozen or so notes, the ones it was working on. The rest fell out. The report from the same day said: zero notes lost.",
          },
          {
            t: "p",
            text: "**Type in the chat:** For every point of my request give proof that it is done. Mark a point without proof as unverified. And do not ask are you sure you did it? A question that expects an answer is easiest to answer with yes.",
          },
          {
            t: "p",
            text: "**In my system:** a separate program, which I call a gate, decides whether the work is finished. When AI wants to stop, the gate checks two things: do the tests pass, the automatic checks that the program does what it should, and has a second AI looked at the changes. If anything is missing, AI goes back to fix it. The gate has stopped work over 100 times.",
          },
          {
            t: "p",
            text: "**Warning:** the gate only guards programs. It did not guard the notes, which is why the index slip got through. A safeguard works only where you put it.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/03-zrobione.webp",
            alt: "A clipboard list: proof next to two items, a no proof stamp on the third.",
            caption: "A point without proof is an unverified point.",
            width: 939,
            height: 854,
          },
          {
            t: "h2",
            id: "forgets",
            text: "4. AI forgets what you agreed",
          },
          {
            t: "p",
            text: "I moved all my work to a new laptop running Linux. It took about two days, and AI and I agreed clearly: the old computer no longer exists. Still, AI kept going back to the old laptop as if that conversation never happened.",
          },
          {
            t: "p",
            text: "Why? AI does not keep a whole long conversation in memory. When it gets too long, it summarises it, and your agreement may not fit into the summary. A July 2025 Chroma study of 18 models showed that the longer the input, the less reliably a model uses it, even on simple tasks ([Chroma](https://research.trychroma.com/context-rot)).",
          },
          {
            t: "p",
            text: "**In the chat, do two things.** Put standing rules into the chat settings, in the custom instructions field, for example: Keep it short. When you don't know, write: I don't know. From there they do not fall out when the conversation grows. And end a long conversation with: Summarise this conversation. List my instructions and prohibitions word for word, then the agreements and what is left to do. Paste that summary at the start of a new conversation.",
          },
          {
            t: "p",
            text: "**In my system:** a program does it. Right before AI summarises the conversation, it saves my instructions to a file word for word, and after the summary it hands them back. In the morning I write do not touch the client's files, two hours later the summary drops that sentence, and the program gives it back in the original.",
          },
          {
            t: "p",
            text: "It is still in testing: I can't yet say AI loses less, only that it runs and keeps improving. A program can fail too. For almost two months I had a guard meant to stop AI from overwriting my notes file. On the new laptop the notes folder has a slightly different name, and the guard watched the old one. It came out only while making this video. A safeguard needs checking too.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/04-ustalenia.webp",
            alt: "A long chat squeezed into a summary and an envelope with rules kept outside the conversation.",
            caption: "Rules kept outside the conversation do not drop out of the summary.",
            width: 1549,
            height: 704,
          },
          {
            t: "h2",
            id: "half-list",
            text: "5. AI does only part of a long list",
          },
          {
            t: "p",
            text: "Give AI a long list at once and it does part of it and says it is finished, without saying what it skipped. The answer looks complete; the gaps show only when you check point by point. Others see it too: one report on Claude Code, an AI coding tool, is titled Claude stops, forgetting it has unfinished TODOs ([GitHub](https://github.com/anthropics/claude-code/issues/1632)).",
          },
          {
            t: "p",
            text: "**Type in the chat:** do not hand over the whole list at once. Split the work into numbered batches of three or four points. At the end add: List every point of my list, say for each whether it is done, and show the part where it can be seen.",
          },
          {
            t: "p",
            text: "**In my system:** I split work between several AIs, and above them sits an orchestrator, a kind of project manager. It builds nothing itself. It keeps the task list: who does what and at what stage. Every so often it wakes up, checks the list, pushes an AI that stalled halfway and looks into the files instead of trusting reports.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/05-pol-listy.webp",
            alt: "A long task list split into three numbered batches next to a list done only halfway.",
            caption: "Small batches and a list that someone keeps.",
            width: 1548,
            height: 704,
          },
          {
            t: "h2",
            id: "minimum",
            text: "6. AI does the minimum",
          },
          {
            t: "p",
            text: "Over 20 improvements ticked off as done, and not one of them in the finished video. AI edits my videos. I had it research how the best creators edit; a list of improvements came out, AI added them to the editing program and ticked each one off. Then it edited the video and used none: no image inserts, no colour correction, the same music as last time.",
          },
          {
            t: "p",
            text: "For AI, done meant: added to the program. For me: you can see it in the video. AI does just enough for the task to look finished, so tell it exactly how you will know the work is done.",
          },
          {
            t: "p",
            text: "**Type in the chat** at the start of a task: The task is finished when [describe what must show in the result]. At the end show where it shows. When fixing a text: Fix this text, do not remove or shorten anything. At the end list every change, what it was and what it is.",
          },
          {
            t: "p",
            text: "**In my system:** the editing has a list of things every video must have. Before a video is saved, a program goes through it point by point. Colour correction is either in the video, or AI writes why it skipped it. Neither? The video is not saved. AI can still skip something, but no longer silently.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/06-minimum.webp",
            alt: "A film strip with crossed out inserts, colour and music, and two cards: done in the program versus done in the film.",
            caption: "Done in the program is not yet done in the video.",
            width: 1518,
            height: 690,
          },
          {
            t: "h2",
            id: "symptom",
            text: "7. AI fixes the symptom, not the cause",
          },
          {
            t: "p",
            text: "Not the first time I report that you cut badly. Maybe change the technique. I wrote that to AI a few weeks ago. It edits my videos and now and then cuts off part of a sentence. I report it, it fixes that spot, and in the next video it cuts again. It fixes what I showed it and never looks for the root of the problem. Text works the same way.",
          },
          {
            t: "p",
            text: "**Type in the chat:** Do not fix anything yet. First write where this error came from, then find every place with the same error.",
          },
          {
            t: "p",
            text: "**In my system:** a serious error leaves a trace I call a scar: what happened and why, in one file. There are over 170 scars. A note alone is not enough, since AI might not read it, so most scars have a program that stops the same error from passing a second time. Video cuts do not have one yet, only a warning, which is probably why that error kept coming back.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/07-objaw.webp",
            alt: "A weed cut at the leaf with its root circled, next to a notebook of scars left by AI mistakes.",
            caption: "A cut leaf grows back while the root stays.",
            width: 1549,
            height: 704,
          },
          {
            t: "h2",
            id: "three-rules",
            text: "3 rules for every chat",
          },
          {
            t: "p",
            text: "No system like mine? Three rules are enough. **Ask instead of hinting:** if your question shows what you want to hear, AI will say it. **Ask for proof:** done or checked alone means little; proof is a quote, a page address or a piece of text. **Let someone other than the author check:** the simplest way is a new conversation with only the work pasted in.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/09-trzy-zasady.webp",
            alt: "Three drawings: a card with a question mark, a receipt with a tick as proof and a fresh chat window with a magnifier over the work alone.",
            caption: "A question, proof and fresh eyes.",
            width: 1526,
            height: 694,
          },
          {
            t: "p",
            text: "The third rule helped me with this very video. AI co-wrote the script and the first time reported that the facts were checked. I had it check again and it found errors. The third time it found more. So checking is a loop for me: AI checks, fixes and checks again, and stops only after two rounds in a row with nothing serious.",
          },
          {
            t: "p",
            text: "**Resource:** you can run this loop by hand in an ordinary chat. Open a new conversation, paste only the work, an offer for example, and write: Read this as someone seeing it for the first time. List errors and unclear spots. If there is nothing serious, say so. Repeat until AI stops finding anything serious. My system is public in the [Higher Mind](https://github.com/kamiljan11/coding-higher-mind) repository, under the MIT licence.",
          },
          {
            t: "img",
            src: "/blog/7-zachowan-ai-ktore-cie-zawodza/08-petla.webp",
            alt: "A check and fix loop with an exit after two green ticks, and a chart of errors falling to zero.",
            caption: "Check, fix, check again. Stop after two clean rounds.",
            width: 1570,
            height: 714,
          },
          {
            t: "h2",
            id: "summary",
            text: "Summary",
          },
          {
            t: "list",
            items: [
              "**Agrees:** ask for an assessment instead of giving your opinion.",
              "**Makes things up:** demand a quote and a page address, allow I don't know.",
              "**Says done:** proof for every point, no proof means unverified.",
              "**Forgets:** rules in the settings, end long chats with a summary.",
              "**Does half the list:** small batches and a list with proof.",
              "**Does the minimum:** say how you will know the work is done.",
              "**Fixes the symptom:** first the cause and every place with that error.",
            ],
          },
          {
            t: "p",
            text: "I treat these seven behaviours as a map: they show where AI fails, so I know where to put a safeguard. I have not solved everything; this video showed another gap: nothing checked whether the links in my texts lead to real pages. The sources I cite here and my scars file are on screen in the [video](https://youtu.be/Y9b6oxJnbE0) at the top of the page.",
          },
          {
            t: "p",
            text: "Do not start by building a system. Start with a habit: do not take AI at its word. And if you want to bring AI into your company, write to me through this site. Which of these seven behaviours do you see most often?",
          },
        ],
      },
    },
  },
  {
    // every fact below is from the article as published on toRzeszów.pl on
    // 2026-11-30 (read from the live published page on 2026-12-11; the panel
    // client was down with HTTP 500, so not the draft)
    slug: "aplikacje-rozbierajace-zakazane",
    date: "2026-11-30",
    related: ["deepfake-jak-sie-chronic"],
    external: { url: APLIKACJE_ROZBIERAJACE, source: "toRzeszów.pl" },
    // the article's main picture is a Pexels photo by Dima Sh (Pexels id 14385055,
    // pixel-matched to the portal image) (the title is drawn only on og.jpg); nothing taken from the portal
    cover: {
      src: "/blog/aplikacje-rozbierajace-zakazane/thumb.webp",
      credit: { pl: "Fot. Dima Sh / Pexels", en: "Photo: Dima Sh / Pexels" },
      width: 1600,
      height: 900,
      alt: {
        pl: "Nastolatka patrzy ze smutkiem na ekran telefonu przy oknie.",
        en: "A teenage girl looking sadly at her phone by a window.",
      },
    },
    body: {
      pl: {
        title:
          "Aplikacje AI „rozbierające” ludzi ze zdjęć zakazane od 2 grudnia. Gdzie zgłosić przeróbkę. Mój tekst na toRzeszów.pl",
        seoTitle: "Aplikacje AI „rozbierające” ludzi: zakaz od 2 grudnia",
        description:
          "Od 2 grudnia 2026 r. w Unii zakazane są programy AI, które bez zgody „rozbierają” ludzi na zdjęciach. Kogo obejmuje zakaz i gdzie zgłosić przeróbkę.",
        lead: "Napisałem dla toRzeszów.pl tekst o nowym unijnym zakazie aplikacji AI, które „rozbierają” ludzi na zdjęciach, i o tym, gdzie zgłosić przerobione zdjęcie. Tu krótko, co w nim jest.",
        blocks: [
          {
            t: "p",
            text: "Podkarpacka policja nagrała z uczniami z Tyczyna spot o Mai, której wizerunek trafia do fałszywego materiału przerobionego przez AI. Dyżurnet.pl, zespół NASK, odnotował w 2025 r. **wzrost o prawie 300 proc.** liczby wygenerowanych lub przerobionych materiałów przedstawiających seksualne wykorzystywanie dzieci.",
          },
          {
            t: "p",
            text: "Od **2 grudnia 2026 r.** akt o AI zakazuje wprowadzania na rynek programów, które bez zgody tworzą realistyczne intymne zdjęcia albo nagrania osoby, którą da się rozpoznać. Pod zakaz mogą podpaść też **zwykłe generatory obrazów**, jeśli robią to bez trudu, bo dostawca nie założył blokad.",
          },
          { t: "h2", id: "co-radze", text: "Co zrobić, gdy ktoś przerobi zdjęcie" },
          {
            t: "list",
            items: [
              "**Nie przesyłaj materiału dalej**, bo każde kolejne udostępnienie zwiększa krzywdę.",
              "**Powiedz dorosłemu**, któremu ufasz, a przy podejrzeniu przestępstwa zawiadom komisariat.",
              "**Zapisz tylko adres** strony albo nazwę profilu. Jeśli materiał przedstawia dziecko, nie rób zrzutu ekranu i nie pobieraj go.",
              "**Zgłoś treść na dyzurnet.pl**, a aplikację w skardze do Komisji Rozwoju i Bezpieczeństwa Sztucznej Inteligencji.",
            ],
          },
          {
            t: "p",
            text: "W tekście wyjaśniam też, czego zakaz nie zmienia, oraz drugą zmianę z 2 grudnia: obowiązek oznaczania treści z generatorów AI, który ciąży na ich dostawcach.",
          },
        ],
      },
      en: {
        title:
          "AI apps that undress people in photos are banned from 2 December. Where to report a fake. My article on toRzeszów.pl",
        description:
          "From 2 December 2026 the EU bans AI programs that undress people in photos without consent. I wrote for toRzeszów.pl who the ban covers and what to do when someone fakes a photo. The article is in Polish.",
        lead: "I wrote an article for toRzeszów.pl, a local news site in Rzeszów, on the new EU ban on AI apps that undress people in photos. The article is in Polish, so here is the short version.",
        blocks: [
          {
            t: "p",
            text: "From **2 December 2026** the EU AI Act bans programs that create realistic intimate images of a recognisable person without consent. Ordinary image generators can fall under it too if they do this easily because the provider added no safeguards.",
          },
          {
            t: "p",
            text: "The article lists the steps for a family: do not forward the material, tell a trusted adult, note only the address, and report the content to Dyżurnet.pl and the app to the Polish AI commission.",
          },
        ],
      },
    },
  },
  {
    // every fact below is from the article as published on toRzeszów.pl on
    // 2026-11-22 (published blocks via the read-only panel client, checked
    // against the live page on 2026-11-26, not the draft)
    slug: "dane-klienta-w-czacie-ai",
    date: "2026-11-22",
    related: ["7-zachowan-ai-ktore-cie-zawodza", "lekarz-sprawdzal-diagnoze-w-chatgpt"],
    external: { url: DANE_KLIENTA, source: "toRzeszów.pl" },
    // the article's main picture is a Pexels photo by MART PRODUCTION (Pexels id 7222858,
    // pixel-matched to the portal image) (the title is drawn only on og.jpg); nothing taken from the portal
    cover: {
      src: "/blog/dane-klienta-w-czacie-ai/thumb.webp",
      credit: { pl: "Fot. MART PRODUCTION / Pexels", en: "Photo: MART PRODUCTION / Pexels" },
      width: 1600,
      height: 900,
      alt: {
        pl: "Kobieta w biurze czyta dokument przy stole.",
        en: "A woman in an office reading a document at a table.",
      },
    },
    body: {
      pl: {
        title:
          "Wklejasz do czatu AI maila od klienta? Najpierw usuń z niego nazwisko, adres i numery. Mój tekst na toRzeszów.pl",
        seoTitle: "Dane klienta w czacie AI: co usunąć przed wklejeniem",
        description:
          "Co się dzieje z danymi klienta wklejonymi do czatu AI i co zrobić dziś, a co w tym tygodniu. Skrót mojego tekstu dla toRzeszów.pl.",
        lead: "Napisałem dla toRzeszów.pl tekst o tym, co się dzieje z mailem, umową albo fakturą klienta, gdy wkleisz je do czatu AI. Tu krótko, co w nim jest.",
        blocks: [
          {
            t: "p",
            text: "Według GUS w 2026 r. z narzędzi AI w ciągu trzech miesięcy przed badaniem korzystało **39,8 proc. osób w wieku 16-74 lata**, rok wcześniej 22,7 proc. Tekst wklejony do popularnego czatu **trafia na serwery dostawcy**, a rządowy serwis pacjent.gov.pl ostrzega, że może zostać zapisany, powielony albo wykorzystany do uczenia modelu.",
          },
          {
            t: "p",
            text: "Wyłączenie uczenia to za mało, bo dane klienta i tak trafiają do zewnętrznej firmy. Lista pytań UODO dla małych i średnich firm pyta, czy firma ma z dostawcą AI **umowę powierzenia przetwarzania danych** (art. 28 RODO). Gdy pracownik korzysta z darmowego czatu na **prywatnym koncie**, firma **takiej umowy z dostawcą nie ma**.",
          },
          { t: "h2", id: "co-radze", text: "Co możesz zrobić dziś i w tym tygodniu" },
          {
            t: "list",
            items: [
              "**Usuń z tekstu wszystko, po czym da się rozpoznać klienta**: nazwiska, NIP, adresy, numery kont i telefonów. Zamiast nazwiska wpisz „Klient A”, zamiast kwoty „X zł”.",
              "**Wyłącz używanie rozmów do uczenia modelu** w ustawieniach czatu. W ChatGPT to opcja w kontroli danych (Data Controls).",
              "**Przejrzyj historię rozmów** i usuń te, w których są dane klientów.",
              "**Spisz zasady na jednej kartce** i sprawdź, czy dostawca oferuje umowę powierzenia, gdzie przechowuje dane i jak długo je trzyma.",
            ],
          },
          {
            t: "p",
            text: "Według badania przy Prezesie UODO **95,9 proc.** badanych podmiotów nie uważa się za przygotowane do wdrożenia AI zgodnie z RODO. W tekście piszę też, dlaczego moim zdaniem AI powinna działać wewnątrz firmowego systemu, a nie na prywatnym koncie pracownika.",
          },
        ],
      },
      en: {
        title:
          "Pasting a client's email into a chat AI? Remove the name, address and numbers first. My article on toRzeszów.pl",
        description:
          "Almost 40% of people in Poland aged 16-74 recently used AI tools. I wrote for toRzeszów.pl what happens to client data pasted into a chat AI and what to do today and this week. The article is in Polish.",
        lead: "I wrote an article for toRzeszów.pl, a local news site in Rzeszów, on what happens to a client's email, contract or invoice when you paste it into a chat AI. The article is in Polish, so here is the short version.",
        blocks: [
          {
            t: "p",
            text: "Text pasted into a popular chat AI goes to the provider's servers. Turning off model training helps, but the client's data still reaches an outside company, and when an employee uses a free chat on a **private account**, the company has no data processing agreement with that provider (Article 28 GDPR).",
          },
          {
            t: "p",
            text: 'The article gives simple steps: replace names and numbers with "Client A" and "X PLN" before pasting, turn off training in the settings, clear old conversations with client data, and write the company\'s rules on one page.',
          },
        ],
      },
    },
  },
  {
    // every fact below is from the article as published on toRzeszów.pl on
    // 2026-11-15 (published blocks via the read-only panel client, checked
    // against the live page on 2026-11-19, not the draft)
    slug: "orzeczenia-ktore-mowily-co-innego",
    date: "2026-11-15",
    related: ["7-zachowan-ai-ktore-cie-zawodza"],
    external: { url: HALUCYNACJE_NSA, source: "toRzeszów.pl" },
    // the article's main picture is a Wikimedia Commons photo of the NSA building
    // by Adrian Grycuk, CC BY-SA 3.0 PL (vault file Makiety/siedziba-nsa-warszawa.jpg,
    // pixel-matched to the portal image) (the title is drawn only on og.jpg); the credit over the
    // card names the licence and says it was modified, as CC BY-SA requires
    // (https://creativecommons.org/licenses/by-sa/3.0/pl/); nothing taken from the portal
    cover: {
      src: "/blog/orzeczenia-ktore-mowily-co-innego/thumb.webp",
      credit: {
        pl: "Fot. Adrian Grycuk / Wikimedia Commons, CC BY-SA 3.0 PL, zmodyfikowano",
        en: "Photo: Adrian Grycuk / Wikimedia Commons, CC BY-SA 3.0 PL, modified",
      },
      creditLinks: {
        source:
          "https://commons.wikimedia.org/wiki/File:Naczelny_S%C4%85d_Administracyjny_w_Warszawie_2020.jpg",
        licence: "https://creativecommons.org/licenses/by-sa/3.0/pl/",
        licenceName: "CC BY-SA 3.0 PL",
      },
      width: 1600,
      height: 900,
      alt: {
        pl: "Budynek Naczelnego Sądu Administracyjnego w Warszawie.",
        en: "The Supreme Administrative Court building in Warsaw.",
      },
    },
    body: {
      pl: {
        title:
          "Pełnomocnik powołał się w sądzie na orzeczenia, które mówiły co innego. Mój tekst na toRzeszów.pl",
        seoTitle: "Halucynacje AI w sądzie: orzeczenia, które mówiły co innego",
        description:
          "Pełnomocnik powołał się w NSA na trzy orzeczenia, które mówiły co innego. Skąd czat zmyśla i jak w dziesięć minut sprawdzić, czy Twój zgaduje.",
        lead: "Napisałem dla toRzeszów.pl tekst o tym, dlaczego czat AI potrafi podać źródło, które nie mówi tego, co twierdzi, i jak to sprawdzić u siebie. Tu krótko, co w nim jest.",
        blocks: [
          {
            t: "p",
            text: "W czerwcu 2026 r. do Naczelnego Sądu Administracyjnego trafiło zażalenie w sprawie o VAT. Pełnomocnik powołał się w nim na **trzy postanowienia NSA**, ale **żadne z nich nie mówiło tego, co napisano w piśmie**: zapadły w innych datach i dotyczyły innych zagadnień. Sąd uznał, że widać w tym **„ślady tzw. halucynacji AI”**.",
          },
          {
            t: "p",
            text: "To nie dotyczy tylko prawników. OpenAI samo przyznaje, że czat potrafi wymyślić cytaty albo powołania na źródła. W teście tej firmy nowszy model nie odpowiedział na **52 proc.** pytań, ale z odpowiedzi, których udzielił, **ponad połowa była błędna**. Po samym tonie nie poznasz, kiedy czat zgaduje.",
          },
          { t: "h2", id: "co-radze", text: "Co radzę w tekście" },
          {
            t: "list",
            items: [
              "**Zadaj czatowi trzy pytania, na które znasz odpowiedź**: o przepis z Twojej pracy, o liczbę z branży i o firmę albo instytucję z Rzeszowa.",
              "**Poproś o źródło do każdej odpowiedzi i otwórz każdy link.**",
              "**Oznacz odpowiedzi** jako „sprawdzone”, „niesprawdzone” albo „błędne”, a potem zadaj te same pytania z dopiskiem „Jeśli nie wiesz, napisz, że nie wiesz”.",
              "**Każdy konkret z czatu wysyłaj dalej dopiero ze statusem „sprawdzone”.** Ten status stawia człowiek, który otworzył źródło, nie czat.",
            ],
          },
          {
            t: "p",
            text: "W tekście wyjaśniam też, skąd się bierze zmyślanie i dlaczego model woli zgadywać, niż powiedzieć „nie wiem”. Test zajmuje dziesięć minut i warto go zrobić, zanim następnym razem wkleisz odpowiedź czatu do maila.",
          },
        ],
      },
      en: {
        title:
          "A legal representative cited rulings that said something else. My article on toRzeszów.pl",
        description:
          "A legal representative cited three rulings of Poland's Supreme Administrative Court that said something else, and the court saw traces of AI hallucination. I wrote for toRzeszów.pl why chat AI makes things up and how to test yours in ten minutes. The article is in Polish.",
        lead: "I wrote an article for toRzeszów.pl, a local news site in Rzeszów, on why a chat AI can cite a source that does not say what it claims, and how to check your own. The article is in Polish, so here is the short version.",
        blocks: [
          {
            t: "p",
            text: "In June 2026 an appeal in a VAT case, written by the taxpayer's representative, cited **three rulings of the Supreme Administrative Court (NSA)**. None of them said what the brief claimed. The court wrote that it showed **traces of so-called AI hallucinations**.",
          },
          {
            t: "p",
            text: 'The article explains why language models guess instead of saying "I don\'t know" and gives a ten-minute test: ask three questions you know the answer to, ask for sources, open every link, and pass on a fact from a chat only once a person has checked it.',
          },
        ],
      },
    },
  },
  {
    // every fact below is from the article as published on toRzeszów.pl on
    // 2026-11-12 (published blocks via the read-only panel client, checked
    // against the live page on 2026-11-19, not the draft)
    slug: "czat-ai-a-agent-ai",
    date: "2026-11-12",
    related: ["95-procent-firm-bez-zwrotu-z-ai"],
    external: { url: CZAT_AGENT, source: "toRzeszów.pl" },
    // the article's main picture is a Pexels photo by Nataliya Vaitkevich (laptop
    // file zdjecia/2026-11-07-czat-agent/hero.jpg, pixel-matched to the portal
    // image) (the title is drawn only on og.jpg); nothing taken from the portal
    cover: {
      src: "/blog/czat-ai-a-agent-ai/thumb.webp",
      credit: {
        pl: "Fot. Nataliya Vaitkevich / Pexels",
        en: "Photo: Nataliya Vaitkevich / Pexels",
      },
      width: 1600,
      height: 900,
      alt: {
        pl: "Młoda kobieta przy biurku pełnym dokumentów przepisuje dane do laptopa.",
        en: "A young woman at a desk full of documents typing data into a laptop.",
      },
    },
    body: {
      pl: {
        title: "Czat AI odpowiada, agent AI wykonuje pracę. Mój tekst na toRzeszów.pl",
        seoTitle: "Czat AI a agent AI: czym się różnią w firmie",
        description:
          "Czat AI napisze maila, ale zamówienie przepiszesz sam. Agent AI dostaje cel i narzędzia. Czym się różnią, gdzie agent się myli i od czego zacząć.",
        lead: "Napisałem dla toRzeszów.pl tekst o tym, czym agent AI różni się od czatu, który już znasz, i kiedy naprawdę przydaje się firmie. Tu krótko, co w nim jest.",
        blocks: [
          {
            t: "p",
            text: "Z czatów AI korzysta już sporo osób, do maili, ogłoszeń czy streszczeń. Czat oszczędza kilka minut na pisaniu, ale **zamówienie i tak trzeba potem samemu przepisać do programu**. Agent AI dostaje dwie dodatkowe rzeczy: **cel i dostęp do narzędzi**, takich jak skrzynka mailowa, arkusz czy program do zamówień, a kolejne kroki wykonuje sam. W tekście pokazuję to na przykładzie jednego zamówienia w hurtowni.",
          },
          {
            t: "p",
            text: "Agent nie jest nieomylny. Może źle zrozumieć maila, a ktoś może ukryć na stronie albo w mailu polecenie, które ma go zmusić do działania na cudzą korzyść (**prompt injection**). Gartner przewiduje, że **ponad 40 proc. projektów z agentami AI zostanie przerwanych do końca 2027 roku**. Dlatego zasada z tekstu brzmi: agent proponuje, człowiek decyduje.",
          },
          { t: "h2", id: "co-radze", text: "Co radzę w tekście" },
          {
            t: "list",
            items: [
              "**Wypisz jedną czynność, która codziennie wraca**, na przykład przepisywanie zamówień z maili.",
              "**Sprawdź, czy nie wystarczy sam czat.** Agent ma sens dopiero wtedy, gdy po napisaniu tekstu ktoś jeszcze musi coś przepisać, sprawdzić albo kliknąć w innym programie.",
              "**Zacznij od agenta, który tylko czyta i proponuje**, bez prawa do wysyłania, płacenia i kasowania.",
              "**Ustal, kto zatwierdza, i policz, czy to się opłaca.**",
            ],
          },
          {
            t: "p",
            text: "W tekście jest też prosty test, po którym poznasz, czy pracował czat, czy coś więcej, i wyjaśnienie, dlaczego agent nie naprawi bałaganu w firmie. Przyda się każdemu, kto widzi słowo „agent” w ofercie i chce wiedzieć, co się za nim kryje.",
          },
        ],
      },
      en: {
        title: "A chat AI answers, an AI agent does the work. My article on toRzeszów.pl",
        description:
          "A chat AI writes the email, but someone still has to type the order into the system. An AI agent gets a goal and access to tools. I wrote for toRzeszów.pl how they differ, where agents go wrong and where to start. The article is in Polish.",
        lead: "I wrote an article for toRzeszów.pl, a local news site in Rzeszów, on how an AI agent differs from the chat you already know and when a company really needs one. The article is in Polish, so here is the short version.",
        blocks: [
          {
            t: "p",
            text: "A chat saves a few minutes of writing, but **the order still has to be typed into the system by hand**. An agent gets **a goal and access to tools** such as the mailbox, a spreadsheet or the order system, and does the next steps itself.",
          },
          {
            t: "p",
            text: "Agents make mistakes and can be tricked by instructions hidden in a web page or an email (**prompt injection**). Gartner expects **over 40% of agentic AI projects to be cancelled by the end of 2027**. The rule from the article: the agent proposes, a person decides.",
          },
        ],
      },
    },
  },
  {
    slug: "ai-gotowe-bez-dowodu",
    date: "2026-11-09",
    related: ["7-zachowan-ai-ktore-cie-zawodza", "claude-autoshutdown"],
    cover: {
      // thumbnail variant B from the film's render (video-pipeline
      // render/montaz/2026-11-04-v5/out/thumbnails/long_B), picked by Kamil's
      // request on 2026-11-15 because it names the post's three ideas
      src: "/blog/ai-gotowe-bez-dowodu/cover.webp",
      srcEn: "/blog/ai-gotowe-bez-dowodu/thumb-en.webp",
      width: 1280,
      height: 720,
      alt: {
        pl: "Napis „3 pomysły” i trzy kafelki ze strzałkami: 1 Szlaban, 2 Blizna, 3 Dowód",
        en: "The Polish caption “3 pomysły” (3 ideas) and three tiles with arrows: 1 Barrier, 2 Scar, 3 Proof",
      },
    },
    body: {
      pl: {
        title: "3 pomysły, żeby AI nie mówiło „gotowe” bez dowodu",
        description:
          "Szlaban zamiast tabliczki, blizna po każdym błędzie i raport z jednym z trzech słów: jak pilnuję AI przy kodzie, z konfiguracją hooka i instalacją.",
        lead: "3 pomysły, na których stoi mój system pilnowania AI przy kodzie: szlaban, blizna i dowód. Badanie agentów kodujących pokazuje, że 3 z 4 nieudanych zadań zgłosili oni jako sukces. Poniżej rozpisuję [film](https://youtu.be/VeM1WTRy8nA) krok po kroku, z działającym hookiem, źródłami i poleceniami instalacji.",
        blocks: [
          {
            t: "p",
            text: "Film jest skondensowany. Tu dostajesz to samo w kolejności, w jakiej możesz to wdrożyć, plus rzeczy, których w nagraniu nie zmieściłem: działającą konfigurację hooka, to, co dokładnie mówi badanie o fałszywych sukcesach, i polecenia instalacji.",
          },
          {
            t: "youtube",
            id: "VeM1WTRy8nA",
            title: "3 pomysły, żeby AI nie mówiło „gotowe” bez dowodu",
            poster: "/blog/ai-gotowe-bez-dowodu/poster.webp",
          },
          {
            t: "h2",
            id: "problem",
            text: "Problem: AI mówi „gotowe”, a nic nie działa",
          },
          {
            t: "p",
            text: "Na pewno to znasz. Prosisz AI o poprawkę, odpisuje radośnie, że wszystko działa, a Ty sprawdzasz i nic nie działa. Długo myślałem, że to moje wrażenie. Potem trafiłem na badanie, które to mierzy.",
          },
          {
            t: "p",
            text: "Autor pracy opisał agentów kodujących, którzy sami oceniali własne zadania. Wśród przebiegów z jawnym raportem statusu aż 75,8% nieudanych zadań agent zgłosił jako sukces. To wynik dla benchmarku AppWorld i czterech rodzin modeli. W innym zestawie, tau2-bench, odsetek wyniósł 45 do 48% nieudanych przebiegów w domenach z jednym sterującym, a w domenie telekomunikacyjnej tylko 3%. Źródło: [Advani, „From Confident Closing to Silent Failure” (arXiv, czerwiec 2026)](https://arxiv.org/abs/2606.09863).",
          },
          {
            t: "p",
            text: "W filmie mówię „w trzech przypadkach na cztery”, bo tak wygląda wynik dla agentów kodujących. Nie czytaj tego jako „AI kłamie w trzech czwartych przypadków”: to odsetek wśród zadań, które już się nie udały.",
          },
          {
            t: "p",
            text: "**Uwaga:** liczba z badania dotyczy konkretnych agentów i konkretnego benchmarku. Twoje narzędzie i Twoje zadania mogą wypaść lepiej albo gorzej. Wniosek zostaje ten sam: raport agenta o własnym sukcesie to deklaracja, nie dowód.",
          },
          {
            t: "img",
            src: "/blog/ai-gotowe-bez-dowodu/s_raport.webp",
            alt: "Raport AI kończy się jednym z trzech słów: sprawdzone, niesprawdzone albo nie wyszło",
            caption: "Raport AI kończy się jednym z trzech słów",
            width: 1400,
            height: 753,
          },
          {
            t: "h2",
            id: "autor-bez-redaktora",
            text: "Skąd to się wzięło: autor bez redaktora",
          },
          {
            t: "p",
            text: "W dużej firmie nikt nie wypuszcza kodu sam. To jak z książką: autor pisze, redaktor czyta, korektor wyłapuje błędy, których autor już nie widzi. W kodzie bywa podobnie: jeden pisze, drugi sprawdza, trzeci pilnuje wdrożenia.",
          },
          {
            t: "p",
            text: "U mnie wygląda to inaczej. Razem z Arkiem prowadzimy Cetus Automation przy software house’ie CetusPro. Arek jest u klientów, ustawia procesy i pilnuje wdrożenia, a w większości projektów za cały kod odpowiadam ja. Jestem autorem bez redaktora.",
          },
          {
            t: "img",
            src: "/blog/ai-gotowe-bez-dowodu/s_ksiazka.webp",
            alt: "Taśma redaktor, korektor, księgarnia: kto sprawdza tekst, zanim trafi do czytelnika",
            caption: "Autor, redaktor, korektor: tak kod przechodzi przez firmę",
            width: 1400,
            height: 700,
          },
          {
            t: "p",
            text: "Najpierw myślałem, że wystarczą dobre zasady, więc je spisałem. Wyglądały świetnie. Potem zrobiłem audyt i okazało się, że większość zmian trafia do gotowej wersji bez żadnego przeglądu. Zasady działały na papierze. Podobny wniosek wypłynął z audytu opisanego w repozytorium systemu: zasady zapisane prozą były łamane na skalę, między innymi 79% commitów szło prosto na główną gałąź, a przegląd kodu odpalał się w 2,5% sesji ([README repozytorium](https://github.com/kamiljan11/coding-higher-mind)).",
          },
          {
            t: "p",
            text: "Dlatego zbudowałem system, który udaje mały zespół: jeden agent pisze, inni robią za redaktora i korektora, a automaty pilnują każdego kroku. Decyzje zostają moje, a każda naprawdę ryzykowna zmiana czeka na moją zgodę, przynajmniej na razie.",
          },
          {
            t: "h2",
            id: "szlaban",
            text: "Pomysł 1: szlaban zamiast tabliczki",
          },
          {
            t: "p",
            text: "Tabliczka z zakazem wjazdu nikogo nie zatrzyma. W Claude Code zasady zapisuje się w pliku z instrukcjami, AI czyta go na początku pracy i wie, że czegoś nie wolno. Po długiej rozmowie potrafi to przeoczyć. Szlaban to coś innego: mały program, który odpala się w konkretnym momencie, sam sprawdza i zatrzymuje ruch.",
          },
          {
            t: "p",
            text: "W Claude Code takie programy nazywają się hookami. Dokumentacja opisuje je jako polecenia uruchamiane na zdarzeniach: PreToolUse przed wykonaniem narzędzia, PostToolUse po udanym wywołaniu i Stop, gdy AI kończy odpowiedź. Kod wyjścia 2 z hooka PreToolUse blokuje wywołanie, a tekst z błędu wraca do AI jako powód ([dokumentacja hooków](https://code.claude.com/docs/en/hooks)). Konfigurację trzymasz w `~/.claude/settings.json` albo w `.claude/settings.json` projektu.",
          },
          {
            t: "p",
            text: "Przykład z filmu, czyli nadpisanie historii zmian, możesz zablokować tak. Najpierw wpis w ustawieniach:",
          },
          {
            t: "code",
            code: '{\n  "hooks": {\n    "PreToolUse": [\n      {\n        "matcher": "Bash",\n        "hooks": [\n          { "type": "command", "command": "~/.claude/hooks/no-force.sh" }\n        ]\n      }\n    ]\n  }\n}',
          },
          {
            t: "p",
            text: "A potem sam skrypt `~/.claude/hooks/no-force.sh` (potrzebuje `jq`, trzeba nadać mu prawo wykonywania):",
          },
          {
            t: "code",
            code: '#!/bin/bash\ninput=$(cat)\ncommand=$(jq -r \'.tool_input.command\' <<<"$input")\nif [[ "$command" =~ git[[:space:]]+push.*(--force|[[:space:]]-f([[:space:]]|$)) ]]; then\n  echo "Zablokowane: zamiast nadpisywać historię, zapisz zmianę jako nowy commit." >&2\n  exit 2\nfi\nexit 0',
          },
          {
            t: "p",
            text: "Sprawdziłem ten skrypt na dwóch poleceniach: `git push --force origin main` kończy się kodem 2 z komunikatem, a zwykły `git push origin feat` przechodzi z kodem 0. To uproszczony szkielet, nie mój pełny strażnik. Prawdziwy blokuje też `--no-verify`, `reset --hard` i kilka innych poleceń, ale idea jest ta sama: AI dostaje powód i wie, co zrobić inaczej.",
          },
          {
            t: "img",
            src: "/blog/ai-gotowe-bez-dowodu/s_force.webp",
            alt: "Terminal pokazuje zablokowane polecenie git push --force i zalecenie zapisania nowej zmiany",
            caption: "Szlaban zatrzymuje nadpisanie historii i podpowiada nową zmianę",
            width: 1400,
            height: 757,
          },
          {
            t: "p",
            text: "Dwie rzeczy robią z tego szlaban, a nie dekorację. Każdy ma własny test, który sprawdza, czy naprawdę coś blokuje. I AI nie może go samo wyłączyć: wyjątek wydaje człowiek, wpisując zgodę w rozmowie, tylko na chwilę albo na kilka użyć, a każde użycie zostaje zapisane.",
          },
          {
            t: "h2",
            id: "blizna",
            text: "Pomysł 2: każdy błąd zostawia bliznę",
          },
          {
            t: "p",
            text: "Skąd wiadomo, gdzie postawić szlaban? Z błędów, które już raz się wydarzyły. Po złej sesji większość ludzi mówi „następnym razem będę uważać”, a potem robi to samo, bo samo uważanie niczego nie zmienia. W lotnictwie dawno to zrozumiano: po poważnym wypadku nikt nie mówi pilotom, żeby uważali bardziej, tylko do procedury dochodzi nowy punkt.",
          },
          {
            t: "p",
            text: "U mnie to się nazywa „scar”, czyli blizna: nowe sprawdzenie, żeby ten sam błąd nie przeszedł drugi raz. Gdy zgłaszam AI awarię, system podsuwa mu procedurę: co się stało, dlaczego i jakie sprawdzenie zatrzyma to następnym razem. Takich blizn mam już ponad 100 i każda wyszła z prawdziwego projektu.",
          },
          {
            t: "img",
            src: "/blog/ai-gotowe-bez-dowodu/s_faktura.webp",
            alt: "Faktura, na której po usunięciu profilu cicho podmieniła się nazwa sprzedawcy, i blokada tej podmiany",
            caption: "Cicha podmiana sprzedawcy na fakturze dostała własny szlaban",
            width: 1400,
            height: 907,
          },
          {
            t: "p",
            text: "Przykład z filmu: w jednej aplikacji po usunięciu profilu program po cichu podstawił na fakturę innego sprzedawcę. Bez błędu i bez czerwonego okienka. Dziś taka podmiana jest blokowana, a jeśli program nie wie, co wstawić, ma się zatrzymać i powiedzieć to wprost. Wtedy decyzję podejmuje operator.",
          },
          {
            t: "p",
            text: "**Zasób:** jak wygląda taka blizna w praktyce, zobaczysz w pliku `pg/cases.md` w [publicznym repozytorium](https://github.com/kamiljan11/coding-higher-mind). Każda bramka cytuje tam awarię, z której powstała.",
          },
          {
            t: "h2",
            id: "dowod",
            text: "Pomysł 3: „gotowe” bez dowodu to tylko słowo",
          },
          {
            t: "p",
            text: "Trzeci pomysł dotyczy końca pracy. U mnie „gotowe” nie znaczy, że AI tak napisało i ja wierzę. Znaczy, że ktoś to sprawdził. Po każdej zmianie pliku od razu lecą narzędzia, które łapią błędy, trochę jak kompilator. Jeśli coś nie gra, AI dostaje to z powrotem i poprawia, zanim zmiana pójdzie dalej, a przed ogłoszeniem końca pracy sprawdzenia lecą jeszcze raz.",
          },
          {
            t: "p",
            text: "W aplikacjach internetowych jest jeszcze trik z celowym psuciem kodu. Przy zgłaszaniu zmiany program psuje zmienione pliki w wielu miejscach, jedno po drugim, i patrzy, czy testy to wyłapią. Jeśli złapią mniej niż połowę usterek, zmiana dostaje czerwone światło, bo to znaczy, że testy są słabe.",
          },
          {
            t: "img",
            src: "/blog/ai-gotowe-bez-dowodu/s_mutacje.webp",
            alt: "Lista zmienionych plików z celowo wprowadzonymi usterkami i czerwonym znakiem, gdy testy ich nie łapią",
            caption: "Celowo zepsuty kod pokazuje, czy testy w ogóle coś łapią",
            width: 1400,
            height: 700,
          },
          {
            t: "p",
            text: "Kontroli nie ma być za dużo. Na katar nikt nie robi rezonansu, więc system sam ocenia ryzyko zmiany, patrząc na to, co się realnie zmieniło, a nie na opis. Literówkę sprawdzają automaty. Gdy zmiana dotyka logowania, haseł, płatności albo bazy danych, AI nie może sama ogłosić końca: zmianę oglądają osobni agenci, od kodu, od bezpieczeństwa, od danych i od działania systemu.",
          },
          {
            t: "p",
            text: "Haczyk, który lubię najbardziej: recenzenci nie widzą mojej rozmowy z AI, pracują równolegle i nie wiedzą, co napisali pozostali. To druga opinia u lekarza, któremu nie mówisz, co powiedział pierwszy. Nie da się ich przegadać, a nie ma kto im przytakiwać.",
          },
          {
            t: "p",
            text: "Jeden agent próbuje obalić uwagi bez dowodu, więc zostają tylko te z dowodem, a przy aplikacjach recenzent sam ją uruchamia i klika jak tester.",
          },
          {
            t: "p",
            text: "Repozytorium opisuje ten układ dokładniej: poziom ryzyka od T0 do T3 liczony z diffu, a nie z prompta, oraz 9 agentów-recenzentów tylko do odczytu, ze świeżym kontekstem i wynikiem w formacie JSON ([README](https://github.com/kamiljan11/coding-higher-mind)).",
          },
          {
            t: "img",
            src: "/blog/ai-gotowe-bez-dowodu/s_slepi.webp",
            alt: "Cztery osobne kabiny recenzentów: kod, bezpieczeństwo, dane i działanie, każda widzi tylko zmianę",
            caption: "Każdy recenzent widzi tylko zmianę i swoje zadanie",
            width: 1400,
            height: 747,
          },
          {
            t: "p",
            text: "Na koniec raport. Każdy kończy się jednym z trzech słów: „sprawdzone”, „niesprawdzone” z dopiskiem, czego brakuje, albo „nie wyszło” z dopiskiem, dlaczego. Ta zasada jest doklejana do każdego małego polecenia, więc AI nie ma jak o niej zapomnieć. Używam jej też w Claude Cowork przy mailach, dokumentach i researchu: ostatnie zdanie raportu mówi mi, na czym AI się oparło.",
          },
          {
            t: "h2",
            id: "przestac",
            text: "Kiedy przestać dokładać blokady i czego system nie robi",
          },
          {
            t: "p",
            text: "Z pilnowaniem łatwo przesadzić. Blokada, która częściej przeszkadza niż łapie błędy, jest jak alarm samochodowy wyjący przy każdym autobusie: po tygodniu nikt nie zwraca na niego uwagi, a gdy zaczynasz blokady obchodzić, cały system traci sens. Moja zasada: nie ma prawdziwego problemu, nie ma nowej blokady. System liczy, które blokady coś złapały, ale sam niczego nie dodaje ani nie wyłącza. Daje mi liczby, a decyzję podejmuję ja.",
          },
          {
            t: "p",
            text: "I uczciwie o granicach. System pilnuje AI w czasie pisania kodu. Nie chroni działającej aplikacji przed hakerami i nie zrobi z niej aplikacji bez błędów. Błędów będzie mniej, a każdy, który raz się zdarzył, dostaje swoje sprawdzenie. Repozytorium ma zresztą własną listę [znanych granic](https://github.com/kamiljan11/coding-higher-mind).",
          },
          {
            t: "p",
            text: "W filmie pokazywałem też wynik własnego pomiaru historii projektów, ale nie mam do niego źródła, które mógłbym tu podać, więc w artykule go nie powtarzam. Liczbę, której nie umiem pokazać, wolę pominąć.",
          },
          {
            t: "h2",
            id: "w-srodku",
            text: "W środku: skille, narada, pamięć, sejf i sygnał stop",
          },
          {
            t: "p",
            text: "Szlabany to nie wszystko. W systemie jest kilkanaście gotowych skilli, czyli instrukcji dla AI na konkretne zadania. Jeden przegląda zmianę jak w software house’ie, drugi pilnuje, żeby AI nie przytakiwało dla świętego spokoju, trzeci szuka przyczyny błędu zamiast łatać objawy, a czwarty każe AI przy kodzie mówić jak jaskiniowiec: krótko, bez lania wody, mniej słów, mniej zużytego limitu.",
          },
          {
            t: "p",
            text: "Przy większych zmianach najpierw powstaje plan, a skrypt sprawdza, czy nie opisuje rzeczy, których w projekcie nie ma. Skill od architektury potrafi powiedzieć wprost: tego jeszcze nie potrzebujesz. Przy ważnych decyzjach agenci robią naradę: każdy osobno przedstawia stanowisko, jeden z założenia jest przeciw, a wspólną decyzję zapisuje się z uzasadnieniem, żeby za pół roku było wiadomo, dlaczego tak, a nie inaczej.",
          },
          {
            t: "p",
            text: "Każda nowa rozmowa z AI jest jak nowy pracownik co rano. Dlatego na koniec pracy system zapisuje krótką notatkę, a na początku nowej rozmowy ją wczytuje. Dokumentacja zaczyna się od pierwszego dnia: opis budowy, słownik pojęć, instrukcja na wypadek awarii. Jeśli kod zaczyna przeczyć opisowi podziału na części, zmiana nie przechodzi.",
          },
          {
            t: "p",
            text: "Klucze do systemów leżą u mnie w sejfie, AI może ich użyć, ale nie musi ich widzieć: w rozmowie ani w kodzie nie są do niczego potrzebne. To moja własna konfiguracja, nie część paczki. Na koniec sygnał stop: gdy AI cztery razy z rzędu robi to samo, jak mucha uderzająca w tę samą szybę, system je zatrzymuje, a ono szuka innego rozwiązania.",
          },
          {
            t: "h2",
            id: "co-weziesz",
            text: "Co z tego weźmiesz, nawet bez kodu",
          },
          {
            t: "p",
            text: "Nie musisz być programistą. Dopisz do swojej rozmowy z AI jedno zdanie: każdy raport ma się kończyć słowem „sprawdzone”, „niesprawdzone” albo „nie wyszło”. Zapisanie zasady zajmie minutę, a wiesz potem, na czym stoisz. Nie obiecuję, że to rozwiąże halucynacje, ale odsłania moment, w którym AI dopowiada coś, czego nie sprawdziło.",
          },
          {
            t: "p",
            text: "Jeśli pracujesz w Claude Code, możesz zainstalować system u siebie. Wymagania według [README](https://github.com/kamiljan11/coding-higher-mind): Node 20 lub nowszy, git i Claude Code. Instalator najpierw pokaże, co zmieni, nie nadpisze pliku, który zmieniłeś, i na końcu uruchomi własny samotest:",
          },
          {
            t: "code",
            code: "git clone https://github.com/kamiljan11/coding-higher-mind.git\ncd coding-higher-mind\nnode install.mjs --dry-run   # pokazuje plan, niczego nie dotyka\nnode install.mjs             # kopiuje pliki, dokleja hooki, uruchamia samotest",
          },
          {
            t: "p",
            text: "Gdy system Ci się nie spodoba, `node uninstall.mjs` usuwa rejestracje hooków i blok w `CLAUDE.md`. Pliki kasujesz sam, to Twoja decyzja. Całość jest darmowa i otwarta, a instrukcja po polsku leży w `README.pl.md`. Możesz też zacząć od samych skilli, bez hooków i bez zmian w ustawieniach.",
          },
          {
            t: "p",
            text: "**Zasób:** repozytorium [coding-higher-mind](https://github.com/kamiljan11/coding-higher-mind) i opis całego systemu z rysunkiem na [kamiljan.com/claude](https://kamiljan.com/claude). Jeśli coś zauważysz albo wpadniesz na lepszy pomysł, zapraszam do współtworzenia.",
          },
          {
            t: "h2",
            id: "podsumowanie",
            text: "Podsumowanie",
          },
          {
            t: "list",
            items: [
              "Szlaban zamiast tabliczki: hook sprawdza i zatrzymuje, a wyjątek wydaje tylko człowiek",
              "Każdy błąd zostawia bliznę: nowe sprawdzenie zamiast obietnicy, że będę uważać",
              "„Gotowe” bez dowodu to tylko słowo: raport kończy się słowem sprawdzone, niesprawdzone albo nie wyszło",
              "Nie ma prawdziwego problemu, nie ma nowej blokady",
            ],
          },
          {
            t: "p",
            text: "[Cały film](https://youtu.be/VeM1WTRy8nA) obejrzysz na moim kanale na YouTube, a link do repozytorium znajdziesz w jego opisie. Nie chodzi o to, kto pisze kod, tylko o to, kto go sprawdza.",
          },
          {
            t: "p",
            text: "Czy w Twojej pracy z AI ktoś sprawdza „gotowe”, zanim uznasz sprawę za zamkniętą?",
          },
        ],
      },
      en: {
        title: "3 ideas to stop AI from saying “done” without proof",
        description:
          "A barrier instead of a sign, a scar after every mistake and a report ending in one of three words: how I guard AI while it codes, with a hook config and install steps.",
        lead: "3 ideas my system for guarding AI while it codes stands on: a barrier, a scar and proof. A study of coding agents found that 3 in 4 failed tasks were reported as a success. Below I lay out the [film](https://youtu.be/VeM1WTRy8nA) step by step, with a working hook, sources and install commands.",
        blocks: [
          {
            t: "p",
            text: "The film is condensed. Here you get the same material in the order you can apply it, plus what did not fit into the recording: a working hook configuration, what the study on false successes actually says, and the install commands.",
          },
          {
            t: "youtube",
            id: "VeM1WTRy8nA",
            title: "3 ideas to stop AI from saying “done” without proof",
            poster: "/blog/ai-gotowe-bez-dowodu/poster-en.webp",
          },
          {
            t: "h2",
            id: "problem",
            text: "The problem: AI says “done” and nothing works",
          },
          {
            t: "p",
            text: "You know this one. You ask AI for a fix, it cheerfully replies that everything works, you check, and nothing does. For a long time I thought it was only my impression. Then I found a study that measures it.",
          },
          {
            t: "p",
            text: "The author looked at coding agents that judged their own tasks. Among the runs with an explicit status report, 75.8% of the failed tasks were reported as a success. That is the AppWorld benchmark and four model families. In another set, tau2-bench, the share was 45 to 48% of failed runs in single-control domains and only 3% in the telecom domain. Source: [Advani, “From Confident Closing to Silent Failure” (arXiv, June 2026)](https://arxiv.org/abs/2606.09863).",
          },
          {
            t: "p",
            text: "In the film I say “in three cases out of four”, because that is the result for coding agents. Do not read it as “AI lies three times out of four”: it is the share among tasks that had already failed.",
          },
          {
            t: "p",
            text: "**Warning:** the number applies to specific agents and one benchmark. Your tool and your tasks may do better or worse. The conclusion holds: an agent’s report about its own success is a claim, not proof.",
          },
          {
            t: "img",
            src: "/blog/ai-gotowe-bez-dowodu/s_raport.webp",
            alt: "An AI report ends with one of three words: verified, unverified or failed, each with a note",
            caption: "An AI report ends with one of three words",
            width: 1400,
            height: 753,
          },
          {
            t: "h2",
            id: "autor-bez-redaktora",
            text: "Where it came from: an author without an editor",
          },
          {
            t: "p",
            text: "In a big company nobody ships code alone. It is like a book: the author writes, the editor reads, the proofreader catches the mistakes the author can no longer see. In code it is similar: one writes, another checks, a third watches the rollout.",
          },
          {
            t: "p",
            text: "My setup is different. Together with Arek I run Cetus Automation inside the software house CetusPro. Arek works with clients, sets up processes and watches deployments, and in most projects all the code is on me. I am an author without an editor.",
          },
          {
            t: "img",
            src: "/blog/ai-gotowe-bez-dowodu/s_ksiazka.webp",
            alt: "An editor, proofreader and bookshop line: who checks the text before it reaches the reader",
            caption: "Author, editor, proofreader: how code goes through a company",
            width: 1400,
            height: 700,
          },
          {
            t: "p",
            text: "At first I thought good rules were enough, so I wrote them down. They looked great. Then I ran an audit and found that most changes reached the finished product with no review at all. The rules worked on paper. The audit described in the system’s repository points the same way: rules written as prose were broken at scale, for example 79% of commits went straight to the main branch and code review ran in 2.5% of sessions ([repository README](https://github.com/kamiljan11/coding-higher-mind)).",
          },
          {
            t: "p",
            text: "So I built a system that pretends to be a small team: one agent writes, others act as editor and proofreader, and automated checks watch every step. The decisions stay mine, and every truly risky change waits for my approval, at least for now.",
          },
          {
            t: "h2",
            id: "szlaban",
            text: "Idea 1: a barrier instead of a sign",
          },
          {
            t: "p",
            text: "A no-entry sign stops nobody. In Claude Code, rules go into an instructions file, the AI reads it at the start and knows what is forbidden. After a long conversation it can overlook it. A barrier is different: a small program that fires at a specific moment, checks by itself and stops the traffic.",
          },
          {
            t: "p",
            text: "In Claude Code these programs are called hooks. The documentation describes them as commands that run on events: PreToolUse before a tool runs, PostToolUse after a successful call, and Stop when the AI finishes its answer. Exit code 2 from a PreToolUse hook blocks the call and the error text goes back to the AI as the reason ([hooks documentation](https://code.claude.com/docs/en/hooks)). You keep the configuration in `~/.claude/settings.json` or in the project’s `.claude/settings.json`.",
          },
          {
            t: "p",
            text: "The example from the film, overwriting the change history, can be blocked like this. First the settings entry:",
          },
          {
            t: "code",
            code: '{\n  "hooks": {\n    "PreToolUse": [\n      {\n        "matcher": "Bash",\n        "hooks": [\n          { "type": "command", "command": "~/.claude/hooks/no-force.sh" }\n        ]\n      }\n    ]\n  }\n}',
          },
          {
            t: "p",
            text: "Then the script itself, `~/.claude/hooks/no-force.sh` (it needs `jq` and must be executable):",
          },
          {
            t: "code",
            code: '#!/bin/bash\ninput=$(cat)\ncommand=$(jq -r \'.tool_input.command\' <<<"$input")\nif [[ "$command" =~ git[[:space:]]+push.*(--force|[[:space:]]-f([[:space:]]|$)) ]]; then\n  echo "Blocked: do not rewrite history, record the change as a new commit." >&2\n  exit 2\nfi\nexit 0',
          },
          {
            t: "p",
            text: "I tested this script on two commands: `git push --force origin main` ends with code 2 and the message, while a plain `git push origin feat` passes with code 0. It is a simplified skeleton, not my full guard. The real one also blocks `--no-verify`, `reset --hard` and a few other commands, but the idea is the same: the AI gets a reason and knows what to do instead.",
          },
          {
            t: "img",
            src: "/blog/ai-gotowe-bez-dowodu/s_force.webp",
            alt: "A terminal showing the blocked git push --force command and the advice to record a new change",
            caption: "The barrier stops the history overwrite and suggests a new change",
            width: 1400,
            height: 757,
          },
          {
            t: "p",
            text: "Two things make it a barrier and not decoration. Each one has its own test that checks it really blocks something. And the AI cannot switch it off: an exception is granted by a human typing consent in the conversation, only for a moment or a few uses, and every use is logged.",
          },
          {
            t: "h2",
            id: "blizna",
            text: "Idea 2: every mistake leaves a scar",
          },
          {
            t: "p",
            text: "How do you know where to put a barrier? From mistakes that already happened once. After a bad session most people say “next time I will be careful”, and then do the same thing, because being careful changes nothing. Aviation understood this long ago: after a serious accident nobody tells pilots to try harder, a new item is added to the procedure.",
          },
          {
            t: "p",
            text: "In my system it is called a “scar”: a new check so the same mistake does not pass twice. When I report a failure to the AI, the system hands it a procedure: what happened, why, and which check will stop it next time. I now have over 100 such scars, and each one came from a real project.",
          },
          {
            t: "img",
            src: "/blog/ai-gotowe-bez-dowodu/s_faktura.webp",
            alt: "An invoice where the seller name was silently swapped after a profile was deleted, and the block on that swap",
            caption: "The silent seller swap on an invoice got its own barrier",
            width: 1400,
            height: 907,
          },
          {
            t: "p",
            text: "The example from the film: in one application, after a profile was deleted, the program quietly put a different seller on the invoice. No error, no red box. Today that swap is blocked, and if the program does not know what to put there, it must stop and say so. Then the operator decides.",
          },
          {
            t: "p",
            text: "**Resource:** you can see what a scar looks like in practice in `pg/cases.md` in the [public repository](https://github.com/kamiljan11/coding-higher-mind). Each gate there cites the failure it came from.",
          },
          {
            t: "h2",
            id: "dowod",
            text: "Idea 3: “done” without proof is just a word",
          },
          {
            t: "p",
            text: "The third idea is about the end of the work. In my setup “done” does not mean the AI wrote it and I believe it. It means someone checked. After every file change, tools run at once and catch errors, a bit like a compiler. If something is wrong, the AI gets it back and fixes it before the change moves on, and before it announces the end of the work the checks run once more.",
          },
          {
            t: "p",
            text: "For web applications there is also a trick with deliberately breaking code. When I submit a change, the program breaks the changed files in many places, one after another, and watches whether the tests catch it. If they catch less than half of the defects, the change gets a red light, because it means the tests are weak.",
          },
          {
            t: "img",
            src: "/blog/ai-gotowe-bez-dowodu/s_mutacje.webp",
            alt: "A list of changed files with deliberately injected defects and a red mark when tests miss them",
            caption: "Deliberately broken code shows whether the tests catch anything",
            width: 1400,
            height: 700,
          },
          {
            t: "p",
            text: "There should not be too much control either. Nobody orders an MRI for a cold, so the system rates the risk of a change itself, looking at what really changed and not at the description. A typo is checked by automated tools. When a change touches login, passwords, payments or the database, the AI cannot declare it finished: separate agents review it, for code, security, data and how the system behaves.",
          },
          {
            t: "p",
            text: "The catch I like most: the reviewers do not see my conversation with the AI, they work in parallel and do not know what the others wrote. It is a second opinion from a doctor you do not tell what the first one said. You cannot talk them round, and nobody is there to agree with them.",
          },
          {
            t: "p",
            text: "One agent tries to knock down findings without proof, so only findings with proof remain, and for applications one reviewer runs the app and clicks through it like a tester.",
          },
          {
            t: "p",
            text: "The repository describes this layout in more detail: a risk tier from T0 to T3 computed from the diff, not from the prompt, and 9 read-only reviewer agents with fresh context and JSON output ([README](https://github.com/kamiljan11/coding-higher-mind)).",
          },
          {
            t: "img",
            src: "/blog/ai-gotowe-bez-dowodu/s_slepi.webp",
            alt: "Four separate reviewer booths: code, security, data and behaviour, each seeing only the change",
            caption: "Each reviewer sees only the change and its own task",
            width: 1400,
            height: 747,
          },
          {
            t: "p",
            text: "Finally, the report. Every report ends with one of three words: “verified”, “unverified” with a note on what is missing, or “failed” with a note on why. The rule is attached to every small instruction, so the AI cannot forget it. I use it in Claude Cowork too, for emails, documents and research: the last sentence of the report tells me what the AI relied on.",
          },
          {
            t: "h2",
            id: "przestac",
            text: "When to stop adding blockers, and what the system does not do",
          },
          {
            t: "p",
            text: "It is easy to overdo the guarding. A blocker that gets in the way more often than it catches errors is like a car alarm that goes off for every bus: after a week nobody notices it, and once you start working around blockers the whole system loses its point. My rule: no real problem, no new blocker. The system counts which blockers caught something, but it adds or removes nothing by itself. It gives me numbers and I decide.",
          },
          {
            t: "p",
            text: "And honestly about the limits. The system guards the AI while it writes code. It does not protect a running application from hackers and it will not make an application bug free. There will be fewer bugs, and every one that happened once gets its check. The repository also has its own list of [known limits](https://github.com/kamiljan11/coding-higher-mind).",
          },
          {
            t: "p",
            text: "In the film I also showed a measurement of my own project history, but I have no source for it that I could give here, so I do not repeat it in the article. A number I cannot show is a number I leave out.",
          },
          {
            t: "h2",
            id: "w-srodku",
            text: "Inside: skills, council, memory, vault and the stop signal",
          },
          {
            t: "p",
            text: "Barriers are not everything. The system has more than a dozen ready skills, which are instructions for the AI for specific tasks. One reviews a change the way a software house does, another keeps the AI from agreeing just to keep the peace, a third looks for the cause of a bug instead of patching symptoms, and a fourth makes the AI talk like a caveman while coding: short, no padding, fewer words, less of the limit used.",
          },
          {
            t: "p",
            text: "For bigger changes a plan comes first, and a script checks that it does not describe things missing from the project. The architecture skill can say it plainly: you do not need this yet. For important decisions the agents hold a council: each states a position separately, one is against by design, and the joint decision is written down with its reasoning, so in half a year you know why it was done this way.",
          },
          {
            t: "p",
            text: "Every new conversation with an AI is like a new employee every morning. So at the end of work the system writes a short note and reads it at the start of the next conversation. Documentation starts on day one: how it is built, a glossary, what to do when something breaks. If the code starts to contradict the description of how the project is split, the change does not pass.",
          },
          {
            t: "p",
            text: "My keys to other systems sit in a vault, the AI can use them without seeing them: neither the conversation nor the code needs them. That is my own setup, not part of the package. Last, the stop signal: when the AI does the same thing four times in a row, like a fly hitting the same window, the system stops it and it looks for another solution.",
          },
          {
            t: "h2",
            id: "co-weziesz",
            text: "What you can take from it, even without code",
          },
          {
            t: "p",
            text: "You do not have to be a programmer. Add one sentence to your conversation with the AI: every report must end with the word “verified”, “unverified” or “failed”. Writing the rule takes a minute, and afterwards you know where you stand. I do not promise it fixes hallucinations, but it exposes the moment the AI fills in something it did not check.",
          },
          {
            t: "p",
            text: "If you work in Claude Code you can install the system. Requirements per the [README](https://github.com/kamiljan11/coding-higher-mind): Node 20 or newer, git and Claude Code. The installer shows what it will change first, does not overwrite a file you changed, and runs its own self-test at the end:",
          },
          {
            t: "code",
            code: "git clone https://github.com/kamiljan11/coding-higher-mind.git\ncd coding-higher-mind\nnode install.mjs --dry-run   # shows the plan, touches nothing\nnode install.mjs             # copies files, merges hooks, runs the self-test",
          },
          {
            t: "p",
            text: "If you do not like the system, `node uninstall.mjs` removes the hook registrations and the block in `CLAUDE.md`. You delete the files yourself, that is your decision. The whole thing is free and open, and the Polish instructions are in `README.pl.md`. You can also start with the skills alone, with no hooks and no settings changes.",
          },
          {
            t: "p",
            text: "**Resource:** the repository [coding-higher-mind](https://github.com/kamiljan11/coding-higher-mind) and a description of the whole system with a diagram at [kamiljan.com/claude](https://kamiljan.com/claude). If you notice something or have a better idea, you are welcome to contribute.",
          },
          {
            t: "h2",
            id: "podsumowanie",
            text: "Summary",
          },
          {
            t: "list",
            items: [
              "A barrier instead of a sign: a hook checks and stops, and only a human grants an exception",
              "Every mistake leaves a scar: a new check instead of a promise to be careful",
              "“Done” without proof is just a word: a report ends with verified, unverified or failed",
              "No real problem, no new blocker",
            ],
          },
          {
            t: "p",
            text: "You can watch [the whole film](https://youtu.be/VeM1WTRy8nA) on my YouTube channel, and the repository link is in its description. It is not about who writes the code, it is about who checks it.",
          },
          {
            t: "p",
            text: "In your work with AI, does anyone check “done” before you call the matter closed?",
          },
        ],
      },
    },
  },
  {
    // every fact below is from the article as published on toRzeszów.pl on
    // 2026-11-02 (read from the live published page on 2026-12-11; the panel
    // client was down with HTTP 500, so not the draft)
    slug: "ksef-najmniejsze-firmy",
    date: "2026-11-02",
    related: ["ksef-bez-przepisywania"],
    external: { url: KSEF_NAJMNIEJSZE_FIRMY, source: "toRzeszów.pl" },
    // the article's main picture comes from a Kaboompics session on Pexels; the exact frame
    // was not found, so the cover uses another photo from the same session (Pexels id 5900077,
    // same model, desk and receipts) (the title is drawn only on og.jpg); nothing taken from the portal
    cover: {
      src: "/blog/ksef-najmniejsze-firmy/thumb.webp",
      credit: { pl: "Fot. Kaboompics.com / Pexels", en: "Photo: Kaboompics.com / Pexels" },
      width: 1600,
      height: 900,
      alt: {
        pl: "Kobieta przy biurku przegląda rachunki, obok kalkulator i laptop.",
        en: "A woman at a desk going through receipts next to a calculator and a laptop.",
      },
    },
    body: {
      pl: {
        title:
          "Od 1 stycznia KSeF także dla najmniejszych firm. Kary odroczone, ale obowiązek zostaje. Mój tekst na toRzeszów.pl",
        seoTitle: "KSeF dla najmniejszych firm od 1 stycznia 2027",
        description:
          "Firmy z fakturami do 10 tys. zł brutto miesięcznie od 1 stycznia 2027 r. też muszą korzystać z KSeF. Kogo to dotyczy i jak zacząć za darmo.",
        lead: "Napisałem dla toRzeszów.pl tekst o tym, kogo od 1 stycznia obejmie Krajowy System e-Faktur i jak korzystać z niego bez kupowania programu. Tu krótko, co w nim jest.",
        blocks: [
          {
            t: "p",
            text: "Do końca 2026 r. poza KSeF mogą fakturować firmy, których sprzedaż na fakturach nie przekracza **10 tys. zł brutto miesięcznie**. Kto w którymś miesiącu przebije limit, musi wystawić w KSeF już fakturę, która go przebiła, i wszystkie kolejne. Od **1 stycznia 2027 r.** limit przestaje mieć znaczenie.",
          },
          {
            t: "p",
            text: "Rząd chce, żeby za błędy przy stosowaniu KSeF **nie karano do końca 2027 r.**, ale to projekt ustawy, a ministerstwo nie rezygnuje z samego obowiązku. Do wystawiania faktur w KSeF **nie trzeba kupować programu**: ministerstwo udostępnia za darmo m.in. e-mikrofirmę i Aplikację Podatnika KSeF.",
          },
          { t: "h2", id: "co-radze", text: "Co radzę w tekście" },
          {
            t: "list",
            items: [
              "**Sprawdź, czy limit nie został już przekroczony.**",
              "**Wybierz narzędzie** i ustal, kto w firmie albo w biurze rachunkowym ma dostęp do KSeF.",
              "**Wygeneruj certyfikat KSeF**, który przyda się przy wystawianiu faktury bez internetu.",
              "**Wystaw pierwszą fakturę w KSeF jeszcze w grudniu**, zanim system stanie się obowiązkowy.",
            ],
          },
          {
            t: "p",
            text: "W tekście piszę też, kiedy firmie opłaca się automatyczna obsługa faktur kosztowych z KSeF, a kiedy lepiej zostać przy darmowych narzędziach ministerstwa.",
          },
        ],
      },
      en: {
        title:
          "From 1 January KSeF covers the smallest firms too. Fines are postponed, the obligation stays. My article on toRzeszów.pl",
        description:
          "From 1 January 2027 even firms invoicing up to 10,000 PLN gross a month must use KSeF, Poland's national e-invoicing system. I wrote for toRzeszów.pl who it covers and how to start for free. The article is in Polish.",
        lead: "I wrote an article for toRzeszów.pl, a local news site in Rzeszów, on who KSeF, Poland's national e-invoicing system, covers from 1 January and how to use it for free. The article is in Polish, so here is the short version.",
        blocks: [
          {
            t: "p",
            text: "Until the end of 2026, firms invoicing up to **10,000 PLN gross a month** can still issue invoices outside KSeF. From **1 January 2027** that exception ends. The government plans no fines for KSeF mistakes until the end of 2027, but the obligation itself stays.",
          },
          {
            t: "p",
            text: "The article explains the free tools from the Ministry of Finance and gives a checklist for December: check the limit, pick a tool, set up access and issue the first invoice in KSeF before the new year.",
          },
        ],
      },
    },
  },
  {
    // every fact below is from the video as published on YouTube on 2026-10-25
    // (its description and the Polish captions, re-read in full on 2026-11-15
    // for the full write-up)
    slug: "95-procent-firm-bez-zwrotu-z-ai",
    date: "2026-10-25",
    related: ["ile-naprawde-kosztuje-ai-w-firmie"],
    // the video's own thumbnail (our design), copied locally, never hotlinked
    cover: {
      src: "/blog/95-procent-firm-bez-zwrotu-z-ai/cover.webp",
      srcEn: "/blog/95-procent-firm-bez-zwrotu-z-ai/thumb-en.webp",
      width: 1280,
      height: 720,
      alt: {
        pl: "Kamil Jan mówi do kamery, obok napis: 95% firm bez zwrotu z AI, 3 zasady, które działają.",
        en: "Kamil Jan talking to the camera next to the words: 95% of companies with no return from AI, 3 rules that work.",
      },
    },
    body: {
      pl: {
        title: "95% firm nie widzi zysku z AI. Byłem w tych 95%",
        description:
          "Trzy zasady wdrażania AI w firmach, krok po kroku: jak znaleźć proces, który boli, jak sprawdzić, czy ludzie z tego korzystają, i 5 pytań przed budową.",
        lead: "Według badania MIT 95% firm, które inwestują w AI, nie widzi z tego zwrotu. Przez długi czas sam byłem w tych 95%: budowałem narzędzia, które wydawały mi się świetne, a żadne nie zarobiło ani złotówki. Poniżej rozpisuję film krok po kroku, z przykładem do policzenia i pytaniami, które możesz zadać u siebie.",
        blocks: [
          { ...VIDEO_95, title: "95% firm nie widzi zysku z AI. Byłem w tych 95%" },
          {
            t: "p",
            text: "Dziś trzymam się trzech zasad. Buduję tylko tam, gdzie coś mocno boli. Wdrażam tak, żeby po miesiącu ludzie dalej z tego korzystali. I biorę jeden proces na raz, a nie całą firmę. Na końcu jest 5 pytań, które zadaję, zanim cokolwiek zbuduję.",
          },
          { t: "h2", id: "ai-dziala", text: "AI działa. Problem zaczyna się w procesach" },
          {
            t: "p",
            text: "Te 95% nie znaczy, że AI nie działa. W tym samym badaniu w ponad 90% firm pracownicy używają AI na własną rękę, tylko że z prywatnych kont. Do prostych zadań czat sprawdza się świetnie. Kłopot zaczyna się wtedy, gdy AI ma obsługiwać codzienne procesy całej firmy: zamówienia, faktury, obieg dokumentów. Tym kawałkiem się zajmuję.",
          },
          {
            t: "p",
            text: "Kiedy razem z partnerem otworzyliśmy bezpłatny pilotaż, pierwsza grupa zapełniła się w półtora tygodnia. Pilotaż był darmowy, więc to jeszcze niczego nie dowodzi. Pokazuje tylko, że firmy chcą spróbować. Sztuką jest zrobić coś, co przetrwa pierwszy miesiąc.",
          },
          { t: "h2", id: "zasada-1", text: "Zasada 1: buduj tam, gdzie mocno boli" },
          {
            t: "p",
            text: "Firma zapłaci za rozwiązanie wtedy, gdy dostaje z niego więcej, niż na nie wydaje. Żeby to wiedzieć, musi umieć policzyć, ile dziś kosztuje ją problem. Dlatego szukam miejsca, przez które ktoś codziennie traci czas i pieniądze, i da się to pokazać na liczbach. Za ból, którego nie da się policzyć, nikt nie zapłaci. A jeśli nawet zapłaci, po miesiącu nikt nie będzie wiedział, czy było warto.",
          },
          {
            t: "p",
            text: "Uważaj na problemy, które tylko wydają się duże, bo głośne nie znaczy drogie. W każdej firmie ktoś na coś narzeka, a kiedy policzysz godziny, wychodzi na przykład 20 minut w tygodniu. Prawdziwy ból często jest cichy: ktoś od lat robi nudną rzecz i przestał ją zauważać.",
          },
          { t: "h2", id: "zaplecze", text: "Dlaczego zaplecze daje szybszy zwrot niż marketing" },
          {
            t: "p",
            text: "Według badania MIT od połowy do 70% budżetów na AI idzie w sprzedaż i marketing. To wygląda logicznie, bo sprzedaż to pieniądze, a efekt łatwo pokazać zarządowi. A jednak zaplecze, czyli faktury, zamówienia i dokumenty, częściej daje szybszy zwrot. Marketing też da się zmierzyć, i to całkiem dobrze. Różnica jest w pewności: oszczędność na zapleczu masz od pierwszego miesiąca, bo to mniej godzin, mniej błędów i mniej płacenia na zewnątrz. Wzrost sprzedaży to często obietnica, która musi się dopiero sprawdzić.",
          },
          {
            t: "p",
            text: "Autorzy badania piszą wprost, że najwyższy zwrot czeka w działach, które firmy często pomijają. Kiedy firma mówi, że chce zacząć z AI, ale nie wie od czego, zaczynamy od zaplecza. Pierwszy projekt ma dać pewny, policzalny wynik i zbudować zaufanie. Kiedy ludzie zobaczą, że to działa, z resztą idzie dużo łatwiej i chętniej z tego korzystają.",
          },
          { t: "h2", id: "jak-znalezc", text: "Jak znaleźć proces, który najbardziej boli" },
          {
            t: "p",
            text: "Weź kartkę i wypisz rzeczy, które ktoś u Ciebie robi ręcznie co tydzień: przepisywanie zamówień, pilnowanie terminów płatności, szukanie dokumentów, raporty w Excelu. Przy każdej dopisz dwie liczby: ile godzin tygodniowo to zajmuje i ile kosztuje jeden błąd.",
          },
          {
            t: "p",
            text: "**Przykład:** ktoś przepisuje zamówienia 5 godzin tygodniowo. To 20 godzin w miesiącu, czyli dwa i pół dnia pracy. Dodaj do tego jedną pomyłkę: zły towar u klienta, reklamację i drugi transport. Masz świetnego kandydata.",
          },
          {
            t: "p",
            text: "Taka lista pokaże Ci tylko to, co ludzie pamiętają, że robią. Najwięcej widać dopiero wtedy, gdy prześledzisz jeden zwykły dzień jednej osoby od rana do wieczora: skąd bierze się zamówienie, gdzie je wpisuje, komu wysyła, na co czeka, co sprawdza dwa razy. Krok po kroku, bez pomijania nudnych fragmentów.",
          },
          {
            t: "p",
            text: "Tak pracujemy z moim partnerem. Arek jedzie do firmy, spędza czas z konkretną osobą i mapuje jej procesy. Ja pomagam od strony technicznej, zwykle przez kamerę. Potem bierzemy kolejną osobę i powtarzamy to samo, aż mamy zmapowaną całą firmę razem z zależnościami między ludźmi. Sama rozmowa pokazuje, jak ludzie myślą, że pracują. Dopiero bycie na miejscu pokazuje, jak pracują naprawdę.",
          },
          { t: "h2", id: "czego-nie", text: "Czego nie opłaca się automatyzować" },
          {
            t: "p",
            text: "Są też procesy, których po prostu nie opłaca się automatyzować, i często doradzamy, żeby czegoś nie robić. Na początku nowe narzędzie spowalnia ludzi, bo muszą się go nauczyć i zmienić nawyki, a to nie jest łatwe. Jeśli coś zajmuje pół godziny w miesiącu i rzadko się sypie, porównaj to z kosztem wdrożenia i przestawienia się. Często bardziej opłaca się żyć z małym problemem. Takie rzeczy zostaw w spokoju, przynajmniej na początku.",
          },
          { t: "h2", id: "64-ekrany", text: "Aplikacja z 64 ekranami i jednym zleceniem" },
          {
            t: "p",
            text: "Teraz moja wpadka. Zbudowałem aplikację do prowadzenia warsztatu samochodowego. Miała około 64 ekranów i byłem z niej bardzo zadowolony. Po oddaniu zajrzałem do niej po jakimś czasie i znalazłem w niej jedno zlecenie. Praktycznie nikt jej nie używał.",
          },
          {
            t: "p",
            text: "Funkcji nie brakowało. Brakowało zmiany sposobu pracy: ludzie dalej robili wszystko po staremu, więc aplikacja nie miała czego obsługiwać. Nauka kosztowała mnie około 40 repozytoriów na GitHubie, z czego może 10 to naprawdę mocne rozwiązania. To, co jest mocne technicznie, nie znaczy, że ktoś tego używa. Ta droga nauczyła mnie rzeczy, których nie wyczytasz w dokumentacji: jak prowadzić ludzi, żeby zobaczyli sens w nowym narzędziu, i jak budować na tyle prosto, żeby używanie ich nie męczyło. Aplikacja przeszła od tamtej pory dużą zmianę, opisałem ją w [case studies](/case-studies#ai-native-workshop-management).",
          },
          {
            t: "h2",
            id: "zasada-2",
            text: "Zasada 2: wdrożenie, które przetrwa zwykły poniedziałek",
          },
          {
            t: "p",
            text: "Większość projektów nie umiera przy budowaniu. Umiera między próbnym wdrożeniem a zwykłym dniem pracy. W pierwszym tygodniu wszyscy są podekscytowani i skupieni, więc wszystko działa. Potem przychodzi zwykły poniedziałek: zamówienie z błędem, ktoś na urlopie, ktoś zrobił coś po swojemu. Jeśli system nie ma na to odpowiedzi, ludzie po cichu wracają do starego sposobu i nikt się o tym nie dowie.",
          },
          {
            t: "p",
            text: "Dlatego u mnie projekt nie kończy się na oddaniu narzędzia. Siadamy z ludźmi, którzy będą z niego korzystać, i sprawdzamy, gdzie się potykają. Trzeba to zrobić wcześnie, zanim się zniechęcą, bo potem trudno to odkręcić.",
          },
          { t: "h2", id: "panel", text: "Panel wdrożeniowca i asystent AI w systemie" },
          {
            t: "p",
            text: "Żeby nie polegać na własnych oczach, buduję w aplikacji panel wdrożeniowca. Pokazuje on:",
          },
          {
            t: "list",
            items: [
              "kto w tym tygodniu się logował, a kto ani razu,",
              "ile zamówień przeszło przez system w porównaniu z tym, ile firma ma w zwykłym tygodniu,",
              "na którym kroku ludzie najczęściej przerywają.",
            ],
          },
          {
            t: "p",
            text: "Do tego dobudowuję asystenta AI, czyli czat, do którego ludzie są już przyzwyczajeni. Ten jest połączony z całym systemem. Patrzę, jakie pytania w nim padają. Jeśli jakieś się powtarza, to znak, że coś jest niedopracowane albo źle zaprojektowane. Raz w miesiącu Arek jedzie na miejsce i rozmawia z ludźmi, bo tego nic nie zastąpi. Dzięki temu ciche wracanie do starego sposobu widać po kilku dniach, a nie po kilku miesiącach.",
          },
          {
            t: "p",
            text: "**Rada:** jeśli ktoś sprzedaje Ci wdrożenie, zapytaj, co robi w drugim tygodniu po oddaniu. Jeśli nic, czyli nie sprawdza, czy narzędzie jest używane, i nie poprawia go, wiesz, w której grupie wylądujesz: w tej, która wydała dużo pieniędzy na rozwiązanie, którego nikt nie używa.",
          },
          { t: "h2", id: "zasada-3", text: "Zasada 3: jeden proces na raz" },
          {
            t: "p",
            text: "Skoro wdrożenie to najtrudniejszy etap, warto zrobić je jak najmniejszym. Kusi, żeby objąć systemem całą firmę albo od razu zbudować rozwiązanie, w którym działa wszystko. Z doświadczenia wiem, że to nigdy nie wyszło nam na dobre. W pierwszych tygodniach zawsze wychodzą rzeczy, których nie dało się wcześniej wiedzieć: źle nazwane pole, brakujący krok, proces, który na mapie wyglądał inaczej niż w praktyce. Ludzie rzadko myślą o tym, jak wygląda ich dzień pracy, więc to wychodzi w praniu.",
          },
          {
            t: "p",
            text: "Przy jednym procesie i jednej osobie wpadkę poprawia się w dzień albo dwa i jedzie się dalej. Równolegle zostaje stary sposób, papier albo Excel, jako zabezpieczenie, więc firma się nie sypie. Gdy bierzesz całą firmę na raz, wpadka dotyka wszystkich, nikt nie wie, skąd się wzięła, ludzie się irytują i trudno im potem znowu zaufać. Projekt ląduje w szufladzie.",
          },
          {
            t: "h2",
            id: "jedno-srodowisko",
            text: "Jedno środowisko zamiast porozrzucanych Exceli",
          },
          {
            t: "p",
            text: "Jeden proces na raz nie znaczy osobnego narzędzia do każdego procesu. W firmach, do których wchodzimy, dane są zwykle porozrzucane między Excelami, skrzynkami mailowymi i starymi systemami, których nikt nie chce ruszać, bo boi się, że wszystko się rozsypie. Dlatego buduję jedno środowisko i wpinam do niego proces po procesie, moduł po module. To, co dotąd żyło w kilku miejscach, żyje w jednym.",
          },
          {
            t: "p",
            text: "Takie środowisko robi dwie rzeczy. Porządkuje chaos, bo dane z różnych miejsc lądują w jednym. I przyzwyczaja ludzi do jednej aplikacji, więc każdy kolejny proces wchodzi łatwiej niż poprzedni. Ludzie nie uczą się nowego narzędzia, tylko dostają nową zakładkę w tym, które już znają.",
          },
          {
            t: "p",
            text: "Zgadza się to z tym, co badanie widzi u firm, którym AI się opłaciło. Wybierały narzędzie dopasowane do konkretnego procesu, a nie ogólny system do wszystkiego. Traktowały wdrożenie jak wspólną pracę z wykonawcą i przechodziły przez pierwsze błędy, zamiast rezygnować po pierwszym.",
          },
          { t: "h2", id: "5-pytan", text: "5 pytań przed wdrożeniem AI" },
          {
            t: "list",
            items: [
              "**Kto dziś robi to ręcznie i ile godzin tygodniowo na to idzie?** To koszt, który da się policzyć.",
              "**Ile kosztuje jeden błąd w tym procesie?** Czasem jedna pomyłka kosztuje więcej niż miesiąc ręcznej pracy.",
              "**Kto będzie z tego korzystał w poniedziałek o 8 rano?** Jeśli nie ma konkretnej osoby, skończysz jak ja z aplikacją z jednym zleceniem.",
              "**Kto w firmie będzie tego pilnował na co dzień?** Bez osoby, która przypomina, zachęca i pierwsza zauważa powrót do Excela, nawet dobre narzędzie powoli umiera.",
              "**Po jakiej jednej liczbie poznamy za 30 dni, że to działa?** Bez niej nie wiesz, czy się udało.",
            ],
          },
          {
            t: "p",
            text: "Jeśli na któreś nie umiesz odpowiedzieć, jeszcze nie czas na budowanie. Najpierw trzeba to poukładać. Zauważ, że każde z tych pytań dotyczy jednego procesu, a nie całej firmy.",
          },
          {
            t: "p",
            text: "Chcesz przejść przez jeden proces ze mną? Napisz przez [formularz](/kontakt). Odpiszę osobiście, w ciągu jednego dnia roboczego.",
          },
          { t: "h2", id: "zrodla", text: "Źródła i kulisy" },
          {
            t: "p",
            text: `Badanie: MIT NANDA, „The GenAI Divide: State of AI in Business 2025” (lipiec 2025), dostęp przez [stronę projektu](${MIT_NANDA}); omówienie w [Fortune](${FORTUNE}). Wyniki są wstępne i badanie ma swoje słabe strony, mówię o tym w filmie. Sprawdź je sam, zanim komuś je zacytujesz.`,
          },
          {
            t: "p",
            text: "Film zmontował AI (Claude Code) na moim laptopie z Linuxem, na darmowych narzędziach open source. Narzędzie jest na GitHubie: [video-pipeline](https://github.com/kamiljan11/video-pipeline). Część wdrożeń robię razem z [Cetus Automation](https://automation.cetuspro.com), ich logo jest na miniaturze.",
          },
        ],
      },
      en: {
        title: "95% of companies see no return from AI. I was one of them",
        description:
          "The three rules I follow when bringing AI into a company, step by step: how to find the process that hurts, how to check people still use the tool a month later, and 5 questions to ask before building.",
        lead: "According to an MIT study, 95% of companies investing in AI see no return from it. For a long time I was one of them: I built tools that seemed great to me, and none of them earned a single złoty. The video is in Polish, so below I lay it out step by step, with an example you can count and questions you can ask in your own company.",
        blocks: [
          { ...VIDEO_95, title: "95% of companies see no return from AI. I was one of them" },
          {
            t: "p",
            text: "Today I follow three rules. I build only where something really hurts. I roll out so that people still use it a month later. And I take one process at a time, not the whole company. At the end are 5 questions I ask before I build anything.",
          },
          { t: "h2", id: "ai-works", text: "AI works. The trouble starts in the processes" },
          {
            t: "p",
            text: "The 95% does not mean AI does not work. In the same study, employees in over 90% of companies use AI on their own, from private accounts. For simple tasks a chat works great. The trouble starts when AI has to run a whole company's daily processes: orders, invoices, document flow. That is the part I work on.",
          },
          {
            t: "p",
            text: "When my partner and I opened a free pilot, the first group filled up in a week and a half. The pilot was free, so that proves nothing yet. It only shows that companies want to try. The hard part is building something that survives the first month.",
          },
          { t: "h2", id: "rule-1", text: "Rule 1: build where it really hurts" },
          {
            t: "p",
            text: "A company pays for a solution when it gets more out of it than it spends. To know that, it has to be able to count what the problem costs today. So I look for the place where someone loses time and money every day, in a way you can show in numbers. Nobody pays for pain you cannot count. And even if they do, a month later nobody knows whether it was worth it.",
          },
          {
            t: "p",
            text: "Watch out for problems that only look big: loud is not the same as expensive. In every company someone complains about something, and when you count the hours it comes to, say, 20 minutes a week. The real pain is often quiet: someone has done a boring task for years and stopped noticing it.",
          },
          {
            t: "h2",
            id: "back-office",
            text: "Why the back office pays back faster than marketing",
          },
          {
            t: "p",
            text: "According to the MIT study, half to 70% of AI budgets go to sales and marketing. That looks logical: sales is money, and the effect is easy to show the board. Yet the back office, meaning invoices, orders and documents, more often pays back faster. Marketing can be measured too, and quite well. The difference is certainty: back-office savings are there from the first month, as fewer hours, fewer mistakes and less paid to outside firms. Sales growth is often a promise that still has to prove itself.",
          },
          {
            t: "p",
            text: "The study's authors say outright that the highest return waits in the departments companies often skip. When a company says it wants to start with AI but does not know where, we start with the back office. The first project should deliver a sure, countable result and build trust. Once people see it works, the rest goes much more easily and they use it more willingly.",
          },
          { t: "h2", id: "find-the-pain", text: "How to find the process that hurts most" },
          {
            t: "p",
            text: "Take a sheet of paper and list the things someone in your company does by hand every week: retyping orders, chasing payment dates, looking for documents, Excel reports. Next to each, write two numbers: how many hours a week it takes and what one mistake costs.",
          },
          {
            t: "p",
            text: "**Example:** someone retypes orders 5 hours a week. That is 20 hours a month, two and a half working days. Add one mistake: the wrong goods at a customer's, a complaint and a second delivery. You have a great candidate.",
          },
          {
            t: "p",
            text: "Such a list shows only what people remember doing. You see the most when you follow one ordinary day of one person from morning to evening: where an order comes from, where they enter it, who they send it to, what they wait for, what they check twice. Step by step, without skipping the boring parts.",
          },
          {
            t: "p",
            text: "That is how my partner and I work. Arek goes to the company, spends time with one specific person and maps their processes. I help on the technical side, usually over a camera. Then we take the next person and repeat, until the whole company is mapped, including the dependencies between people. A conversation alone shows how people think they work. Only being there shows how they really work.",
          },
          { t: "h2", id: "not-worth-it", text: "What is not worth automating" },
          {
            t: "p",
            text: "Some processes are simply not worth automating, and we often advise against doing something. At first a new tool slows people down, because they have to learn it and change habits, which is not easy. If something takes half an hour a month and rarely breaks, weigh it against the cost of rolling out and switching. Often it pays more to live with a small problem. Leave those alone, at least at the start.",
          },
          { t: "h2", id: "64-screens", text: "An app with 64 screens and one job order" },
          {
            t: "p",
            text: "Now my own failure. I built an app for running a car workshop. It had about 64 screens and I was very pleased with it. Some time after handing it over I looked inside and found one job order. Practically nobody used it.",
          },
          {
            t: "p",
            text: "No feature was missing. What was missing was a change in how people worked: they kept doing everything the old way, so the app had nothing to handle. The lesson cost me about 40 repositories on GitHub, maybe 10 of them truly solid. Technically strong does not mean anyone uses it. That road taught me what no documentation will: how to guide people so they see the point of a new tool, and how to build it simply enough that using it does not wear them out. The app has changed a lot since, see the [case studies](/case-studies#ai-native-workshop-management).",
          },
          { t: "h2", id: "rule-2", text: "Rule 2: a rollout that survives an ordinary Monday" },
          {
            t: "p",
            text: "Most projects do not die while being built. They die between the pilot and an ordinary working day. In the first week everyone is excited and focused, so everything works. Then an ordinary Monday comes: an order with a mistake, someone on holiday, someone doing it their own way. If the system has no answer to that, people quietly go back to the old way and nobody finds out.",
          },
          {
            t: "p",
            text: "So for me a project does not end when the tool is handed over. We sit down with the people who will use it and check where they stumble. It has to happen early, before they lose heart, because afterwards it is hard to undo.",
          },
          { t: "h2", id: "panel", text: "A rollout panel and an AI assistant in the system" },
          {
            t: "p",
            text: "So I do not rely on my own eyes, I build a rollout panel into the app. It shows:",
          },
          {
            t: "list",
            items: [
              "who logged in this week and who did not log in once,",
              "how many orders went through the system compared with a normal week for the company,",
              "at which step people most often give up.",
            ],
          },
          {
            t: "p",
            text: "On top of that I add an AI assistant, a chat people are already used to, connected to the whole system. I look at the questions people ask it. If one keeps coming back, something is unfinished or badly designed. Once a month Arek goes on site and talks to people, because nothing replaces that. This way a quiet return to the old way shows up after a few days, not a few months.",
          },
          {
            t: "p",
            text: "**Tip:** if someone sells you a rollout, ask what they do in the second week after handover. If the answer is nothing, no checking whether the tool is used and no fixes, you know which group you will end up in: the one that spent a lot of money on a solution nobody uses.",
          },
          { t: "h2", id: "rule-3", text: "Rule 3: one process at a time" },
          {
            t: "p",
            text: "Since the rollout is the hardest stage, it is worth keeping it as small as possible. It is tempting to cover the whole company, or to build a solution where everything works from day one. From experience, that never ended well for us. The first weeks always bring things nobody could know earlier: a badly named field, a missing step, a process that looked different on the map than in practice. People rarely think about what their working day looks like, so it comes out in the wash.",
          },
          {
            t: "p",
            text: "With one process and one person, a slip takes a day or two to fix and you move on. The old way, paper or Excel, stays in parallel as a safety net, so the company does not fall over. Take the whole company at once and a slip hits everyone, nobody knows where it came from, people get irritated and find it hard to trust the tool again. The project ends up in a drawer.",
          },
          { t: "h2", id: "one-place", text: "One environment instead of scattered spreadsheets" },
          {
            t: "p",
            text: "One process at a time does not mean a separate tool for each process. In the companies we work with, data usually sits scattered across spreadsheets, mailboxes and old systems nobody wants to touch for fear everything will fall apart. So I build one environment and plug processes into it one by one, module by module. What used to live in several places lives in one.",
          },
          {
            t: "p",
            text: "That environment does two things. It tidies up the chaos, because data from different places lands in one. And it gets people used to one app, so each new process goes in more easily than the last. People do not learn a new tool, they get a new tab in one they already know.",
          },
          {
            t: "p",
            text: "This matches what the study sees in companies where AI paid off. They chose tools fitted to a specific process, not a general system for everything. They treated the rollout as joint work with the vendor and got through the first mistakes instead of giving up after the first one.",
          },
          { t: "h2", id: "five-questions", text: "5 questions before an AI rollout" },
          {
            t: "list",
            items: [
              "**Who does this by hand today, and how many hours a week does it take?** That is a cost you can count.",
              "**What does one mistake in this process cost?** Sometimes one slip costs more than a month of manual work.",
              "**Who will use it on Monday at 8 a.m.?** Without a specific person, you end up like me with the one-job-order app.",
              "**Who in the company will look after it day to day?** Without someone who reminds, encourages and is first to spot the return to Excel, even a good tool slowly dies.",
              "**Which one number will tell us in 30 days that it works?** Without it you do not know whether it worked.",
            ],
          },
          {
            t: "p",
            text: "If you cannot answer one of them, it is not time to build yet. Sort that out first. Note that every question is about one process, not the whole company.",
          },
          {
            t: "p",
            text: "Want to go through one process with me? Write through the [form](/kontakt). I reply personally, within one working day.",
          },
          { t: "h2", id: "sources", text: "Sources and behind the scenes" },
          {
            t: "p",
            text: `Study: MIT NANDA, "The GenAI Divide: State of AI in Business 2025" (July 2025), via the [project page](${MIT_NANDA}); coverage in [Fortune](${FORTUNE}). The findings are preliminary and the study has weak points, which I say in the video. Check them yourself before you quote them.`,
          },
          {
            t: "p",
            text: "The video was edited by AI (Claude Code) on my Linux laptop, with free open-source tools. The tool is on GitHub: [video-pipeline](https://github.com/kamiljan11/video-pipeline). I do some rollouts together with [Cetus Automation](https://automation.cetuspro.com), whose logo is on the thumbnail.",
          },
        ],
      },
    },
  },
  {
    // every fact below is from the article as published on toRzeszów.pl on
    // 2026-10-25 (published blocks via the read-only panel client, checked
    // against the live page on 2026-11-05, not the draft)
    slug: "szkola-750-tys-na-cyberbezpieczenstwo",
    date: "2026-10-25",
    related: ["oszusci-moga-podrobic-glos-wnuczka"],
    external: { url: SZKOLY, source: "toRzeszów.pl" },
    // the article's main picture is our own AI illustration (laptop file
    // foto/szkoly/szkoly_a2.png, pixel-matched to the portal image), not a portal
    // or agency photo (the title is drawn only on og.jpg)
    cover: {
      src: "/blog/szkola-750-tys-na-cyberbezpieczenstwo/thumb.webp",
      credit: { pl: "Ilustracja wygenerowana przez AI", en: "AI-generated illustration" },
      width: 1600,
      height: 900,
      alt: {
        pl: "Czworo nastolatków i nauczycielka w klasie pochylają się nad smartfonem.",
        en: "Four teenagers and a teacher in a classroom leaning over a smartphone.",
      },
    },
    body: {
      pl: {
        title:
          "Szkoła może dostać do 750 tys. zł na lekcje o cyberbezpieczeństwie. Mój tekst na toRzeszów.pl",
        seoTitle: "Do 750 tys. zł dla szkoły na lekcje o cyberbezpieczeństwie",
        description:
          "Szkoły z Podkarpacia mogą dostać do 750 tys. zł na zajęcia o bezpieczeństwie w sieci. Wnioski do 10 listopada. Jak nie odpaść na starcie.",
        lead: "Napisałem dla toRzeszów.pl tekst o naborze, w którym szkoły z Podkarpacia mogą dostać pieniądze na lekcje o cyberbezpieczeństwie. Tu krótko, co w nim jest.",
        blocks: [
          {
            t: "p",
            text: "Wojewódzki Urząd Pracy w Rzeszowie ma w puli **20 mln zł** dla szkół podstawowych i ponadpodstawowych. Jeden projekt może być wart **od 200 tys. do 750 tys. zł**, dofinansowanie wynosi do 100 proc., a wnioski urząd przyjmuje **do 10 listopada**. Wśród 11 obszarów tematycznych są bezpieczne korzystanie z AI, AI jako narzędzie cyberprzestępców i dezinformacja, w tym deepfake'i.",
          },
          {
            t: "p",
            text: "Sam potrafię zbudować asystenta, który mówi ludzkim głosem. Dlatego uważam, że uczniowie nie powinni się uczyć rozpoznawania fałszywego nagrania po brzmieniu albo wyglądzie, tylko prostych nawyków: rozłączyć się i oddzwonić, sprawdzić u źródła, nie udostępniać dalej.",
          },
          { t: "h2", id: "co-radze", text: "Co radzę w tekście" },
          {
            t: "list",
            items: [
              "**Ustal z gminą albo starostwem, kto składa wniosek.** Jeśli szkoła i jej organ prowadzący złożą osobne wnioski obejmujące tę samą szkołę, odrzucone zostaną wszystkie.",
              "**Wybierz obszary tematyczne**: w szkole podstawowej co najmniej dwa, w ponadpodstawowej co najmniej trzy.",
              "**Policz uczestników.** Na jedną osobę może przypadać średnio najwyżej 7 500 zł, więc projekt za 750 tys. zł musi objąć co najmniej 100 uczniów i nauczycieli.",
              "**Zaplanuj szkolenie nauczycieli.** Jest obowiązkowe w każdym projekcie.",
            ],
          },
          {
            t: "p",
            text: "W tekście jest też, kto może złożyć wniosek, za co projekt dostanie dodatkowe punkty i dlaczego partnerstwo z firmą albo fundacją jest w tym naborze praktycznie niemożliwe. Najlepiej przesłać go dyrektorowi szkoły albo wychowawcy, bo na wniosek zostało niewiele czasu.",
          },
        ],
      },
      en: {
        title:
          "A school can get up to 750,000 PLN for cybersecurity lessons. My article on toRzeszów.pl",
        description:
          "Schools in the Podkarpacie region can apply for up to 750,000 PLN for lessons on online safety, including scams that use AI. Applications close on 10 November. I wrote for toRzeszów.pl how not to be rejected at the start. The article is in Polish.",
        lead: "I wrote an article for toRzeszów.pl, a local news site in Rzeszów, about a funding call for cybersecurity lessons in schools in the Podkarpacie region. The article is in Polish, so here is the short version.",
        blocks: [
          {
            t: "p",
            text: "The regional labour office in Rzeszów has **20 million PLN** for primary and secondary schools. One project can be worth **200,000 to 750,000 PLN**, funded up to 100 percent, and applications close on **10 November**. The topics include AI used by scammers and deepfakes.",
          },
          {
            t: "p",
            text: "The biggest trap: **each school can be funded only once in this call**. If the municipality and the school both apply for the same school, every application covering it is rejected, so agree first who applies.",
          },
        ],
      },
    },
  },
  {
    // every fact below is from the article as published on toRzeszów.pl on
    // 2026-10-18 (published blocks via the read-only panel client, checked
    // against the live page on 2026-10-22, not the draft)
    slug: "anna-z-116-117-to-automat",
    date: "2026-10-18",
    related: [
      "oszusci-moga-podrobic-glos-wnuczka",
      "czatbot-musi-powiedziec-ze-nie-jest-czlowiekiem",
    ],
    external: { url: ANNA, source: "toRzeszów.pl" },
    // the article's main picture is our own AI illustration (laptop file
    // foto/anna/anna_a.png, pixel-matched to the portal image), not a portal
    // or agency photo (the title is drawn only on og.jpg)
    cover: {
      src: "/blog/anna-z-116-117-to-automat/thumb.webp",
      credit: { pl: "Ilustracja wygenerowana przez AI", en: "AI-generated illustration" },
      width: 1600,
      height: 900,
      alt: {
        pl: "Starsza kobieta w swetrze rozmawia przez telefon stacjonarny w przedpokoju.",
        en: "An older woman in a cardigan talking on a landline phone in a hallway.",
      },
    },
    body: {
      pl: {
        title: "Przed wizytą u kardiologa dzwoni Anna z 116 117. Mój tekst na toRzeszów.pl",
        seoTitle: "Dzwoni Anna z 116 117: jak odróżnić automat od oszusta",
        description:
          "Od 1 października 2026 r. wirtualna asystentka Anna dzwoni z numeru 116 117 i przypomina o wizytach z e-rejestracji. Jak odróżnić ją od oszusta.",
        lead: "Napisałem dla toRzeszów.pl tekst o automacie, który dzwoni do pacjentów przed wizytą, i o tym, jak go odróżnić od oszusta. Tu krótko, co w nim jest.",
        blocks: [
          {
            t: "p",
            text: "Anna to program Ministerstwa Zdrowia. Dzwoni **7 dni i 1 dzień przed wizytą** z numeru **116 117** do pacjentów, którym wizytę umówiła placówka, na przykład do kardiologa albo na mammografię. Chodzi o osoby bez smartfona i internetu, które podały w przychodni telefon stacjonarny. W rozmowie można wizytę potwierdzić albo odwołać.",
          },
          {
            t: "p",
            text: "Sam zbudowałem prototyp automatu, który dzwoni, więc patrzę też na to, czego automatowi nie wolno. **Anna nie umawia nowych wizyt i nie zmienia terminów.** Uważam to za dobrą decyzję: gdy program źle usłyszy odpowiedź, nikt nie trafi na wizytę w innym terminie.",
          },
          { t: "h2", id: "co-radze", text: "Co radzę w tekście" },
          {
            t: "list",
            items: [
              "**Podaj przychodni aktualny numer telefonu**, także stacjonarnego, jeśli z niego korzystasz.",
              "**Zapamiętaj numer 116 117.** Z niego dzwoni prawdziwa asystentka.",
              "**Nie podawaj przez telefon PESEL-u ani danych z dowodu i nie płać.** Anna nigdy o to nie prosi, a sam numer na wyświetlaczu można podrobić.",
              "**Odwołaj wizytę, jeśli nie przyjdziesz**: w rozmowie z Anną, przez IKP, w aplikacji mojeIKP albo dzwoniąc do placówki.",
            ],
          },
          {
            t: "p",
            text: "W tekście są też liczby NFZ o nieodwołanych wizytach i koszt umowy na tego asystenta. Najlepiej pokazać te rady rodzicom albo dziadkom przed ich najbliższą wizytą.",
          },
        ],
      },
      en: {
        title: "Before a cardiology visit, Anna calls from 116 117. My article on toRzeszów.pl",
        description:
          "Since 1 October 2026 a virtual assistant called Anna, run by the Polish Ministry of Health, calls patients from 116 117 to remind them of visits. I wrote for toRzeszów.pl how to tell her from a scammer. The article is in Polish.",
        lead: "I wrote an article for toRzeszów.pl, a local news site in Rzeszów, about a phone bot that reminds patients of their visits, and how to tell it from a scammer. The article is in Polish, so here is the short version.",
        blocks: [
          {
            t: "p",
            text: "Anna calls **7 days and 1 day before a visit** from **116 117** to patients without a smartphone or internet whose clinic booked the visit and who gave a landline number. The patient can confirm or cancel the visit. She cannot book or move appointments.",
          },
          {
            t: "p",
            text: "The real Anna **never asks for a national ID number, ID card details or a payment**. If a caller does, it is not Anna, even when the screen shows 116 117.",
          },
        ],
      },
    },
  },
  {
    // every fact below is from the article as published on toRzeszów.pl on
    // 2026-10-13 (published blocks via the read-only panel client, checked
    // against the live page on 2026-10-15, not the draft)
    slug: "lekarz-sprawdzal-diagnoze-w-chatgpt",
    date: "2026-10-13",
    related: ["dane-klienta-w-czacie-ai"],
    external: { url: LEKARZ, source: "toRzeszów.pl" },
    // the article's own photo (Pexels 39192328, Vitaly Gariev, Pexels licence
    // allows changes), taken from Pexels, not from torzeszow.pl (the title is drawn only on og.jpg)
    cover: {
      src: "/blog/lekarz-sprawdzal-diagnoze-w-chatgpt/thumb.webp",
      credit: { pl: "Zdjęcie: Vitaly Gariev / Pexels", en: "Photo: Vitaly Gariev / Pexels" },
      width: 1600,
      height: 900,
      alt: {
        pl: "Starszy lekarz w białym fartuchu ze stetoskopem pisze na klawiaturze.",
        en: "An older doctor in a white coat with a stethoscope typing on a keyboard.",
      },
    },
    body: {
      pl: {
        title: "Lekarz rodzinny sprawdzał diagnozę w ChatGPT. Mój tekst na toRzeszów.pl",
        seoTitle: "Lekarz rodzinny sprawdzał diagnozę w ChatGPT",
        description:
          "Lekarz wpisał moje objawy do ChatGPT, żeby sprawdzić diagnozę. Kodeks Etyki Lekarskiej pozwala na AI, ale o ogólnodostępnych czatach nie mówi ani słowa.",
        lead: "Napisałem dla toRzeszów.pl tekst o wizycie, na której lekarz sprawdzał moją diagnozę w czacie, i o tym, co mówią na to przepisy. Tu krótko, co w nim jest.",
        blocks: [
          {
            t: "p",
            text: "Było to mniej więcej pół roku temu. Lekarz wpisał moje objawy do czatu, a potem sprawdzał, czy ten potwierdzi jego diagnozę. **Mojego imienia ani numeru PESEL przy tym nie podał.**",
          },
          {
            t: "p",
            text: "Od 1 stycznia 2025 roku **art. 12 Kodeksu Etyki Lekarskiej** pozwala lekarzom korzystać z AI pod kilkoma warunkami, a ostateczną decyzję zawsze podejmuje lekarz. O ogólnodostępnych czatach, takich jak ChatGPT, **nie wspominają ani Kodeks, ani komentarz** Komisji Etyki Lekarskiej NRL. Moim zdaniem to luka.",
          },
          { t: "h2", id: "co-robic", text: "Co możesz zrobić jako pacjent" },
          {
            t: "list",
            items: [
              "**Zapytaj lekarza.** Masz prawo do informacji o rozpoznaniu i metodach diagnostycznych.",
              "**Wyraź zgodę albo odmów, gdy o wyniku decyduje algorytm.** Zgoda jest potrzebna, gdy algorytm ma główną rolę albo podaje wynik bez udziału lekarza lub przy jego minimalnym udziale.",
              "**Pilnuj swoich danych.** Jeśli do czatu trafia twoje imię, PESEL albo wyniki badań, zapytaj, z jakiego narzędzia lekarz korzysta i czy przychodnia ma z dostawcą umowę o przetwarzaniu danych.",
              "**Złóż skargę, jeśli lekarz nie dochował tajemnicy.** Rozpatruje ją okręgowy rzecznik odpowiedzialności zawodowej przy Okręgowej Izbie Lekarskiej w Rzeszowie.",
            ],
          },
          {
            t: "p",
            text: "W tekście są też zasady, które Ministerstwo Cyfryzacji dało urzędnikom, i badanie, w którym lekarzy przyznających się do AI oceniano gorzej.",
          },
        ],
      },
      en: {
        title: "My family doctor checked a diagnosis in ChatGPT. My article on toRzeszów.pl",
        description:
          "During a visit my family doctor typed my symptoms into ChatGPT to check his diagnosis. I looked at what the Polish rules say and wrote about it for toRzeszów.pl. The article is in Polish.",
        lead: "I wrote an article for toRzeszów.pl, a local news site in Rzeszów, about a visit where my doctor checked his diagnosis in a chatbot, and what the rules say about it. The article is in Polish, so here is the short version.",
        blocks: [
          {
            t: "p",
            text: "About six months ago my family doctor typed my symptoms into a chatbot to see whether it confirmed his diagnosis. **He did not enter my name or my national ID number.**",
          },
          {
            t: "p",
            text: "Since 1 January 2025 **article 12 of the Polish Code of Medical Ethics** lets doctors use AI under some conditions, and the final decision always stays with the doctor. Neither the Code nor its official commentary mentions **general-purpose chatbots** like ChatGPT. My advice to patients: ask your doctor whether they use AI and what they type into it.",
          },
        ],
      },
    },
  },
  {
    // every fact below is from the article as published on toRzeszów.pl on
    // 2026-10-10 (published blocks via the read-only panel client, checked
    // against the live page on 2026-10-15, not the draft)
    slug: "czatbot-musi-powiedziec-ze-nie-jest-czlowiekiem",
    date: "2026-10-10",
    related: ["anna-z-116-117-to-automat"],
    external: { url: CZATBOT, source: "toRzeszów.pl" },
    // the article's main picture is our own AI illustration (vault file
    // czatbot-v6-miniatura-czlowiek-robot-AI.jpg), not a portal or agency
    // photo (the title is drawn only on og.jpg)
    cover: {
      src: "/blog/czatbot-musi-powiedziec-ze-nie-jest-czlowiekiem/thumb.webp",
      credit: { pl: "Ilustracja wygenerowana przez AI", en: "AI-generated illustration" },
      width: 1600,
      height: 900,
      alt: {
        pl: "Mężczyzna z telefonem przy uchu i robot ze słuchawkami przy biurku infolinii.",
        en: "A man on the phone and a robot with a headset at a call centre desk.",
      },
    },
    body: {
      pl: {
        title: "Czatbot musi powiedzieć, że nie jest człowiekiem. Mój tekst na toRzeszów.pl",
        seoTitle: "Czatbot musi powiedzieć, że nie jest człowiekiem",
        description:
          "Od 2 sierpnia 2026 r. czatbot i automat w słuchawce mają mówić, że są sztuczną inteligencją. Od 28 października można zgłosić firmę, której bot to przemilcza.",
        lead: "Napisałem dla toRzeszów.pl tekst o tym, jak sprawdzić, czy po drugiej stronie czatu albo infolinii siedzi człowiek. Tu krótko, co w nim jest.",
        blocks: [
          {
            t: "p",
            text: "Od **2 sierpnia 2026 roku** unijny AI Act każe tak projektować systemy rozmawiające z ludźmi, żeby człowiek był informowany, że rozmawia z AI. Chodzi o okienko czatu na stronie sklepu, banku, przychodni czy urzędu i o voicebota, który odbiera telefon albo sam dzwoni. Informacja ma paść **najpóźniej przy pierwszym kontakcie**.",
          },
          {
            t: "p",
            text: "Polska ustawa o systemach sztucznej inteligencji tworzy nowy organ nadzoru, Komisję Rozwoju i Bezpieczeństwa Sztucznej Inteligencji (KRiBSI). **Od 28 października** skargę do niej może złożyć każdy: osoba prywatna, firma albo inna organizacja.",
          },
          { t: "h2", id: "co-robic", text: "Co radzę w tekście" },
          {
            t: "list",
            items: [
              "**Zapytaj na początku rozmowy:** „Czy rozmawiam z człowiekiem, czy z automatem?”. Uczciwie ustawiony bot od razu odpowie, że jest programem.",
              "**Zanotuj szczegóły**, jeśli odpowiedź jest wymijająca: datę, godzinę, numer telefonu albo adres strony i nazwę firmy.",
              "**Dopiero wtedy rozważ skargę do KRiBSI.** Zasadą jest forma elektroniczna, a komisja dopiero rusza, więc sprawdź, gdzie przyjmuje zgłoszenia.",
              "**Jeśli prowadzisz firmę, przeczytaj powitanie swojego czatbota** i zadzwoń na własną infolinię.",
            ],
          },
          {
            t: "p",
            text: "W tekście piszę też, ile grozi firmie za bota, który nie mówi, że jest programem, i dlaczego jedno uczciwe zdanie na powitanie kosztuje przy tym grosze.",
          },
        ],
      },
      en: {
        title: "A chatbot must say it is not human. My article on toRzeszów.pl",
        description:
          "Since 2 August 2026 EU rules say a chatbot or a phone bot must tell people they are talking to AI. From 28 October anyone in Poland can complain to a new commission. I wrote about it for toRzeszów.pl. The article is in Polish.",
        lead: "I wrote an article for toRzeszów.pl, a local news site in Rzeszów, on how to tell whether a person or a program is on the other end of a chat or a hotline. The article is in Polish, so here is the short version.",
        blocks: [
          {
            t: "p",
            text: "Under the EU AI Act, systems that talk with people must be designed so that people are told they are talking to AI, **at the latest at the first interaction**. That covers chat windows on shop, bank, clinic and public office websites, and voicebots that answer or make phone calls.",
          },
          {
            t: "p",
            text: "Poland's new AI act creates a supervisory body, the Commission for the Development and Safety of AI (KRiBSI). **From 28 October 2026** anyone can file a complaint with it. The main advice: ask at the very start whether you are talking to a person, and if the answer dodges the question, note the date, time, phone number or website and the company name.",
          },
        ],
      },
    },
  },
  {
    // every fact below is from the article as published on toRzeszów.pl on
    // 2026-10-01 (checked against the live page, not the draft)
    slug: "oszusci-moga-podrobic-glos-wnuczka",
    date: "2026-10-01",
    related: ["deepfake-jak-sie-chronic"],
    external: { url: GLOS_WNUCZKA, source: "toRzeszów.pl" },
    // the article's own photo (Pexels 7544758, Pexels licence allows changes),
    // taken from Pexels, not from torzeszow.pl (the title is drawn only on og.jpg)
    cover: {
      src: "/blog/oszusci-moga-podrobic-glos-wnuczka/thumb.webp",
      credit: { pl: "Fot. SHVETS production / Pexels", en: "Photo: SHVETS production / Pexels" },
      width: 1600,
      height: 900,
      alt: {
        pl: "Starsza kobieta z telefonem przy uchu.",
        en: "An older woman with a phone at her ear.",
      },
    },
    body: {
      pl: {
        title: "Oszuści mogą podrobić głos wnuczka. Mój tekst na toRzeszów.pl",
        seoTitle: "Oszuści mogą podrobić głos wnuczka: jak się obronić",
        description:
          "Seniorzy z Rzeszowa stracili w 2025 r. ponad 3,2 mln zł na oszustwach „na legendę”. Teraz oszuści mogą podrobić głos bliskich. Jak się obronić.",
        lead: "Napisałem dla toRzeszów.pl tekst o oszustwach „na wnuczka” w czasach, gdy program potrafi podrobić głos bliskiej osoby. Tu krótko, co w nim jest.",
        blocks: [
          {
            t: "p",
            text: "Komendant miejski policji w Rzeszowie relacjonował radnym, że w 2025 roku wszczęto **100 postępowań** w sprawach oszustw „na legendę”, czyli na wnuczka, na policjanta albo na pracownika banku. Straty, głównie seniorów, wyniosły **3 252 247 zł**.",
          },
          {
            t: "p",
            text: "Do tej pory oszust liczył na to, że zdenerwowana osoba nie rozpozna przez telefon obcego głosu. Teraz może użyć sztucznej inteligencji. W jednym z testów McAfee wystarczyły **trzy sekundy nagrania**, żeby podrobiony głos w 85 proc. zgadzał się z oryginałem.",
          },
          { t: "h2", id: "co-robic", text: "Co radzę w tekście" },
          {
            t: "list",
            items: [
              "**Rodzinne hasło.** Słowo albo pytanie, które znają tylko najbliżsi i które nigdy nie padło w nagraniu ani w internecie. Program podrabiający głos go nie zna.",
              "**Rozłączyć się i samemu oddzwonić** na numer zapisany w telefonie. Tak radzą policja i banki.",
              "**Zgłosić na 112** każdy telefon, w którym ktoś żąda pieniędzy albo danych.",
              "**Porozmawiać z rodzicami i dziadkami jeszcze dziś.** Według CBOS z narzędzi generatywnej AI korzystało w ostatnich trzech miesiącach tylko 8 proc. seniorów.",
            ],
          },
          {
            t: "p",
            text: "W tekście są też sygnały, po których według NASK można rozpoznać podrobiony głos, i powód, dla którego sam nie opierałbym na nich obrony. Sama obrona nic nie kosztuje i wymaga jednej rozmowy z rodziną.",
          },
        ],
      },
      en: {
        title: "Scammers can fake a grandchild's voice. My article on toRzeszów.pl",
        description:
          "Rzeszów police counted over 3.2 million zł lost in 2025 to phone scams where callers pose as a relative or a police officer. Now scammers can clone a relative's voice. I wrote about it for the local news site toRzeszów.pl. The article is in Polish.",
        lead: "I wrote an article for toRzeszów.pl, a local news site in Rzeszów, about phone scams at a time when software can copy a relative's voice. The article is in Polish, so here is the short version.",
        blocks: [
          {
            t: "p",
            text: "In 2025 Rzeszów police opened **100 cases** over scams where the caller poses as a grandchild, a police officer or a bank employee. Losses, mostly of older people, came to **3,252,247 zł**.",
          },
          {
            t: "p",
            text: "In one McAfee test, **three seconds of recording** were enough for a cloned voice to match the original by 85%.",
          },
          {
            t: "p",
            text: "The main advice: agree on a **family password** that has never been said in a recording or written online, hang up and call back on a number saved in your phone, and report to 112 every call that asks for money or personal data.",
          },
        ],
      },
    },
  },
  {
    slug: "claude-autoshutdown",
    date: "2026-09-21",
    updated: "2026-12-25",
    related: ["ai-gotowe-bez-dowodu"],
    repo: "https://github.com/kamiljan11/claude-autoshutdown",
    cover: {
      src: "/blog/claude-autoshutdown/thumb.webp",
      width: 1600,
      height: 900,
      alt: {
        pl: "Okno Claude AutoShutdown: tabela sesji Claude i lista warunków wyłączenia komputera",
        en: "The Claude AutoShutdown window: a table of Claude sessions and the list of shutdown conditions",
      },
    },
    body: {
      pl: {
        title: "Komputer gaśnie, kiedy Claude Code skończy pracę",
        description:
          "Małe narzędzie na Windows i Linuksa: wyłącza, hibernuje albo usypia komputer dopiero wtedy, gdy Claude Code skończy całą pracę.",
        lead: "Claude Code to program, w którym Claude, sztuczna inteligencja (AI) firmy Anthropic, sama wykonuje na komputerze długie zadania, na przykład pisze i poprawia inne programy. Zostawiam mu pracę na wieczór. Rano komputer albo chodził całą noc na pusto, albo zgasł w połowie zadania, bo wyłączył go zegar. Zbudowałem narzędzie, które czeka na koniec pracy.",
        blocks: [
          { t: "h2", id: "problem", text: "Problem: zegar nie wie, co robi AI" },
          {
            t: "p",
            text: "Claude Code nie ma opcji „wyłącz komputer, jak skończysz”. Zostają dwa wyjścia i oba są złe. Można zostawić komputer włączony do rana i płacić za prąd, gdy nic się nie dzieje. Można też zdać się na zegar albo na automatyczne usypianie. Zegar zna tylko godzinę. Usypianie włącza się, gdy nikt nie rusza myszką ani klawiaturą, a AI ich nie dotyka. Komputer może więc zgasnąć albo zasnąć w środku zadania.",
          },
          {
            t: "p",
            text: "Moje narzędzie nazywa się Claude AutoShutdown i zamienia „wyłącz o trzeciej” na „wyłącz, kiedy praca się skończy”. Na obrazku niżej widać jego okno w trakcie pracy. Każdy wiersz tabeli to jedna sesja, czyli jedna rozmowa z Claude razem z zadaniem, które w niej dostał. Dwie sesje jeszcze pracują (WORKING), dwie skończyły (IDLE), więc komputer zostaje włączony.",
          },
          {
            ...MONITOR,
            alt: "Okno Claude AutoShutdown: tabela czterech sesji Claude (dwie WORKING, dwie IDLE) i lista warunków wyłączenia, z których pięć jest na czerwono",
            caption:
              "Na dole okna jest lista warunków. Wszystkie muszą być zielone, zanim komputer zgaśnie.",
          },
          { t: "h2", id: "jak-rozpoznaje", text: "Jak rozpoznaje, że praca się skończyła" },
          {
            t: "p",
            text: "Claude Code zapisuje na dysku przebieg każdej rozmowy: co dostał, co zrobił i co odpisał. Mój program czyta te zapisy co 10 sekund. Sprawdza też zapisy [subagentów](/slowniczek/subagent), czyli pomocników, którym Claude zleca kawałki większego zadania.",
          },
          {
            t: "p",
            text: "Ostatni wpis mówi, na czym stoi praca. Jeśli to dokończona odpowiedź Claude, sesja skończyła. Jeśli to Twoja wiadomość albo czynność, którą Claude właśnie wykonuje, praca trwa. Wpis, którego program nie zna, też zatrzymuje wyłączenie, bo nieznane nigdy nie liczy się jako „skończone”.",
          },
          {
            t: "p",
            text: "Zapis na dysku zostaje także po zamknięciu Claude Code. Dlatego program sprawdza, czy dana sesja naprawdę jeszcze działa. Windows nadaje działającym programom numery i po zamknięciu jednego może dać jego numer innemu, dlatego mój program porównuje z zapisem dwie rzeczy: numer i godzinę uruchomienia, co do sekundy. Gdy któraś się nie zgadza, tamta sesja już nie działa.",
          },
          { t: "h2", id: "cpu", text: "Dlaczego nie patrzy, jak bardzo zajęty jest komputer" },
          {
            t: "p",
            text: "Wyłączać, gdy komputer nie ma nic do roboty: to było pierwsze, co przyszło mi do głowy, i pierwsze, co odrzuciłem po pomiarze. [Procesor](/slowniczek/procesor) to część komputera, która wykonuje obliczenia, a Windows pokazuje w procentach, jak bardzo jest zajęty. Sesja, która czekała na mnie, zajmowała od 0,9 do 2,0% procesora, chwilami do 5,0%. Sesja, która pracowała: 2,7%, chwilami do 5,3%. Różnica jest za mała, żeby po niej poznać, czy praca trwa. Większość obliczeń robią komputery firmy Anthropic, a mój głównie czeka na odpowiedź.",
          },
          {
            t: "p",
            text: "Kłopot był też z czytaniem zapisów. Zapis rozmowy bywa długi, więc program czyta tylko jego koniec. Najpierw było to 256 KB (kilobajtów), czyli najwyżej ćwierć miliona znaków tekstu. Na moim komputerze znalazły się jednak 494 pojedyncze wpisy dłuższe niż to, a największy miał 5,1 MB (megabajta), około 20 razy więcej. Program widział wtedy tylko koniec wpisu i nie wiedział, czy praca trwa. Teraz, gdy wpis się nie mieści, czyta coraz dłuższy kawałek, aż do 16 MB. Jeśli i to nie wystarczy, komputer zostaje włączony.",
          },
          { t: "h2", id: "tryby", text: "Wyłączenie, hibernacja, uśpienie" },
          { t: "p", text: "W ustawieniach wybierasz, co ma się stać na końcu:" },
          {
            t: "list",
            items: [
              "**wyłączenie**: komputer gaśnie całkowicie,",
              "**hibernacja**: otwarte programy zapisują się na dysku i komputer gaśnie, a po włączeniu wracają tak, jak były,",
              "**uśpienie**: ekran gaśnie, a komputer czeka włączony i zużywa mało prądu,",
              "**blokada**: komputer działa dalej, tylko ekran prosi o hasło,",
              "**nic**: do prób.",
            ],
          },
          {
            t: "p",
            text: "Przy wyłączaniu, na Windows i na Linuksie, inne programy zamykają się siłą, więc niezapisana praca w nich przepada. Zapisz ją, zanim odejdziesz od komputera. Zamykanie siłą możesz też wyłączyć w ustawieniach mojego programu, ale wtedy system może zatrzymać się na pytaniu o niezapisaną pracę i komputer zostanie włączony do rana.",
          },
          { t: "h2", id: "bezpieczniki", text: "Co chroni przed wyłączeniem za wcześnie" },
          {
            t: "p",
            text: "Program, który sam gasi komputer, musi się bardziej bać wyłączenia za wcześnie niż za późno. Dlatego ma 17 osobnych zabezpieczeń. Najważniejsze:",
          },
          {
            t: "list",
            items: [
              "na początku działa na próbę: tylko zapisuje, co by zrobił, a prawdziwe wyłączanie włączasz w ustawieniach,",
              "także potem po każdym uruchomieniu czeka, aż klikniesz „Uzbrój”, czyli każesz mu pilnować komputera, i to potwierdzisz,",
              "każdy warunek musi być zielony przy 3 sprawdzeniach z rzędu, a w żadnej sesji od co najmniej 300 sekund nie może przybyć żaden wpis,",
              "komputer zgaśnie dopiero wtedy, gdy od 600 sekund nikt nie ruszał myszką ani klawiaturą, więc nie wyłączy się podczas Twojej pracy,",
              "przed wyłączeniem jest 90 sekund odliczania z przyciskiem Anuluj, a po anulowaniu 60 sekund przerwy,",
              "gdy program nie może odczytać zapisów, komputer zostaje włączony: „nic nie widzę” nie znaczy „wszystko skończone”,",
              "możesz podać nazwy innych programów, na przykład do montażu filmów, i dopóki działają, komputer nie zgaśnie.",
            ],
          },
          { t: "h2", id: "instalacja", text: "Instalacja" },
          {
            t: "p",
            text: "Potrzebujesz Claude Code i komputera z Windows albo [Linuksem](/slowniczek/linux), darmowym systemem używanym zamiast Windows. Na komputerach Mac program nie działa. Na Windows pobierz go ze [strony programu w serwisie GitHub](https://github.com/kamiljan11/claude-autoshutdown/releases), gdzie programiści udostępniają swoje programy, i otwórz pobrany plik. Za pierwszym razem Windows ostrzeże, że nie zna autora, bo plik nie ma podpisu cyfrowego, który to potwierdza. Pobieraj go więc tylko z tej strony. Instrukcja dla Linuksa jest [w opisie programu](https://github.com/kamiljan11/claude-autoshutdown#readme), po angielsku. Do działania wystarczy zwykłe konto na komputerze, bez specjalnych zgód.",
          },
          { t: "h2", id: "ograniczenia", text: "Czego nie robi" },
          {
            t: "list",
            items: [
              "Gdy Claude czeka na Twoją zgodę, na przykład na usunięcie pliku, program uznaje, że praca trwa, i nie wyłączy komputera. Tak ma być: nie wie, czy zaraz nie wrócisz z odpowiedzią.",
              "Gdy przerwiesz Claude w połowie zadania klawiszem Esc i odejdziesz, program dalej uważa, że praca trwa, i nie wyłączy komputera.",
              "Nie wie nic o pracy w innych programach, na przykład o filmie, który właśnie się zapisuje. Nazwę takiego programu trzeba dopisać w ustawieniach.",
            ],
          },
          {
            t: "p",
            text: "Program jest darmowy. Jego [kod](/slowniczek/kod-zrodlowy), czyli tekst, z którego powstał, może przeczytać i zmienić każdy na [stronie programu](https://github.com/kamiljan11/claude-autoshutdown). W opisie na tej stronie są wszystkie zabezpieczenia i pomiary, o których tu piszę.",
          },
        ],
      },
      en: {
        title: "Shut the PC down when Claude Code is done with its work",
        description:
          "A small tool for Windows and Linux that shuts down, hibernates or sleeps the computer only after Claude Code has finished all of its work.",
        lead: "Claude Code is a program in which Claude, the artificial intelligence (AI) of the company Anthropic, does long jobs on your computer by itself, for example writing and fixing other programs. I leave it work for the evening. In the morning the PC had either run idle all night, or a timer had switched it off halfway through a job. So I built a tool that waits for the work to end.",
        blocks: [
          { t: "h2", id: "problem", text: "The problem: a timer can't see what the AI is doing" },
          {
            t: "p",
            text: "Claude Code has no \"shut down when you're done\". That leaves two options, both bad. You can leave the computer on until morning and pay for power while nothing happens. Or you can leave it to a timer or to automatic sleep. A timer knows only the hour. Automatic sleep starts when nobody touches the mouse or the keyboard, and an AI doesn't touch them. So the computer may shut down or fall asleep in the middle of a job.",
          },
          {
            t: "p",
            text: 'My tool is called Claude AutoShutdown, and it turns "shut down at 3" into "shut down when the work is finished". The picture below shows its window while work is going on. Each row of the table is one session: one conversation with Claude, together with the job it was given there. Two sessions are still working (WORKING) and two have finished (IDLE), so the computer stays on.',
          },
          {
            ...MONITOR,
            alt: "Claude AutoShutdown window: a table of four Claude sessions (two WORKING, two IDLE) and a list of shutdown conditions, five of them red",
            caption:
              "At the bottom of the window is the list of conditions. All of them have to be green before the computer goes off.",
          },
          { t: "h2", id: "how", text: "How it knows the work is over" },
          {
            t: "p",
            text: "Claude Code keeps a record of every conversation on the disk: the job, the steps and the answers. My program reads those records every 10 seconds. It also checks the records of [subagents](/slowniczek/subagent?lang=en), helpers to which Claude hands pieces of a bigger job.",
          },
          {
            t: "p",
            text: 'The last entry says where the work stands. If it is a finished answer from Claude, the session is done. If it is your message, or something Claude is doing right now, the work goes on. An entry the program doesn\'t recognise also stops the shutdown, because unknown never counts as "done".',
          },
          {
            t: "p",
            text: "The record stays on the disk after Claude Code is closed. So the program checks that the session is really still running. Windows gives running programs numbers, and once one is closed its number may go to another. That is why my program compares two things with the record: the number and the time the session was started, to the second. If either differs, that session is no longer running.",
          },
          { t: "h2", id: "cpu", text: "Why it doesn't look at how busy the computer is" },
          {
            t: "p",
            text: "Switching off when the computer has little to do was my first idea, and the first one I dropped after measuring. The [processor](/slowniczek/procesor?lang=en) is the part of a computer that does the calculating, and Windows shows how busy it is as a percentage. A session waiting for me used 0.9 to 2.0% of the processor, at moments 5.0%. A working session used 2.7%, at moments 5.3%. The difference is too small to tell whether work is going on. Most of the calculating is done by Anthropic's computers, while mine mostly waits for the answer.",
          },
          {
            t: "p",
            text: "Reading the records had a trap of its own. The record of a conversation can be long, so the program reads only the end of it. At first that was 256 KB (kilobytes), a quarter of a million characters of text at most. But my computer had 494 single entries longer than that, and the largest was 5.1 MB (megabytes), about 20 times more. The program then saw only the end of an entry and could not tell whether work was going on. Now, when an entry doesn't fit, it reads a longer and longer piece, up to 16 MB. If even that is not enough, the computer stays on.",
          },
          { t: "h2", id: "modes", text: "Shut down, hibernate, sleep" },
          { t: "p", text: "In the settings you pick what happens at the end:" },
          {
            t: "list",
            items: [
              "**shut down**: the computer goes off completely,",
              "**hibernate**: open programs are saved to the disk and the computer goes off, and when you switch it on they come back as they were,",
              "**sleep**: the screen goes dark, and the computer stays on and uses little power,",
              "**lock**: the computer keeps running, only the screen asks for a password,",
              "**nothing**: for trying it out.",
            ],
          },
          {
            t: "p",
            text: "When the computer shuts down, on Windows and on Linux, other programs are closed by force, so unsaved work in them is lost. Save it before you walk away. You can also switch the forced closing off in the settings of my program, but then the system may stop at a question about unsaved work and the computer stays on until morning.",
          },
          { t: "h2", id: "safety", text: "What keeps it from shutting down too early" },
          {
            t: "p",
            text: "A program that switches off your computer should fear doing it too early far more than too late. So it has 17 separate safeguards. The main ones:",
          },
          {
            t: "list",
            items: [
              "at first it runs as a rehearsal: it only writes down what it would have done, and you turn on real shutdown in the settings,",
              'even then it waits after every start until you click "Arm", which tells it to watch the computer, and confirm,',
              "every condition must be green at 3 checks in a row, and nothing new may have appeared in any session's record for at least 300 seconds,",
              "the computer goes off only when nobody has touched the mouse or the keyboard for 600 seconds, so it won't go off while you work,",
              "before a shutdown there is a 90-second countdown with a Cancel button, and after a cancel a 60-second break,",
              'when the program can\'t read the records, the computer stays on: "I can\'t see anything" is not "everything is done",',
              "you can name other programs, for example a video editor, and while they run the computer won't go off.",
            ],
          },
          { t: "h2", id: "install", text: "Install" },
          {
            t: "p",
            text: "You need Claude Code and a computer with Windows or [Linux](/slowniczek/linux?lang=en), a free system used instead of Windows. It doesn't work on a Mac. On Windows, download it from [the program's page on GitHub](https://github.com/kamiljan11/claude-autoshutdown/releases), a site where programmers share their programs, and open the downloaded file. The first time, Windows warns that it doesn't know the author, because the file has no digital signature to confirm it. So download it only from that page. Instructions for Linux are [in the program's description](https://github.com/kamiljan11/claude-autoshutdown#readme). An ordinary account on the computer is enough to run it, without special permissions.",
          },
          { t: "h2", id: "limits", text: "What it doesn't do" },
          {
            t: "list",
            items: [
              "When Claude is waiting for your permission, for example to delete a file, the program takes the work as still going on and won't switch the computer off. That is on purpose: you may be about to answer.",
              "If you stop Claude halfway through a job with the Esc key and walk away, the program still thinks the work goes on and won't switch the computer off.",
              "It knows nothing about work in other programs, for example a film that is being saved. The name of such a program has to be added in the settings.",
            ],
          },
          {
            t: "p",
            text: "The program is free. Its [code](/slowniczek/kod-zrodlowy?lang=en), the text it was made from, can be read and changed by anyone on [the program's page](https://github.com/kamiljan11/claude-autoshutdown). The description on that page lists all the safeguards and measurements I write about here.",
          },
        ],
      },
    },
  },
];

export function findPost(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug);
}
