import type { ToolId } from "../data/projects";
import type { Lang } from "../i18n";

/**
 * The words around the projects on the homepage (src/components/HomeWork.tsx). What a project does is
 * in src/i18n.ts under its id, its year and links are in src/data/projects.json.
 */

type Shot = { src: string; alt: string };

export type HomeWorkCopy = {
  label: string;
  title: string;
  lead: string;
  systems: { title: string; note: string; all: string };
  tools: { title: string; note: string; swipe: string };
  /** Names in this language; the data keeps the English ones. */
  names: Record<string, string>;
  /** What the first link of a tool does. */
  open: Record<ToolId, string>;
  code: string;
  caseStudy: string;
  shots: Record<ToolId, Shot>;
  /** Public code that has no card of its own, by project id. */
  more: { title: string; items: Record<string, string>; all: string };
};

export const HOME_WORK: Record<Lang, HomeWorkCopy> = {
  en: {
    label: "What I have built",
    title: "Eight projects you can check",
    lead: "Four are systems that carry the work: three in companies, one on this page. Four are public tools, free to open and use.",
    systems: {
      title: "Systems for companies",
      note: "Each has a write-up: the problem, the decisions, what did not work.",
      all: "All 25 case studies",
    },
    tools: {
      title: "Tools for everybody",
      note: "Three have open code, the dictionary opens straight away.",
      swipe: "Swipe",
    },
    names: {},
    open: {
      "higher-mind": "See how it works",
      "ai-dictionary": "Open the dictionary",
      "waiting-for-you": "Install it from GitHub",
      "claude-autoshutdown": "Read how it works",
    },
    code: "Code on GitHub",
    caseStudy: "How it was made",
    shots: {
      "higher-mind": {
        src: "/work/higher-mind-en.webp",
        alt: "Diagram: Kamil at the top, Claude Code and Claude Desktop below, then the gates that every project has to pass",
      },
      "ai-dictionary": {
        src: "/work/dictionary-en.webp",
        alt: "The map of the dictionary: entries as points on rings, with names such as AI model, API and hallucination",
      },
      "waiting-for-you": {
        src: "/work/waiting-for-you-en.webp",
        alt: "A card in the panel asks whether a bakery site should show prices and gives two answers",
      },
      "claude-autoshutdown": {
        src: "/work/claude-autoshutdown-en.webp",
        alt: "The program's window: two sessions at work, two idle, and the list of conditions for turning the computer off",
      },
    },
    more: {
      title: "More public code",
      items: {
        "video-pipeline": "edits my videos",
        worktime: "counts the hours of people and AI agents",
        "recording-studio": "a teleprompter that listens",
        "resource-advisor": "shows what slows a Linux computer down",
        "articles-redactor": "helps write how-to articles with every fact checked",
      },
      all: "Everything on GitHub",
    },
  },
  pl: {
    label: "Co zbudowałem",
    title: "Osiem projektów, które możesz sprawdzić",
    lead: "Cztery to systemy, które wykonują pracę: trzy w firmach, jeden na tej stronie. Cztery to publiczne narzędzia: otwórz i używaj za darmo.",
    systems: {
      title: "Systemy dla firm",
      note: "Każdy ma opis: problem, decyzje i to, co nie wyszło.",
      all: "Wszystkie 25 realizacji",
    },
    tools: {
      title: "Narzędzia dla każdego",
      note: "Trzy mają otwarty kod, a słowniczek otwierasz od razu.",
      swipe: "Przesuń",
    },
    names: {
      "site-chat": "Czat na tej stronie",
      "ai-dictionary": "Słowniczek AI",
    },
    open: {
      "higher-mind": "Zobacz, jak działa",
      "ai-dictionary": "Otwórz słowniczek",
      "waiting-for-you": "Zainstaluj z GitHuba",
      "claude-autoshutdown": "Przeczytaj, jak działa",
    },
    code: "Kod na GitHubie",
    caseStudy: "Jak powstał",
    shots: {
      "higher-mind": {
        src: "/work/higher-mind-pl.webp",
        alt: "Schemat: na górze Kamil, niżej Claude Code i Claude Desktop, a pod nimi bramki, przez które przechodzi każdy projekt",
      },
      "ai-dictionary": {
        src: "/work/dictionary-pl.webp",
        alt: "Mapa słowniczka: hasła jako punkty na okręgach, z nazwami takimi jak model AI, API i halucynacja",
      },
      "waiting-for-you": {
        src: "/work/waiting-for-you-pl.webp",
        alt: "Karta w panelu pyta, czy strona piekarni ma pokazywać ceny, i podaje dwie odpowiedzi",
      },
      "claude-autoshutdown": {
        src: "/work/claude-autoshutdown-pl.webp",
        alt: "Okno programu: dwie sesje pracują, dwie czekają, niżej lista warunków wyłączenia komputera",
      },
    },
    more: {
      title: "Więcej publicznego kodu",
      items: {
        "video-pipeline": "montuje moje filmy",
        worktime: "liczy godziny ludzi i agentów AI",
        "recording-studio": "teleprompter, który słucha",
        "resource-advisor": "pokazuje, co spowalnia komputer z Linuksem",
        "articles-redactor": "pomaga pisać poradniki i sprawdza w nich każdy fakt",
      },
      all: "Wszystko na GitHubie",
    },
  },
};
