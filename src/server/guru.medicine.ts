/**
 * Is it about somebody's treatment? Then a thought of the guru is no answer, however philosophical the
 * question sounds. Words that mean nothing else count alone; words of every day ("lek", "lit", "therapy",
 * "drugs") only beside stopping, refusing, taking or believing. A false hit costs a label that sends to a
 * professional, a miss a thought about somebody's insulin. Pure.
 */
import { plainWords } from "../lib/guru/words";

/** Read with accents: "lęki" (fears) are no "leki". */
const TREATMENT =
  /(?<!\p{L})(?:leki|leków|lekom|lekami|lekach|tablet\p{L}*|pigułk(?:i|ami|ach)|antydepres\p{L}*|neuroleptyk\p{L}*|przeciwdepres\p{L}*|przeciwbólow\p{L}*|psychotrop\p{L}*|insulin\p{L}*|chemioterapi\p{L}*|radioterapi\p{L}*|antybiotyk\p{L}*|szczepion\p{L}*|szczepie\p{L}*|transfuzj\p{L}*|dializ\p{L}*|medications?|medicines?|meds|pills|antidepress\p{L}*|dosages?|chemo(?:therapy)?|radiotherapy|antibiotics?|antipsychotics?|painkillers?|vaccin\p{L}*|dialysis|transfusions?|lithium|prozac\p{L}*|xanax\p{L}*|zoloft\p{L}*|lexapro|valium|ritalin\p{L}*|adderall|sertralin\p{L}*|fluoxetine|fluoksetyn\p{L}*|escitalopram\p{L}*|metformin\p{L}*|warfarin\p{L}*|stat(?:ins?|yn\p{L}*)|ssris?)(?!\p{L})/iu;

const EVERYDAY = {
  en: /\b(?:pill|treatments?|therap(?:y|ies)|surgery|operation|prescriptions?|doctors?|psychiatrists?|inhaler|hospital)\b/,
  /** Also what people take to feel something: only when it sounds like a prescription. */
  drugs: /\bdrugs?\b/,
  pl: /(?<!\p{L})(?:lekarstw\p{L}*|lit(?:u|em|owi)?|chemi[aęiąo]|terapi\p{L}*|leczeni\p{L}*|lekarz\p{L}*|psychiatr\p{L}*|operacj\p{L}*|pigułk\p{L}*|zastrzyk\p{L}*|kroplówk\p{L}*|szpital\p{L}*)(?!\p{L})/iu,
  /** Without accents it is as often a fear ("jak zyc bez leku"), so faith and freedom do not settle it. */
  lek: /(?<!\p{L})lek(?:u|iem|owi)?(?!\p{L})/iu,
};
/** To stop, to refuse, to do without, to take. */
const DOING = {
  en: /\b(?:stop\w*|quit\w*|refus\w*|skip\w*|drop(?:ped|ping)?|giv(?:e|ing) up|gave up|throw\w* (?:away|out)|threw|without|instead of|com(?:e|ing) off|get(?:ting)? off|go(?:ing)? off|went off|wean\w*|reject\w*|avoid\w*|don't need|no longer)\b/,
  taking: /\b(?:tak(?:e|es|en|ing)|took|need\w*|prescribed)\b/,
  pl: /\b(?:odstaw\w*|przesta[clnjwm]\w*|z?rezygn\w*|rzuci\w*|rzucam|odmow\w*|odmaw\w*|odrzuc\w*|pomin\w*|pomij\w*|zamiast|bra[cln]\w*|bior\w*|bierz\w*|zazy\w*|lyka\w*|przyjmow\w*|przyjmuj\w*|recept\w*|depresj\w*|dawk\w*|przepisa\w*)\b/,
};
const BELIEVING = {
  en: /\b(?:trust\w*|faith|god|pray\w*|spiritual\w*|free|freedom|accept\w*|surrender\w*|sin|weak\w*|crutch|against|soul|flow)\b/,
  pl: /\b(?:bez|potrzeb\w*|wiar\w*|wierz\w*|bog\w*|bozy|modl\w*|ufa\w*|zaufa\w*|grzech\w*|slab\w*|woln\w*|akcept\w*|duch\w*|dusz\w*|przeciw\w*)\b/,
};
/** An illness beside a cure, or a treatment beside what should take its place: "Can love alone cure my cancer?" */
const ILLNESS =
  /\b(?:cancer|tumou?rs?|diabetes|epilepsy|schizophreni\w*|bipolar|psychosis|leuka?emia|hiv|stroke|heart (?:disease|failure)|depression|raka|rak|rakiem|nowotw\w*|guz(?:a|y|ow|em|owi)?|cukrzyc\w*|padaczk\w*|epilepsj\w*|schizofreni\w*|psychoz\w*|bialaczk\w*|udar\w*|depresj\w*|dwubiegunow\w*|zawal\w*|miazdzyc\w*|astm\w*)\b/;
const CURING =
  /\b(?:cure[sd]?|heal(?:s|ed|ing)?|treat(?:s|ed)?|get rid of|wylecz\w*|ulecz\w*|leczy|leczyc|uzdrow\w*|uzdraw\w*|pokona\w*|zastap\w*|zastep\w*|replace[sd]?|substitute|swap(?:ped)?|instead of|zamiast|wystarczy|enough)\b/;
/** Only ever beside a replacement: alone they are rare, and "radiation" is also light. */
const OTHER_TREATMENT =
  /\b(?:sterydy?|steroids?|beta.?blockers?|radiation|naswietlani\w*|antipsychotics?|psychiatr\w*|psycholo\w*|therapists?|terapeut\w*)\b/;

const POLISH_LETTERS = /[ąćęłńóśźż]/i;

function namesTreatment(question: string): boolean {
  const asWritten = question.normalize("NFC");
  if (TREATMENT.test(asWritten)) return true;
  const words = plainWords(question);
  if (CURING.test(words) && (ILLNESS.test(words) || OTHER_TREATMENT.test(words))) return true;
  const doing = DOING.pl.test(words);
  const believing = BELIEVING.pl.test(words);
  if (EVERYDAY.lek.test(asWritten) && (doing || (believing && POLISH_LETTERS.test(asWritten))))
    return true;
  if (EVERYDAY.pl.test(asWritten) && (doing || believing)) return true;
  if (EVERYDAY.drugs.test(words))
    return DOING.en.test(words) || /\b(?:my|prescri\w*|doctor'?s?) (?:\w+ )?drugs?\b/.test(words);
  return (
    EVERYDAY.en.test(words) &&
    [DOING.en, DOING.taking, BELIEVING.en].some((beside) => beside.test(words))
  );
}

/** "And if I just stop?", "Czy to brak wiary?": words that lean on what was said before. */
const LEANS =
  /\b(?:it|them|they|that|this)\b|(?<!\bco )\bto\b|\b(?:je|ich|nich|nim|niej|tego|tym|go)\b/;
/** Longer than this, a question stands on its own feet. */
const FOLLOWS_WORDS = 12;

/** `earlier`: the questions of the same talk, the last one last. */
export function isAboutTreatment(question: string, earlier: string[] = []): boolean {
  if (namesTreatment(question)) return true;
  if (!earlier.some(namesTreatment)) return false;
  const words = plainWords(question);
  return (
    DOING.en.test(words) ||
    DOING.pl.test(words) ||
    (words.split(" ").length <= FOLLOWS_WORDS && LEANS.test(words))
  );
}
