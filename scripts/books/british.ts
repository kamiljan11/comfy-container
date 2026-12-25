// One spelling in both books, the British one (Kamil Jan, 25.12.2026, point 9.14 of his list): the
// author wrote "behaviour" beside "behavior" and "practise" beside "practice" for the same verb. A rule
// and not a table, so that a new sentence is held to it as well. Nothing but the spelling of a word
// changes; the addresses of links stay as they are.

/** Endings that differ. In "size" and "prize" the "z" belongs to the stem: they are too short to match,
 *  and what is made from "size" is named. */
const IZE = /\b(?!(?:cap|down|over|re)siz)(\p{L}{3,})iz(e|ed|es|er|ing|able|ation|ations)\b/giu;
const YZE = /\b(\p{L}{3,})yz(e|ed|es|ing)\b/giu;

const WORDS: Record<string, string> = {
  afterward: "afterwards",
  aging: "ageing",
  artifact: "artefact",
  artifacts: "artefacts",
  behavior: "behaviour",
  behaviors: "behaviours",
  center: "centre",
  centered: "centred",
  color: "colour",
  colors: "colours",
  fiber: "fibre",
  fulfillment: "fulfilment",
  honor: "honour",
  honored: "honoured",
  practiced: "practised",
  practicing: "practising",
  programs: "programmes",
  toward: "towards",
};
const WORD = new RegExp(`\\b(?:${Object.keys(WORDS).join("|")})\\b`, "gi");

/** The verb is "to practise", the noun "a practice". With a capital the verb opens a sentence or a name
 *  ("Practise Micro-Awareness"); inside a sentence it stands behind one of these words. */
const VERB = [
  /(?<=^|[^\p{L}\s]\s*|\bto )Practice(?= )/gu,
  /(?<=\b(?:to|then|we|you|I|currently|also|intentionally) )practice\b/giu,
  /(?<=\b(?:and|you,|behaviour;) )practice(?= (?:active|breathwork|controlled|cultivating)\b)/gu,
  /(?<=\bTO )PRACTICE\b/gu,
];

const like = (model: string, word: string) =>
  model === model.toUpperCase()
    ? word.toUpperCase()
    : /^\p{Lu}/u.test(model)
      ? word[0].toUpperCase() + word.slice(1)
      : word;

const spelled = (text: string): string => {
  const out = text
    .replace(IZE, "$1is$2")
    .replace(YZE, "$1ys$2")
    .replace(WORD, (w) => like(w, WORDS[w.toLowerCase()]));
  return VERB.reduce((t, verb) => t.replace(verb, (w) => like(w, "practise")), out);
};

/** An address: behind the words of a link, or by itself. */
const ADDRESS = /(\]\([^)]*\)|<?https?:\/\/\S+)/g;

export const british = (text: string): string =>
  text
    .split(ADDRESS)
    .map((part, i) => (i % 2 ? part : spelled(part)))
    .join("");
