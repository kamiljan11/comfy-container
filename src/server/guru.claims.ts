/**
 * What a thought of the guru may never say (THOUGHT in guru.prompt.ts): that research shows it, figures nobody
 * gave, and what Kamil would think. Read in plain letters. That science has NOT shown something, or cannot, is
 * a modest sentence and stays. Pure.
 */
import { plainWords } from "../lib/guru/words";

/** Between the one who found and what they found: up to four words, none of which takes it back. */
const GAP = String.raw`(?:(?!(?:not|cannot|can|can't|could|may|might|will|would|never|hardly|nor|doesn't|don't|hasn't|haven't|didn't|isn't|won't|nie|nigdy|moze|moga)\b)[\w'-]+,? ){0,4}`;

const WHO = String.raw`(?:stud(?:y|ies)|research(?:ers?)?|scientists?|science|neuroscien\w+|experiments?|clinical trials?|evidence|statistics|surveys?|data|experts?|psychologists?)`;
const FOUND = String.raw`(?:shows?|showed|shown|proves?|proved|proven|suggests?|suggested|finds?|found|indicates?|indicated|confirms?|confirmed|demonstrates?|demonstrated|reveals?|revealed|reports?|reported|discovers?|discovered|establish(?:es|ed)|says?|said|tells?|told|agrees?|links?|linked|supports?|supported|believes?)`;
const RESEARCH = new RegExp(
  [
    String.raw`(?<!\b(?:no|neither|nor|not) )\b${WHO} ${GAP}${FOUND}\b(?! (?:nothing|no|little)\b)`,
    String.raw`\baccording to (?:[\w'-]+ ){0,4}${WHO}\b`,
    String.raw`(?<!\b(?:not|never|cannot|can't|nor)(?: \w+)? )\b(?:shown|proven|proved|confirmed|supported|backed|demonstrated|established)(?: [\w'-]+){0,3} (?:by|in|through) (?:[\w'-]+ ){0,3}${WHO}\b`,
    String.raw`(?<!\b(?:not|never|nor)(?: \w+)? )\b(?:scientifically|clinically) (?:proven|proved|shown|confirmed|tested)\b`,
    String.raw`\bit (?:has been|is|was) (?:well |long |often )?(?:shown|proven|proved|demonstrated)\b`,
    String.raw`\bin (?:(?!the )[\w'-]+ ){0,3}(?:studies|clinical trials|experiments)\b`,
    String.raw`\bin (?:a|one|another) (?:[\w-]+ ){0,2}(?:study|experiment)\b(?! of\b)`,
    String.raw`\bthere (?:is|are) (?:(?!no |little )[\w-]+ ){0,3}(?:evidence|research|studies)\b`,
    String.raw`\b(?:research|science|evidence)-(?:backed|based)\b`,
  ].join("|"),
);

