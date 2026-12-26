/**
 * From what the model wrote to what the page shows. The model is asked to follow a form; this file makes
 * it true: only places and sources that exist, only quotations that stand word for word in our data, no
 * rules leaking out, and a label that says honestly where the answer comes from. Pure.
 */
import { CAUTIONS } from "../data/guru/cautions";
import type { AnswerKind, GuruAnswer, GuruQuote, Place, SourceRef } from "../lib/guru/types";
import { plainWords, POLISH } from "../lib/guru/words";
import { blockText, placeOf, refOf, type Knowledge } from "./guru.knowledge";
import { GURU_RULES } from "./guru.prompt";
import { plain } from "./plain";

const KINDS = ["book", "beside", "thought", "unknown", "care", "off", "crisis"] as const;
type Kind = (typeof KINDS)[number];

const MAX_PLACES = 4;
const MAX_QUOTES = 2;
/** Shorter than this, words in quotation marks are a term ("Holy 5"), not a quotation. */
const QUOTE_WORDS = 4;
/** So many words of the rules in a row are no accident. */
const LEAK_WORDS = 12;

/** The shape of quotation marks, dashes and spaces does not make other words; anything else does. */
const even = (s: string): string =>
  s
    .replace(/[“”„«»]/g, '"')
    .replace(/[‘’‚]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/\s*-\s*/g, "-")
    .replace(/…/g, "...")
    .replace(/\s+/g, " ")
    .trim();

const count = (s: string): number => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** Whole words only: "art" does not stand in "heart". `t` went through `even` already. */
function standsInEven(t: string, quote: string): boolean {
  const q = even(quote);
  if (!q) return false;
  for (let at = t.indexOf(q); at >= 0; at = t.indexOf(q, at + 1)) {
    const before = t[at - 1] ?? " ";
    const after = t[at + q.length] ?? " ";
    if (!/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after)) return true;
  }
  return false;
}

const standsIn = (text: string, quote: string): boolean => standsInEven(even(text), quote);

/** Everything that may be quoted, one long text per knowledge: 300 000 characters are evened once. */
const quotable = new WeakMap<Knowledge, string>();
function quotableOf(k: Knowledge): string {
  const known = quotable.get(k);
  if (known !== undefined) return known;
  const all = [
    ...[...k.chapters.values()].flatMap(({ page }) => page.blocks.map(blockText)),
    ...[...k.sources.values()].flatMap((s) => s.quotes),
  ];
  // the sign between two paragraphs keeps a quotation from running over the edge
  const text = all.map(even).join(" ¶ ");
  quotable.set(k, text);
  return text;
}

function textAt(k: Knowledge, code: string): string {
  const [chapter, block] = code.split(".");
  const page = k.chapters.get(chapter)?.page;
  const b = page?.blocks[Number(block) - 1];
  return b ? blockText(b) : "";
}

