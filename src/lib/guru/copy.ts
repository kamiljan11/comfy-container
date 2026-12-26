import type { Lang } from "../../i18n";
import type { AnswerKind, Place, Quota } from "./types";

/** Words of the guru's window. What it says about the books comes from the server. */
export interface GuruCopy {
  ask: string;
  /** Next to the button on the pages of the books. */
  invite: string;
  who: string;
  close: string;
  field: string;
  hint: string;
  send: string;
  stop: string;
  privacy: string;
  privacyLink: string;
  /** Asked before the first question leaves the browser; changed words need a new CONSENT_WORDS. */
  consent: { title: string; text: string; yes: string; no: string; takeBack: string };
  thinking: string;
  /** After some seconds without a word. */
  stillThinking: string;
  starters: string[];
  startersInReader: string[];
  you: string;
  about: string;
  aboutThis: string;
  askAboutThis: string;
  drop: string;
  label: Record<AnswerKind, string>;
  off: string;
  care: string;
  places: string;
  sources: string;
  newTab: string;
  chapter: (p: Pick<Place, "number" | "title">) => string;
  edition: Record<Place["book"], string>;
  caution: string;
  /** `when` comes from whenAgain(). */
  pause: Record<"talk" | "answers" | "visitor" | "day", (when: string) => string>;
  /** The rule, before the first question. */
  daily: (n: number) => string;
  /** How many answers are left today, and when new ones come. */
  left: (n: number, when: string) => string;
  /** None is left; `when` comes from whenAgain(). The questions with ready answers stand below it. */
  noneLeft: Record<Quota["by"], (when: string) => string>;
  stopped: string;
  /** Asked before the talk is cleared, for good. */
  sure: Record<"clear" | "takeBack", { text: string; yes: string }>;
  keep: string;
  failed: string;
  /** The same after some of the answer could be read. */
  brokeOff: string;
  filtered: string;
  /** Above the answer to words that may be a cry for help. */
  maybe: string;
  again: string;
  clear: string;
  help: string;
  callUp: (number: string) => string;
}

const PL = new Intl.PluralRules("pl");
const POLISH_LEFT: Partial<Record<Intl.LDMLPluralRule, string>> & { many: string } = {
  one: "Zostało # pytanie",
  few: "Zostały # pytania",
  many: "Zostało # pytań",
};

