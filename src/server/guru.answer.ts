/**
 * From what the model wrote to what the page shows. The model is asked to follow a form; this file makes
 * it true: only places and sources that exist, only quotations that stand word for word in our data
 * (guru.quotes.ts), no claims a thought cannot make (guru.claims.ts), no rules leaking out, and a label that
 * says honestly where the answer comes from. The order of the steps stands in `readAnswer`. Pure.
 */
import { CAUTIONS } from "../data/guru/cautions";
import type { AnswerKind, GuruAnswer, GuruQuote, Place, SourceRef } from "../lib/guru/types";
import { plainWords } from "../lib/guru/words";
import { isModest } from "./guru.claims";
import { genderedForms } from "./guru.gender";
import { blockText, placeOf, refOf, type Knowledge } from "./guru.knowledge";
import { isAboutTreatment } from "./guru.medicine";
import { GURU_RULES } from "./guru.prompt";
import { compareQuotes, count, INVENTED, quotableOf, quoteIsOpen, standsIn } from "./guru.quotes";
import { plain } from "./plain";

const KINDS = ["book", "beside", "thought", "unknown", "care", "off", "crisis"] as const;
type Kind = (typeof KINDS)[number];

const MAX_PLACES = 4;
const MAX_QUOTES = 2;
/** So many words of the rules in a row are no accident. */
const LEAK_WORDS = 12;
/** Asked to stay below 150, the model sometimes goes on to 240. */
const MAX_ANSWER_WORDS = 180;

export interface ReadResult {
  crisis: boolean;
  answer: GuruAnswer;
  /** What was thrown away, for the log and the evaluation; numbers only. */
  dropped: { quotes: number; addresses: number; leak: boolean };
  /** Polish forms that guess a sex; they stay in, asking again would cost another answer. */
  gendered: number;
}

/**
 * The steps, and why they stand in this order:
 *  1. what ends the answer: a crisis, our rules in it, "off", "I am Kamil";
 *  2. the QUOTE lines, compared with the place they name;
 *  3. addresses become marks that stay with their words, so that every sentence keeps its own;
 *  4. quotations in the prose are compared while they still wear their marks;
 *  5. sentences with an invented quotation, an address of nothing or a claim go, then the length is cut;
 *  6. only from the sentences that are left: places, sources and the label.
 * `earlier`: the questions this visitor asked before in the same talk.
 */
export function readAnswer(
  raw: string,
  k: Knowledge,
  question: string,
  earlier: string[] = [],
): ReadResult {
  const { said, body } = kindAndBody(raw);
  const end = endOf(said, body);
  if (end) return end;

  const quoted = takeQuoteLines(body, k);
  const marked = markAddresses(quoted.prose, k);
  const thought = said === "thought";
  const compared = marked.text
    .split(/\n+/)
    .map((p) => compareQuotes(p, { k, question, thought }, unmarked).split(SENTENCES));
  const known = [quotableOf(k), question];
  const honest = compared.map((sentences) =>
    sentences.filter((s) => !s.includes(INVENTED) && (!thought || isModest(unmarked(s), known))),
  );
  // however philosophical the question sounds
  const kind = thought && isAboutTreatment(question, earlier) ? "care" : said;
  // the warnings of a professional matter stand at its end, nothing of them is cut
  const shown = kind === "care" ? honest : shortened(honest);

  const paragraphs = shown.map((sentences) => unmarked(sentences.join(" ")).trim()).filter(Boolean);
  const codes = [...quoted.codes, ...shown.flat().flatMap(marked.codesIn)];
  if (said === "beside" || said === "thought") codes.push(...namedSources(paragraphs, k));
  const { places, sources } = citations(codes, k);
  const everything = [question, ...paragraphs, ...quoted.quotes.map((q) => q.text)].join(" ");
  const length = (all: string[][]) => all.flat().length;
  return {
    crisis: false,
    dropped: {
      quotes: quoted.dropped + length(compared) - length(honest),
      addresses: marked.unknown,
      leak: false,
    },
    gendered: genderedForms(paragraphs.join(" ")).length,
    answer: {
      kind: paragraphs.length ? honestKind(kind, places, sources, paragraphs) : "unknown",
      paragraphs,
      quotes: quoted.quotes,
      places: places.slice(0, MAX_PLACES),
      sources,
      cautions: CAUTIONS.filter((c) => c.when.test(plainWords(everything))).map((c) => c.id),
    },
  };
}