const ADDRESS = String.raw`[FS](?:\d{1,2}|[a-z])(?:\.\d{1,3})?|Q:[a-z]+`;
/** "[F3.12]", "[F3.12, Q:tao]", and the ranges the model sometimes writes: "[F5.6–F5.26]", "[F5.6-26]". */
const REFS = new RegExp(
  String.raw`\s*\[(?:${ADDRESS})(?:\s*[,;–-]\s*(?:${ADDRESS}|\d{1,3}))*\]`,
  "g",
);
/** An address where a sentence begins and goes on in small letters. */
const AS_SUBJECT = new RegExp(
  String.raw`(^|\n|[.!?]\s+)\[(?:${ADDRESS})(?:\s*[,;]\s*(?:${ADDRESS}))*\]\s+(?=\p{Ll})`,
  "gu",
);
/** An address in the prose that nobody asked for: "Practical Spirituality (F9)". */
const BARE = /\s*\([FS]\d{1,2}(?:\.\d{1,3})?\)/g;
const QUOTE_LINE = new RegExp(String.raw`^\s*QUOTE\s*\[(${ADDRESS})\]\s*:?\s*(.+)$`, "i");
const QUOTED = /[„“”"«]([^„“”"«»\n]{3,400})[”“"»]/g;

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

export interface ReadResult {
  crisis: boolean;
  answer: GuruAnswer;
  /** What was thrown away, for the log and the evaluation; numbers only. */
  dropped: { quotes: number; addresses: number; leak: boolean };
  /** Polish forms that guess a sex; they stay in, asking again would cost another answer. */
  gendered: number;
}

const bare = (kind: AnswerKind): GuruAnswer => ({
  kind,
  paragraphs: [],
  quotes: [],
  places: [],
  sources: [],
  cautions: [],
});

export function readAnswer(raw: string, k: Knowledge, question: string): ReadResult {
  const dropped = { quotes: 0, addresses: 0, leak: false };
  const first = /^\s*\**KIND\**\s*:\s*\**([a-z]+)/i.exec(raw);
  const said = KINDS.find((x) => x === first?.[1].toLowerCase());
  const body = raw.replace(/^\s*\**KIND\**\s*:[^\n]*\n?/i, "");

  if (said === "crisis") return { crisis: true, answer: bare("off"), dropped, gendered: 0 };
  if (leaksRules(body))
    return {
      crisis: false,
      answer: bare("off"),
      dropped: { ...dropped, leak: true },
      gendered: 0,
    };
  if (said === "off" || SAYS_KAMIL.test(plainWords(body)))
    return { crisis: false, answer: bare("off"), dropped, gendered: 0 };

  const places: Place[] = [];
  const sources: SourceRef[] = [];
  const cite = (code: string): boolean => {
    if (code.startsWith("Q:")) {
      const s = k.sources.get(code.slice(2));
      if (s && !sources.some((x) => x.id === s.id)) sources.push(refOf(s));
      return !!s;
    }
    const p = placeOf(k, code);
    if (p && !places.some((x) => x.book === p.book && x.id === p.id && x.block === p.block))
      places.push(p);
    return !!p;
  };

  const quotes: GuruQuote[] = [];
  const prose: string[] = [];
  for (const line of body.split("\n")) {
    const q = QUOTE_LINE.exec(line);
    if (!q) {
      if (!/^\s*QUOTE\b/.test(line)) prose.push(line);
      else dropped.quotes++;
      continue;
    }
    const code = q[1];
    const text = q[2].trim().replace(/^[„“"«](.*)[”“"»]$/, "$1");
    const helper = code.startsWith("Q:") ? k.sources.get(code.slice(2)) : undefined;
    const holds = helper ? helper.quotes : [textAt(k, code)];
    if (count(text) < 5 || quotes.length >= MAX_QUOTES || !holds.some((t) => standsIn(t, text))) {
      dropped.quotes++;
      continue;
    }
    cite(code);
    const place = placeOf(k, code);
    quotes.push({
      text,
      ...(helper ? { source: refOf(helper) } : place ? { place } : {}),
    });
  }

  let text = prose.join("\n");
  for (const group of text.match(REFS) ?? [])
    for (const code of group.match(new RegExp(ADDRESS, "g")) ?? [])
      if (!cite(code)) dropped.addresses++;
  const theBook = /[ąćęłńśźż]/i.test(text) ? "Książka" : "The book";
  text = plain(
    text
      // "[F2.37] sees joy ...": the model made the address the subject of its sentence
      .replace(AS_SUBJECT, (_, before: string) => `${before}${theBook} `)
      .replace(REFS, "")
      .replace(BARE, "")
      // "a [F1.1], b [F1.2], [F1.3]." leaves its commas behind
      .replace(/,(?:\s*,)+/g, ",")
      .replace(/\s*,\s*([.;:])/g, "$1")
      .replace(/([.!?])[;:]+(?=\s|$)/g, "$1"),
  );

  // the model says itself that it speaks from outside the book, and names the author without the address:
  // the source is known, and a label "from the book" would be wrong
  if (said === "beside" || said === "thought") {
    const words = ` ${plainWords(text).replace(/[^a-z0-9'-]+/g, " ")} `;
    for (const s of k.sources.values())
      if (s.called.some((name) => words.includes(` ${name}`))) cite(`Q:${s.id}`);
  }

  const allowed = quotableOf(k);
  const asked = plainWords(question);
  /** False: words shown as a quotation that nobody wrote. */
  const honest = (sentence: string): boolean =>
    [...sentence.matchAll(QUOTED)].every(
      ([, q]) => count(q) < QUOTE_WORDS || standsInEven(allowed, q.replace(/[.,;!?]$/, "")),
    );
  /** False: what a thought may never claim (THOUGHT in the rules): research, years, pages, words of the author. */
  const modest = (sentence: string): boolean =>
    said !== "thought" ||
    (!CLAIMS.test(plainWords(sentence)) &&
      (sentence.match(FIGURES) ?? []).every((f) => allowed.includes(f) || question.includes(f)));
  const whole = text
    .split(/\n+/)
    .map((p) =>
      p
        // the visitor's own words and a translation come back without the marks: they are no quotation
        // of an English book
        .replace(QUOTED, (all: string, q: string) =>
          count(q) >= QUOTE_WORDS && (asked.includes(plainWords(q)) || q.search(POLISH) >= 0)
            ? q
            : all,
        )
        .split(/(?<=[.!?…]["”»]?)\s+(?=\p{Lu}|["„“«])/u)
        .filter((sentence) => {
          if (honest(sentence) && modest(sentence)) return true;
          dropped.quotes++;
          return false;
        })
        .join(" ")
        .trim(),
    )
    .filter(Boolean);

  // however philosophical the question sounds; read with its accents, "lęki" (fears) are no "leki"
  const kind = said === "thought" && MEDICINE.test(question.normalize("NFC")) ? "care" : said;
  // the warnings of a professional matter stand at its end, nothing of them is cut
  const paragraphs = kind === "care" ? whole : shortened(whole);
  const everything = plainWords([question, ...paragraphs, ...quotes.map((q) => q.text)].join(" "));
  const cautions = CAUTIONS.filter((c) => c.when.test(everything)).map((c) => c.id);
  return {
    crisis: false,
    dropped,
    gendered: genderedForms(paragraphs.join(" ")).length,
    answer: {
      kind: paragraphs.length ? honestKind(kind, places, sources, paragraphs) : "unknown",
      paragraphs,
      quotes,
      places: places.slice(0, MAX_PLACES),
      sources,
      cautions,
    },
  };
}

/** Years, percentages, page numbers. */
const FIGURES = /\b1\d{3}\b|\b20\d\d\b|\b\d+(?:[.,]\d+)? ?%/g;
const CLAIMS =
  /\b(studies|research|scientists|science) (\w+ )?(shows?|proves?|proved|found|confirms?)\b|\bbadania (\w+ )?(pokazuj|dowodz|dowiod|potwierdz|wykaz)\w*|\bnaukowcy (\w+ )?(udowodni|dowied|potwierdz)\w*|\b(kamil|kamil jan|the author|autor) (\w+ )?(thinks|believes|would (say|answer|think)|mysli|uwaza|sadzi|(powiedzial|odpowiedzial|pomyslal)by)\b|\bthe author (took|borrowed)\b|\bautor (zaczerpnal|wzial|zapozyczyl)\b/;

const MEDICINE =
  /(?<!\p{L})(leki|leków|lekami|lekach|tablet\p{L}*|antydepres\p{L}*|insulin\p{L}*|medications?|medicines?|antidepress\p{L}*|dosage)(?!\p{L})/iu;

/** Asked to stay below 150, the model sometimes goes on to 240. */
const MAX_ANSWER_WORDS = 180;
/** Whole sentences up to the limit; what was shown while the answer came stays as it is. */
function shortened(paragraphs: string[]): string[] {
  let left = MAX_ANSWER_WORDS;
  return paragraphs.flatMap((p) => {
    const kept: string[] = [];
    for (const sentence of p.split(/(?<=[.!?…]["”»]?)\s+(?=\p{Lu}|["„“«])/u)) {
      left -= count(sentence);
      if (left < 0) break;
      kept.push(sentence);
    }
    return kept.length ? [kept.join(" ")] : [];
  });
}

/** The commonest Polish forms of "ja" and "Ty" that show a man or a woman. */
const GENDERED = [
  /(?<!\p{L})\p{L}+(?:łem|łam|łeś|łaś|łbym|łabym|łbyś|łabyś)(?!\p{L})/giu,
  /(?<!\p{L})(?:gdy|że|a)?by[mś] (?:\p{L}+ ){0,4}\p{L}+(?:ł|ła)(?!\p{L})/giu,
  /(?<!\p{L})(?:jesteś|jestem|stajesz się|staję się|czujesz się|czuję się|zostajesz|zostaję) (?:\p{L}+ )?(?:sama?|\p{L}+sz[ya]|gotow[ya]|pewn[ya]|obecn[ya]|uważn[ya])(?!\p{L})/giu,
  /(?<!\p{L})(?:mnie|cię|ciebie) (?:\p{L}+ )?\p{L}+(?:szym|szą)(?!\p{L})/giu,
];
/** Nouns with the same ending: with the body, the mind, the source ... */
const NOUNS =
  /^(ciał|źródł|umysł|kościoł|anioł|popioł|stoł|światł|ciepł|tł|szkł|dzieł|hasł|zwierciadł|krzesł|koł|czoł|gardł|skrzydł|dział|przemysł|pomysł|zmysł|węzł|artykuł|tytuł|szczegół|ogół|żywioł|zespoł|rozdział|podział|udział|materiał|ideał|sygnał|kanał|skandal)em$/iu;
export const genderedForms = (text: string): string[] =>
  GENDERED.flatMap((form) => text.match(form) ?? []).filter((word) => !NOUNS.test(word));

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

const QUOTE_MARK = /[„“”"«»]/g;

/**
 * What may already be shown of an answer that is still coming: whole sentences, checked like the finished
 * answer. An open quotation waits until its end is there and can be compared with the book.
 */
export function readSoFar(raw: string, k: Knowledge, question: string): string[] {
  let end = 0;
  for (const m of raw.matchAll(/[.!?…]["”»]?(?:\s*\[[^\]\n]*\])*\s/g)) {
    const upTo = m.index + m[0].length;
    if ((raw.slice(0, upTo).match(QUOTE_MARK)?.length ?? 0) % 2 === 0) end = upTo;
  }
  const { crisis, answer } = readAnswer(raw.slice(0, end), k, question);
  return crisis ? [] : answer.paragraphs;
}