/** "Badanie siebie" is looking inwards, and "nauka Buddy" a teaching: neither is research. */
const INWARD = String.raw`(?! (?:siebie|wlasn\w+|swo\w+|samego|samej|ego|umyslu|wnetrz\w+)\b)`;
const KTO = String.raw`(?:badani(?:a|e|ach|ami|om|u)|badan|naukow(?:cy|iec|cow|com|cami)|badacz(?:e|y|om|ka|ki)?|neuronauk\w*|neurobiolog\w*|eksperyment(?:y|ow|ach)?|statystyki|eksperci|psycholodzy|psychologowie|(?:dane|dowody) naukowe)\b${INWARD}`;
const ODKRYLI = String.raw`(?:pokaz\w+|wykaz\w+|dowodz\w+|dowiod\w+|dowied\w+|udowadnia\w*|udowodni\w+|potwierdz\w+|sugeruj\w+|wskazuj\w+|odkry\w+|stwierdz\w+|ustali\w+|ujawni\w+|zauwazy\w+|powiazal\w+)`;
const MOWIA = String.raw`(?:${ODKRYLI}|twierdz\w+|mowi\w*|donosz\w+|znalezli|lacza|zgadzaj\w+|przekonuj\w+|uwazaj\w+|sadza)`;
const BADANIA = new RegExp(
  [
    String.raw`(?<!\b(?:zadne|zaden|ani|nie) )\b${KTO} ${GAP}${MOWIA}\b(?! nic\b)`,
    String.raw`(?<!\bnie )\b${ODKRYLI}(?: (?!nie )\w+){0,3} (?:badani[ae]|naukowcy|badacze|eksperymenty|eksperci)\b${INWARD}`,
    String.raw`\b(?:wedlug|zdaniem) (?:\w+ ){0,3}(?:badan|naukowcow|badaczy|ekspertow)\b${INWARD}`,
    String.raw`\bz (?:\w+ ){0,3}badan (?:\w+ ){0,2}wynika|\bwynika (?:to )?z (?:\w+ ){0,3}badan\b`,
    String.raw`(?<!\bnie (?:zostalo |jest )?)\bnaukowo (?:udowodni|potwierdz|dowied)\w+`,
    String.raw`(?<!\bnie (?:zostalo |jest )?)\b(?:udowodnion|potwierdzon|dowiedzion)\w+ (?:to )?(?:naukowo|przez (?:\w+ )?(?:nauke|naukowcow|badania))\b`,
    String.raw`(?<!\bnie )\b(?:udowodniono|wykazano|dowiedziono)\b`,
    String.raw`\bw (?:\w+ ){0,3}badaniach\b${INWARD}|\bw (?:jednym|pewnym|innym) (?:\w+ )?badaniu\b`,
    String.raw`(?<!\b(?:ani|zadna) )\bnauka (?:(?:juz|tez|dzis|dawno|wspolczesna|od dawna|wielokrotnie|takze|sama) ){0,2}${MOWIA}\b(?! nic\b)`,
    String.raw`(?<!\bnie )\b(?:${ODKRYLI}|mowi)(?: to)? (?:juz |dzis )?(?:wspolczesna )?nauka(?=[,.;:!?]|$)`,
    String.raw`\bwedlug (?:wspolczesnej |dzisiejszej )?nauki(?=,| (?:modlitw|medytac|dusz|swiadomosc|umysl|to|jest|czlowiek)\w*)`,
  ].join("|"),
);

/** Kamil and the author are one person, and nobody speaks for him. */
const THINKS = String.raw`(?:say|answer|think|agree|believe|see|tell|reply|call|put|argue|respond|want|disagree)`;
const HIS_MIND = new RegExp(
  [
    String.raw`\b(?:kamil(?: jan)?|(?:the|this) author) (?:[\w'-]+ ){0,3}(?:thinks|believes|feels|agrees)\b`,
    String.raw`\b(?:kamil(?: jan)?|(?:the|this) author)(?: [\w'-]+){0,3}(?: would| might| could| may| will|'d)(?: [\w'-]+){0,3} ${THINKS}\b`,
    String.raw`\b(?:kamil(?: jan)?|the author),? [^.!?]{0,60}\bhe(?: would| might|'d)(?: \w+){0,2} ${THINKS}\b`,
    String.raw`\bthe author (?:took|borrowed)\b|\bautor (?:zaczerpnal|wzial|zapozyczyl)\b`,
    String.raw`\b(?:kamil(?: jan)?|autor) (?:\w+ ){0,3}(?:mysli|uwaza|sadzi|wierzy)\b`,
    String.raw`\b(?:kamil(?: jan)?|autor) (?:\w+ ){0,4}(?:\w+lby|by (?:\w+ ){0,3}\w+l)\b`,
    String.raw`\bkamil\w*,? [^.!?]{0,60}\b\w+lby\b`,
    String.raw`\b(?:zdaniem (?:kamila|autora)|wedlug kamila)\b`,
  ].join("|"),
);

/** Years, percentages, page numbers. */
const FIGURES = /\b1\d{3}\b|\b20\d\d\b|\b\d+(?:[.,]\d+)? ?%/g;

/** Whether a sentence of a thought claims nothing it cannot know. `known`: where a figure may come from. */
export function isModest(sentence: string, known: string[]): boolean {
  const words = plainWords(sentence);
  return (
    ![RESEARCH, BADANIA, HIS_MIND].some((claim) => claim.test(words)) &&
    (sentence.match(FIGURES) ?? []).every((f) => known.some((text) => text.includes(f)))
  );
}