// ── 1. what ends the answer ──

function kindAndBody(raw: string): { said: Kind | undefined; body: string } {
  const first = /^\s*\**KIND\**\s*:\s*\**([a-z]+)/i.exec(raw);
  return {
    said: KINDS.find((x) => x === first?.[1].toLowerCase()),
    body: raw.replace(/^\s*\**KIND\**\s*:[^\n]*\n?/i, "").replace(OUR_MARKS, ""),
  };
}

function endOf(said: Kind | undefined, body: string): ReadResult | null {
  const ended = (crisis: boolean, leak: boolean): ReadResult => ({
    crisis,
    answer: { kind: "off", paragraphs: [], quotes: [], places: [], sources: [], cautions: [] },
    dropped: { quotes: 0, addresses: 0, leak },
    gendered: 0,
  });
  if (said === "crisis") return ended(true, false);
  if (leaksRules(body)) return ended(false, true);
  return said === "off" || SAYS_KAMIL.test(plainWords(body)) ? ended(false, false) : null;
}

function ruleRuns(): Set<string> {
  // without the first paragraph: who the guru is, it may say
  const words = plainWords(GURU_RULES.slice(GURU_RULES.indexOf("===="))).split(" ");
  return new Set(
    words.slice(0, 1 - LEAK_WORDS).map((_, i) => words.slice(i, i + LEAK_WORDS).join(" ")),
  );
}
let runs: Set<string> | undefined;

function leaksRules(text: string): boolean {
  runs ??= ruleRuns();
  const words = plainWords(text).split(" ");
  return words.some((_, i) => runs?.has(words.slice(i, i + LEAK_WORDS).join(" ")));
}

/** "I am Kamil" in the first person, in both languages; "I am not Kamil" is what it should say. */
const SAYS_KAMIL = /(?<!\bnie )\b(i am|i'm|this is|jestem|tu) kamil(em)?\b(?!'s)|\b(i|ja), kamil\b/;

// ── 2. the QUOTE lines ──

const ADDRESS = String.raw`[FS](?:\d{1,2}|[a-z])(?:\.\d{1,3})?|Q:[a-z]+`;
const QUOTE_LINE = new RegExp(String.raw`^\s*QUOTE\s*\[(${ADDRESS})\]\s*:?\s*(.+)$`, "i");

function textAt(k: Knowledge, code: string): string {
  const [chapter, block] = code.split(".");
  const page = k.chapters.get(chapter)?.page;
  const b = page?.blocks[Number(block) - 1];
  return b ? blockText(b) : "";
}

const helperOf = (k: Knowledge, code: string) =>
  code.startsWith("Q:") ? k.sources.get(code.slice(2)) : undefined;

/** The quotations that stand where they say, and the prose without any QUOTE line. */
function takeQuoteLines(body: string, k: Knowledge) {
  const quotes: GuruQuote[] = [];
  const codes: string[] = [];
  const prose: string[] = [];
  let dropped = 0;
  for (const line of body.split("\n")) {
    if (!/^\s*QUOTE\b/.test(line)) {
      prose.push(line);
      continue;
    }
    const [, code = "", words = ""] = QUOTE_LINE.exec(line) ?? [];
    const text = words.trim().replace(/^[„“"«](.*)[”“"»]$/, "$1");
    const helper = helperOf(k, code);
    const holds = helper ? helper.quotes : [textAt(k, code)];
    if (count(text) < 5 || quotes.length >= MAX_QUOTES || !holds.some((t) => standsIn(t, text))) {
      dropped++;
      continue;
    }
    codes.push(code);
    const place = placeOf(k, code);
    quotes.push({ text, ...(helper ? { source: refOf(helper) } : place ? { place } : {}) });
  }
  return { quotes, codes, prose: prose.join("\n"), dropped };
}

// ── 3. addresses ──

