import type { Lang } from "../../i18n";

const LOCALE: Record<Lang, string> = { pl: "pl-PL", en: "en-GB" };
const DAY_WORD: Record<Lang, [today: string, tomorrow: string]> = {
  pl: ["dziś o", "jutro o"],
  en: ["today at", "tomorrow at"],
};

/** "jutro o 01:00": a moment less than a day away, on the clock of the reader. The day of the counters ends
 *  at midnight UTC, which in New York is still this evening. Pure, `timeZone` only for tests. */
export function whenAgain(at: number, now: number, lang: Lang, timeZone?: string): string {
  const day = (t: number) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(t);
  const hour = new Intl.DateTimeFormat(LOCALE[lang], {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(at);
  return `${DAY_WORD[lang][day(at) === day(now) ? 0 : 1]} ${hour}`;
}
