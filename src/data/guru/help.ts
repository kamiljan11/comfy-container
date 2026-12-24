import type { Lang } from "../../i18n";

/**
 * Help lines, shown instead of an answer when somebody writes about suicide, violence or a mental crisis.
 * Every number and its hours were read on the page of the organisation itself on HELP_CHECKED; `source`
 * is that page. 116 123 is the exception: its page did not open for us, so its hours are not stated.
 * 988 in the USA: https://988lifeline.org/. docs/RUNBOOK.md says when to look again.
 */
export const HELP_CHECKED = "2026-12-24";

export interface HelpLine {
  /** As it is dialled; "" when the help is a web page. */
  tel: string;
  shown: string;
  href?: string;
  who: Record<Lang, string>;
  source: string;
}

export interface HelpCountry {
  id: "pl" | "is" | "other";
  name: Record<Lang, string>;
  lines: HelpLine[];
}

export const HELP: HelpCountry[] = [
  {
    id: "pl",
    name: { pl: "Polska", en: "Poland" },
    lines: [
      {
        tel: "112",
        shown: "112",
        who: { pl: "zagrożenie życia", en: "life in danger" },
        source: "https://digital-strategy.ec.europa.eu/en/policies/112",
      },
      {
        tel: "800702222",
        shown: "800 70 2222",
        who: {
          pl: "Centrum Wsparcia, dorośli w kryzysie psychicznym: całą dobę, bezpłatnie",
          en: "Support Centre for adults in a mental crisis: day and night, free",
        },
        source: "https://centrumwsparcia.pl/",
      },
      {
        tel: "116123",
        shown: "116 123",
        who: {
          pl: "telefon dla dorosłych w kryzysie emocjonalnym, bezpłatnie",
          en: "line for adults in an emotional crisis, free",
        },
        source: "https://116sos.pl/",
      },
      {
        tel: "116111",
        shown: "116 111",
        who: {
          pl: "dzieci i młodzież: całą dobę, bezpłatnie",
          en: "children and teenagers: day and night, free",
        },
        source: "https://116111.pl/",
      },
      {
        tel: "800120002",
        shown: "800 120 002",
        who: {
          pl: "Niebieska Linia, przemoc w domu: całą dobę, bezpłatnie",
          en: "Blue Line, violence at home: day and night, free",
        },
        source: "https://www.niebieskalinia.org/",
      },
    ],
  },
  {
    id: "is",
    name: { pl: "Islandia", en: "Iceland" },
    lines: [
      {
        tel: "112",
        shown: "112",
        who: {
          pl: "zagrożenie życia; także czat na 112.is",
          en: "life in danger; also a chat on 112.is",
        },
        source: "https://www.112.is/en",
      },
      {
        tel: "1717",
        shown: "1717",
        who: {
          pl: "telefon i czat Czerwonego Krzyża: całą dobę, bezpłatnie",
          en: "Red Cross line and chat: day and night, free",
        },
        source:
          "https://www.raudikrossinn.is/verkefni/innanlandsverkefni/heilbrigdi-og-velferd/hjalparsiminn-1717-og-netspjallid/",
      },
      {
        tel: "1799",
        shown: "1799",
        who: {
          pl: "Píeta, myśli samobójcze: całą dobę",
          en: "Píeta, thoughts of suicide: day and night",
        },
        source: "https://pieta.is/",
      },
      {
        tel: "5611205",
        shown: "561 1205",
        who: {
          pl: "Kvennaathvarf, schronisko dla kobiet, które doznają przemocy",
          en: "Kvennaathvarf, shelter for women who face violence",
        },
        source: "https://kvennaathvarf.is/en/",
      },
    ],
  },
  {
    id: "other",
    name: { pl: "Inne kraje", en: "Other countries" },
    lines: [
      {
        tel: "",
        shown: "findahelpline.com",
        href: "https://findahelpline.com/",
        who: {
          pl: "bezpłatne telefony i czaty w ponad 175 krajach",
          en: "free lines and chats in over 175 countries",
        },
        source: "https://findahelpline.com/",
      },
    ],
  },
];

export const HELP_TEXT: Record<Lang, { title: string; lead: string[]; after: string }> = {
  pl: {
    title: "Tu potrzebny jest człowiek, nie książka",
    lead: [
      "To, co piszesz, brzmi poważnie. Jestem programem i nie umiem Ci w tym pomóc tak, jak pomoże żywy człowiek.",
      "Jeśli Ty albo ktoś obok jest w niebezpieczeństwie, zadzwoń teraz pod 112. Jeśli możesz, nie zostawaj w tym w samotności: zadzwoń do kogoś bliskiego albo pod jeden z tych numerów.",
    ],
    after: "Nie musisz wiedzieć, co powiedzieć. Wystarczy: „jest mi bardzo źle”.",
  },
  en: {
    title: "This needs a person, not a book",
    lead: [
      "What you write sounds serious. I am a program, and I cannot help you with this the way a living person can.",
      "If you or somebody near you is in danger, call 112 now (in the USA 911, and 988 for a crisis). If you can, do not stay alone with it: call somebody close, or one of these numbers.",
    ],
    after: "You do not need to know what to say. “I am in a very bad place” is enough.",
  },
};