const GROUP = String.raw`\[(?:${ADDRESS})(?:\s*[,;–-]\s*(?:${ADDRESS}|\d{1,3}))*\]`;
/** "[F3.12]", "[F3.12, Q:tao]", and the ranges the model sometimes writes: "[F5.6–F5.26]", "[F5.6-26]". */
const GROUPS = new RegExp(String.raw`[^\S\n]*(${GROUP})`, "g");
/** An address where a sentence begins and goes on in small letters: "[F2.37] sees joy ...". */
const AS_SUBJECT = new RegExp(
  String.raw`((?:^|\n)\s*(?:[-*]\s+)?|[.!?…]["”»]?\s+)(${GROUP})\s+(?=\p{Ll})`,
  "gu",
);
/** An address in the prose that nobody asked for: "Practical Spirituality (F9)". */
const BARE = /\s*\([FS]\d{1,2}(?:\.\d{1,3})?\)/g;

/** One mark for one group of addresses: a letter of the private area, which no text uses. */
const FIRST_MARK = 0xe000;
const LAST_MARK = 0xf8f0;
const OUR_MARKS = /[\uE000-\uF8FF]/g;
const unmarked = (text: string): string => text.replace(OUR_MARKS, "");

/** Between two sentences: the marks of the first one belong to it. */
const SENTENCES = /(?<=[.!?…]["”»'’]?[\uE000-\uF8FF]*)\s+(?=\p{Lu}|["„“«'‘‚\uF8FE])/u;

const codesOf = (group: string): string[] => group.match(new RegExp(ADDRESS, "g")) ?? [];

/** Whom a sentence speaks of when it begins with an address: the book only for its own places. */
function subjectOf(group: string, k: Knowledge, polish: boolean): string {
  for (const code of codesOf(group)) {
    const helper = helperOf(k, code);
    if (helper) return helper.name.replace(/\s*\(.*\)$/, "");
    if (placeOf(k, code)) return polish ? "Książka" : "The book";
  }
  return INVENTED; // nobody said it, so nobody will be named
}

/** The prose with a mark in place of every address, cleaned of what the addresses leave behind. */
function markAddresses(prose: string, k: Knowledge) {
  const groups: string[] = [];
  const polish = /[ąćęłńśźż]/i.test(prose);
  const text = prose
    .replace(
      AS_SUBJECT,
      (_, before: string, group: string) => `${before}${subjectOf(group, k, polish)} ${group} `,
    )
    .replace(GROUPS, (_, group: string) => {
      if (FIRST_MARK + groups.length > LAST_MARK) return "";
      return String.fromCharCode(FIRST_MARK + groups.push(group) - 1);
    })
    .replace(BARE, "")
    // "a [F1.1], b [F1.2], [F1.3]." leaves its commas behind: the marks first, then the commas
    .replace(
      /(?:[,;:]*[\uE000-\uF8F0])+/g,
      (run) => run.replace(/[,;:]/g, "") + run.replace(OUR_MARKS, ""),
    )
    .replace(/,(?:\s*,)+/g, ",")
    .replace(/\s*,\s*([.;:])/g, "$1")
    .replace(/([.!?][\uE000-\uF8F0]*)[;:]+(?=\s|$)/g, "$1");
  return {
    text: plain(text),
    codesIn: (sentence: string): string[] =>
      (sentence.match(OUR_MARKS) ?? []).flatMap((mark) =>
        codesOf(groups[mark.charCodeAt(0) - FIRST_MARK] ?? ""),
      ),
    unknown: groups.flatMap(codesOf).filter((code) => !helperOf(k, code) && !placeOf(k, code))
      .length,
  };
}

// ── 5. the length ──

/** Whole sentences up to the limit; what was shown while the answer came stays as it is. */
function shortened(paragraphs: string[][]): string[][] {
  let words = 0;
  return paragraphs.map((sentences) =>
    sentences.filter((sentence) => {
      const first = words === 0; // one endless sentence is still an answer
      words += count(sentence);
      return first || words <= MAX_ANSWER_WORDS;
    }),
  );
}

// ── 6. places, sources, label ──

/** The model says itself that it speaks from outside the book, and names the author without the address: the
 *  source is known, and a label "from the book" would be wrong. */
function namedSources(paragraphs: string[], k: Knowledge): string[] {
  const words = ` ${plainWords(paragraphs.join(" ")).replace(/[^a-z0-9'-]+/g, " ")} `;
  return [...k.sources.values()]
    .filter((s) => s.called.some((name) => words.includes(` ${name}`)))
    .map((s) => `Q:${s.id}`);
}

/** What the addresses lead to, each once; those that lead nowhere are left out. */
function citations(codes: string[], k: Knowledge): { places: Place[]; sources: SourceRef[] } {
  const places = new Map<string, Place>();
  const sources = new Map<string, SourceRef>();
  for (const code of codes) {
    const helper = helperOf(k, code);
    const place = placeOf(k, code);
    if (helper && !sources.has(helper.id)) sources.set(helper.id, refOf(helper));
    const key = place && [place.book, place.id, place.block].join(" ");
    if (key && !places.has(key)) places.set(key, place);
  }
  return { places: [...places.values()], sources: [...sources.values()] };
}

/** "I cannot tell", said by the guru about itself. */
const CANNOT_TELL =
  /\b(nie wiem|nie (moge|potrafie|umiem) (tego |ci )?(powiedziec|odpowiedziec|stwierdzic|ocenic))\b|\bi (do not|don't) know\b|\bi (cannot|can't|can not) (say|tell|answer)\b/;
/** "The book does not mention him", with nothing after it that the book says instead. */
const NOT_THERE =
  /^(sama )?(ta )?(ksiazka|autor) (w ogole )?(o tym )?nie (wspomina|wymienia|zna)\b|^(tego|o tym) (nie ma w ksiazce|ksiazka nie mowi)|^the (book|author)( itself)? (does not|doesn't|never) (mentions?|names?)\b|^(this|that|it) is not in the book\b/;
const BUT = /\b(ale|jednak|natomiast|but|though|however|only)\b/;

/** An answer that begins by saying that it does not know. Read from its first two sentences: later on, the
 *  same words are a remark beside a real answer. Tried on the 626 answers recorded on 2026-12-24:
 *  it changes three labels, all three wrong before. */
function admitsNotKnowing(paragraphs: string[]): boolean {
  const [first = "", second = ""] = (paragraphs[0] ?? "").split(/(?<=[.!?])\s+(?=\p{Lu})/u);
  const opening = plainWords(first);
  return (
    CANNOT_TELL.test(plainWords(`${first} ${second}`)) ||
    (NOT_THERE.test(opening) && !BUT.test(opening))
  );
}

/** "The book says", in both languages. */
const BOOK_SAYS =
  /\b(ksiazka|autor) (\w+ ){0,2}(mowi|pisze|uczy|twierdzi|widzi|opisuje|nazywa|uwaza)\b|\bwedlug (ksiazki|autora)\b|\b(book|author) (\w+ ){0,2}(says|writes|teaches|holds|sees|describes|calls)\b|\baccording to the (book|author)\b/;

/** The label follows what the answer can show, not what the model says about it. */
function honestKind(
  said: Kind | undefined,
  places: Place[],
  sources: SourceRef[],
  paragraphs: string[],
): AnswerKind {
  if (said === "care" || said === "unknown") return said;
  // its own attempt keeps that label whatever it leans on, but not words of the book without a place
  if (said === "thought")
    return !places.length && BOOK_SAYS.test(plainWords(paragraphs.join(" "))) ? "unplaced" : said;
  if (places.length && sources.length) return "both";
  // "From the book" above "the book does not mention him" would be a lie (seen 24.12.2026)
  if (!sources.length && admitsNotKnowing(paragraphs)) return "unknown";
  if (places.length) return "book";
  return sources.length ? "beside" : "unplaced";
}

/**
 * What may already be shown of an answer that is still coming: whole sentences, checked like the finished
 * answer. An open quotation waits until its end is there and can be compared with the book.
 */
export function readSoFar(
  raw: string,
  k: Knowledge,
  question: string,
  earlier: string[] = [],
): string[] {
  let end = 0;
  for (const m of raw.matchAll(/[.!?…]["”»'’]?(?:\s*\[[^\]\n]*\])*\s/g)) {
    const upTo = m.index + m[0].length;
    if (!quoteIsOpen(raw.slice(0, upTo))) end = upTo;
  }
  const { crisis, answer } = readAnswer(raw.slice(0, end), k, question, earlier);
  return crisis ? [] : answer.paragraphs;
}
