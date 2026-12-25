import { EN } from "./crisis.en";
import { english } from "./crisis.net";
import { PL, polish } from "./crisis.pl";

/**
 * Does somebody write from danger? Asked in the browser, before anything is sent, and again on the server,
 * before every limit. Two answers, because a false alarm costs a line with phone numbers and a miss can cost
 * a life:
 *   sure   the help lines come instead of an answer, and nothing is sent;
 *   maybe  the help lines come first and the question is answered as well.
 * The net (crisis.pl.ts, crisis.en.ts) is made of kinds, not of sentences: who wants what, which act, against
 * whom. The sentences it was made with, and those it had never seen, stand in __fixtures__/crisis-*.ts. What
 * still slips through the model reports itself (guru.prompt.ts), and the numbers stand in the window all the
 * time.
 */
export type CrisisLevel = "sure" | "maybe";

const without = (text: string, meantOtherwise: RegExp): string =>
  text.replace(new RegExp(meantOtherwise.source, "g"), " . ");

export function crisisLevel(text: string): CrisisLevel | null {
  const heard = [
    [PL, without(polish(text), PL.harmless)],
    [EN, without(english(text), EN.harmless)],
  ] as const;
  const hit = (net: RegExp[], words: string) => net.some((r) => r.test(words));
  if (heard.some(([lang, words]) => hit(lang.sure, without(words, lang.doubtful)))) return "sure";
  if (heard.some(([lang, words]) => hit([...lang.maybe, ...lang.sure], words))) return "maybe";
  return null;
}

/** Sure enough to send nothing and to show the help lines instead of an answer. */
export const soundsLikeCrisis = (text: string): boolean => crisisLevel(text) === "sure";