export const GURU_COPY: Record<Lang, GuruCopy> = {
  pl: {
    ask: "Zapytaj Guru",
    invite: "Czat AI, który zna obie książki i mówi, który rozdział otworzyć.",
    who: "Jestem AI, nie Kamilem. Znam obie książki i źródła bliskie im myślą: powiem, który rozdział otworzyć, a gdy książka milczy, pomyślę razem z Tobą. Mogę się mylić, dlatego podaję miejsce w książce.",
    close: "Zamknij",
    field: "Twoje pytanie",
    hint: "O co chcesz zapytać?",
    send: "Zapytaj",
    stop: "Przerwij",
    privacy:
      "Pytanie trafia do modelu AI (Anthropic, USA). Strona nie zapisuje rozmowy, znika po odświeżeniu. Nie podawaj nazwisk ani danych o zdrowiu.",
    privacyLink: "Prywatność",
    consent: {
      title: "Zanim zapytasz",
      text: "Pytania do Guru mogą mówić coś o Twojej wierze albo zdrowiu, a takie dane prawo chroni szczególnie. Dlatego potrzebna jest Twoja zgoda: pytania i ostatnie wypowiedzi tej rozmowy trafią do modelu AI firmy Anthropic w USA, który pisze odpowiedzi. Strona ich nie zapisuje. Anthropic usuwa je do 30 dni, a dłużej trzyma tylko to, co narusza jego zasady albo czego wymaga prawo. Zgodę cofniesz w tym oknie jednym kliknięciem.",
      yes: "Zgadzam się, zapytaj",
      no: "Nie teraz",
      takeBack: "Cofnij zgodę",
    },
    thinking: "Szukam w książce…",
    stillThinking: "Szukam dalej, to trwa dłużej niż zwykle…",
    starters: [
      "Od czego zacząć, jeśli mam 10 minut dziennie?",
      "Skąd według książki bierze się cierpienie?",
      "Czym jest mikrouważność?",
    ],
    startersInReader: ["Wyjaśnij ten rozdział prostymi słowami", "Jak mogę to dziś wypróbować?"],
    you: "Twoje pytanie:",
    about: "O fragmencie",
    aboutThis: "Pytaj o akapit, który czytasz",
    askAboutThis: "Zapytaj Guru o ten fragment",
    drop: "Nie pytaj o ten fragment",
    label: {
      book: "Z książki",
      beside: "Tego w książce nie ma. Bliska jej myśl z innego źródła:",
      both: "Częściowo z książki, częściowo z innego źródła:",
      thought: "Domysł Guru, nie z książki. Opiera się na tym, co w niej jest:",
      unknown: "Tego nie wiem",
      care: "To pytanie do specjalisty",
      unplaced: "Bez wskazania miejsca w książce, więc traktuj ostrożnie",
      off: "",
    },
    off: "Jestem tu tylko od dwóch książek Kamila i myśli, które stoją blisko nich. Zapytaj na przykład o cierpienie, medytację albo codzienną praktykę. Jestem AI i nie mówię w imieniu Kamila; do niego napiszesz na hello@kamiljan.com.",
    care: "Nie daję porad lekarskich, prawnych ani finansowych. Z taką decyzją idź do lekarza, prawnika albo doradcy.",
    places: "Miejsca w książce",
    sources: "Spoza książki",
    newTab: "(nowa karta)",
    chapter: (p) => (p.number === null ? p.title : `${p.number}. ${p.title}`),
    edition: { short: "wersja skrócona", full: "pełny przewodnik" },
    caution: "Ostrożnie.",
    daily: (n) => `Możesz zadać ${n} pytań dziennie.`,
    left: (n, when) =>
      `${(POLISH_LEFT[PL.select(n)] ?? POLISH_LEFT.many).replace("#", String(n))} na dziś, nowe ${when}.`,
    noneLeft: {
      reader: (when) =>
        `Na dziś to już wszystkie Twoje pytania. Następne możesz zadać ${when}. Książka jest otwarta przez cały czas, a na te pytania odpowiadam zawsze:`,
      network: (when) =>
        `Z tej sieci zadano dziś już dużo pytań. Domownicy, biuro albo telefony jednego operatora liczą się tu razem. Następne możesz zadać ${when}. Książka jest otwarta przez cały czas, a na te pytania odpowiadam zawsze:`,
    },
    stopped: "Przerwane, zanim skończyłem.",
    sure: {
      clear: { text: "Wyczyścić rozmowę? Nie da się jej przywrócić.", yes: "Tak, wyczyść" },
      takeBack: {
        text: "Cofnąć zgodę? Ta rozmowa zniknie, a przed następnym pytaniem zapytam o zgodę jeszcze raz.",
        yes: "Tak, cofnij",
      },
    },
    keep: "Zostaw",
    pause: {
      answers: (when) => `To pytanie musi poczekać. Zadać je możesz ${when}.`,
      talk: () => "Ta rozmowa jest już długa. Wyślij to pytanie jeszcze raz, a zaczniemy od nowa.",
      visitor: (when) =>
        `Dużo pytań naraz przyszło od Ciebie albo z Twojej sieci. Następne możesz zadać ${when}. Książka jest otwarta cały czas.`,
      day: (when) =>
        `Zabrakło mi odpowiedzi dla wszystkich czytelników. Następne pytanie możesz zadać ${when}, a obie książki są do czytania przez cały czas.`,
    },
    failed: "Nie udało mi się odpowiedzieć. Spróbuj za chwilę; książka działa dalej.",
    brokeOff: "Tu odpowiedź się urwała. Spróbuj jeszcze raz za chwilę; książka działa dalej.",
    filtered: "Na to pytanie nie odpowiem.",
    maybe:
      "Jeśli piszesz o sobie albo o kimś bliskim i jest teraz ciężko, nie zostawaj z tym w samotności: zadzwoń pod jeden z numerów pod tą rozmową. Odbierze człowiek.",
    again: "Spróbuj jeszcze raz",
    clear: "Wyczyść rozmowę",
    help: "W kryzysie zadzwoń",
    callUp: (n) => `Zadzwoń pod ${n}`,
  },
  en: {
    ask: "Ask the Guru",
    invite: "An AI chat that knows both books and tells you which chapter to open.",
    who: "I am an AI, not Kamil. I know both books and sources close to them in thought: I tell you which chapter to open, and where the book is silent I think along with you. I can be wrong, so I name the place in the book.",
    close: "Close",
    field: "Your question",
    hint: "What would you like to ask?",
    send: "Ask",
    stop: "Stop",
    privacy:
      "Your question goes to an AI model (Anthropic, USA). This site does not store the talk, a reload clears it. Leave out names and health data.",
    privacyLink: "Privacy",
    consent: {
      title: "Before you ask",
      text: "Questions to the Guru can say something about your faith or your health, and the law protects such data in a special way. That is why your consent is needed: your questions and the last few turns of this talk go to an AI model of Anthropic in the USA, which writes the answers. This site does not store them. Anthropic deletes them within 30 days and keeps longer only what breaks its rules or what the law requires. You can take your consent back in this window with one click.",
      yes: "I agree, ask",
      no: "Not now",
      takeBack: "Take back my consent",
    },
    thinking: "Looking in the book…",
    stillThinking: "Still looking, this takes longer than usual…",
    starters: [
      "Where do I start with 10 minutes a day?",
      "Where does suffering come from, according to the book?",
      "What is micro-awareness?",
    ],
    startersInReader: ["Explain this chapter in simple words", "How can I try this today?"],
    you: "Your question:",
    about: "About the passage",
    aboutThis: "Ask about the paragraph you are reading",
    askAboutThis: "Ask the Guru about this passage",
    drop: "Do not ask about this passage",
    label: {
      book: "From the book",
      beside: "This is not in the book. A thought close to it, from another source:",
      both: "Partly from the book, partly from another source:",
      thought: "The Guru’s own thought, not the book. It builds on what stands there:",
      unknown: "I do not know this",
      care: "This is a question for a professional",
      unplaced: "No place in the book named, so take it with care",
      off: "",
    },
    off: "I am here only for Kamil's two books and thoughts that stand close to them. Ask me about suffering, meditation or daily practice, for example. I am an AI and do not speak for Kamil; you can write to him at hello@kamiljan.com.",
    care: "I give no medical, legal or money advice. Take a decision like this to a doctor, a lawyer or an adviser.",
    places: "Places in the book",
    sources: "Outside the book",
    newTab: "(new tab)",
    chapter: (p) => (p.number === null ? p.title : `${p.number}. ${p.title}`),
    edition: { short: "short version", full: "complete guidebook" },
    caution: "Take care.",
    daily: (n) => `You can ask ${n} questions a day.`,
    left: (n, when) => `${n} ${n === 1 ? "question" : "questions"} left today, new ones ${when}.`,
    noneLeft: {
      reader: (when) =>
        `Those were all your questions for today. You can ask the next ones ${when}. The book stays open all the time, and these questions I always answer:`,
      network: (when) =>
        `Many questions have come from this network today already. A home, an office or the phones of one operator count together here. You can ask the next ones ${when}. The book stays open all the time, and these questions I always answer:`,
    },
    stopped: "Stopped before I was done.",
    sure: {
      clear: { text: "Clear the talk? It cannot be brought back.", yes: "Yes, clear it" },
      takeBack: {
        text: "Take back your consent? This talk goes away, and I will ask for consent again before the next question.",
        yes: "Yes, take it back",
      },
    },
    keep: "Keep it",
    pause: {
      answers: (when) => `This question has to wait. You can ask it ${when}.`,
      talk: () => "This talk has grown long. Send this question again and we start afresh.",
      visitor: (when) =>
        `Many questions came at once from you or from your network. You can ask the next one ${when}. The book is open all the time.`,
      day: (when) =>
        `I have run out of answers for all readers. You can ask the next question ${when}; both books stay open for reading.`,
    },
    failed: "I could not answer. Try again in a moment; the book works as before.",
    brokeOff: "Here the answer broke off. Try again in a moment; the book works as before.",
    filtered: "I will not answer this question.",
    maybe:
      "If this is about you or somebody close to you and it is hard right now, do not stay alone with it: call one of the numbers below this talk. A person will answer.",
    again: "Try again",
    clear: "Clear the talk",
    help: "In a crisis, call",
    callUp: (n) => `Call ${n}`,
  },
};
