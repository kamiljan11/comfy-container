import type { Lang } from "../i18n";

/**
 * The words of the "one day" section (src/components/WorkDay.tsx). The figures come from
 * src/data/workday.json; a lane or a published change without words here fails workday.test.ts.
 * A new day: docs/WORKDAY.md.
 */

export type WorkDayCopy = {
  label: string;
  title: string;
  lead: string;
  /** The name of the clock for a screen reader. */
  slider: string;
  play: string;
  pause: string;
  now: { conversations: string; agents: string; stopped: string; owner: string };
  /** One sentence for a screen reader, with the same figures. */
  sentence: (n: {
    time: string;
    conversations: number;
    agents: number;
    stopped: number;
    /** Missing when the figures keep the owner's hours private. */
    owner?: number;
  }) => string;
  ownerRow: string;
  stoppedRow: string;
  lanes: Record<string, string>;
  whole: { agents: string; owner: string; stopped: string; published: string };
  note: (shorter: number) => string;
  resultsTitle: string;
  results: { pr: number; text: string; href: string }[];
  ways: { who: string; text: string; href: string }[];
};

export const WORKDAY_COPY: Record<Lang, WorkDayCopy> = {
  en: {
    label: "One working day",
    title: "One day, eight conversations with Claude, one laptop",
    lead: "This was Wednesday, 23 December 2026. I write and decide, the conversations hand work out to agents, and automatic checks stop what looks like a mistake. Drag the clock across the chart to see what was going on.",
    slider: "Time of day",
    play: "Play the day",
    pause: "Pause",
    now: {
      conversations: "conversations in this hour",
      agents: "agents at work",
      stopped: "stopped by checks",
      owner: "messages from me",
    },
    sentence: (n) =>
      `${n.time}. Conversations in this hour: ${n.conversations}. Agents at work: ${n.agents}. Stopped by checks: ${n.stopped}.${n.owner === undefined ? "" : ` Messages from me: ${n.owner}.`}`,
    ownerRow: "My messages",
    stoppedRow: "Stopped by checks",
    lanes: {
      "short-films": "Short films: scenes and captions",
      dictionary: "The AI dictionary on this site",
      "lesson-films": "Coordinating the films",
      presenter: "Films with my cloned voice",
      laptop: "Laptop review and repairs",
      "screen-recorder": "A tool that records the screen",
      "course-text": "Text of the Claude course",
      "platform-plan": "Technical plan of a new project",
    },
    whole: {
      agents: "tasks handed to agents",
      owner: "messages from me",
      stopped: "times a check said stop",
      published: "changes published on this site",
    },
    note: (shorter) =>
      `Counted from the logs Claude Code keeps on my laptop, in Icelandic time: agents and stops every ten minutes, conversations by the hour. Every stop counts, false alarms included. An agent is a helper that gets one task and hands back the result. ${String(shorter)} shorter conversations are not drawn.`,
    resultsTitle: "Published here that day, open and check",
    results: [
      { pr: 193, text: "The AI dictionary got an English version", href: "/slowniczek" },
      {
        pr: 194,
        text: "The map of words started to move like a graph of notes",
        href: "/slowniczek/mapa",
      },
      { pr: 199, text: "Course lessons described with questions", href: "/kurs" },
      {
        pr: 200,
        text: "Weak prompts rewritten the way people type them",
        href: "/slowniczek/prompt",
      },
    ],
    ways: [
      { who: "Hiring an AI engineer?", text: "See how the checks work", href: "/claude" },
      { who: "Work to automate at your company?", text: "Show me your process", href: "/kontakt" },
      { who: "Want to work like this yourself?", text: "See the Claude course", href: "/kurs" },
    ],
  },
  pl: {
    label: "Jeden dzień pracy",
    title: "Jeden dzień, osiem rozmów z Claude'em, jeden laptop",
    lead: "Tak wyglądała środa, 23 grudnia 2026. Ja piszę i decyduję, rozmowy rozdzielają pracę między agentów, a automatyczne kontrole zatrzymują to, co wygląda na błąd. Przesuń zegar po wykresie i zobacz, co się wtedy działo.",
    slider: "Godzina",
    play: "Odtwórz dzień",
    pause: "Zatrzymaj",
    now: {
      conversations: "rozmowy w tej godzinie",
      agents: "agenci przy pracy",
      stopped: "zatrzymane przez kontrole",
      owner: "moje wiadomości",
    },
    sentence: (n) =>
      `${n.time}. Rozmowy w tej godzinie: ${n.conversations}. Agenci przy pracy: ${n.agents}. Zatrzymane przez kontrole: ${n.stopped}.${n.owner === undefined ? "" : ` Moje wiadomości: ${n.owner}.`}`,
    ownerRow: "Moje wiadomości",
    stoppedRow: "Zatrzymane przez kontrole",
    lanes: {
      "short-films": "Krótkie filmy: sceny i napisy",
      dictionary: "Słowniczek AI na tej stronie",
      "lesson-films": "Koordynacja filmów",
      presenter: "Filmy z moim klonem głosu",
      laptop: "Przegląd i naprawy laptopa",
      "screen-recorder": "Narzędzie, które nagrywa ekran",
      "course-text": "Teksty kursu Claude",
      "platform-plan": "Plan techniczny nowego projektu",
    },
    whole: {
      agents: "zadań dla agentów",
      owner: "moich wiadomości",
      stopped: "razy kontrola powiedziała stop",
      published: "zmian opublikowanych na tej stronie",
    },
    note: (shorter) =>
      `Policzone z dzienników, które Claude Code prowadzi na moim laptopie, według czasu islandzkiego: agenci i zatrzymania co dziesięć minut, rozmowy co godzinę. Liczy się każde zatrzymanie, także fałszywy alarm. Agent to pomocnik, który dostaje jedno zadanie i oddaje wynik. Krótsze rozmowy, których tu nie narysowałem: ${String(shorter)}.`,
    resultsTitle: "Opublikowane tu tego dnia, otwórz i sprawdź",
    results: [
      { pr: 193, text: "Słowniczek AI dostał wersję angielską", href: "/slowniczek" },
      {
        pr: 194,
        text: "Mapa słów zaczęła się ruszać jak graf notatek",
        href: "/slowniczek/mapa",
      },
      { pr: 199, text: "Lekcje kursu opisane pytaniami", href: "/kurs" },
      {
        pr: 200,
        text: "Słabe prompty przepisane tak, jak ludzie naprawdę piszą",
        href: "/slowniczek/prompt",
      },
    ],
    ways: [
      { who: "Szukasz inżyniera AI?", text: "Zobacz, jak działają kontrole", href: "/claude" },
      {
        who: "Masz w firmie coś do zautomatyzowania?",
        text: "Pokaż mi swój proces",
        href: "/kontakt",
      },
      { who: "Chcesz sam tak pracować?", text: "Zobacz kurs Claude", href: "/kurs" },
    ],
  },
};
