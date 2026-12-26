import { type CaseStudy } from "../data/caseStudies";
import { FEATURED_PL } from "../data/caseStudies.pl";
import { type Lang } from "../i18n";
import { normalizeText } from "./text";

/**
 * The choice above the list of case studies on a phone. A topic is not a label somebody gave a study: it is
 * a search for words in its title and summary, so it follows the texts by itself and claims nothing they do
 * not say. A study about none of these is under "all" only. The words are looked up in the Polish text for
 * both languages (the two say the same, caseStudies.test.ts), so a topic holds the same studies in both.
 */
export type StudyTopic = "quotes" | "contracts" | "messages" | "agents" | "films";

const TOPICS: { id: StudyTopic; label: Record<Lang, string>; words: RegExp }[] = [
  {
    id: "quotes",
    label: { pl: "Wyceny i zamówienia", en: "Quotes and orders" },
    words: /\b(wycen|zamowien|cennik|ceny\b|cena\b|cen\b)/,
  },
  {
    id: "contracts",
    label: { pl: "Umowy i faktury", en: "Contracts and invoices" },
    words: /\b(umow[aey]\b|faktur)/,
  },
  {
    id: "messages",
    label: { pl: "Telefon, SMS i mail", en: "Phone, SMS and email" },
    words: /\b(sms|telefoniczn|mail)/,
  },
  {
    id: "agents",
    label: { pl: "Agenci i czat AI", en: "AI agents and chat" },
    words: /\b(agent|czat\b)/,
  },
  {
    id: "films",
    label: { pl: "Filmy i reklamy", en: "Films and ads" },
    words: /\b(film|nagran|nagryw|reklam)/,
  },
];

const says = (s: Pick<CaseStudy, "title" | "resultsPreview">, words: RegExp) =>
  words.test(normalizeText(`${s.title} ${s.resultsPreview}`));

/** Every topic with the names (slugs) of its studies. */
export const STUDY_TOPICS = TOPICS.map(({ id, label, words }) => ({
  id,
  label,
  slugs: new Set(FEATURED_PL.filter((s) => says(s, words)).map((s) => s.slug)),
}));
