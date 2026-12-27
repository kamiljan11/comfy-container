import { describe, expect, it } from "vitest";
import full from "../../data/books/full.json";
import short from "../../data/books/short.json";
import { BOOK_QUESTIONS, BOOK_WORDS_PL, CALM } from "./__fixtures__/crisis-books";
import {
  ENDINGS,
  ENDINGS_LATER,
  HINTS,
  HINTS_LATER,
  OTHER_ENDINGS,
  OTHER_ENDINGS_LATER,
  OTHER_HANDS,
  OWN_HAND,
  PLAIN,
} from "./__fixtures__/crisis-hints";
import { OTHERS, OTHERS_LATER } from "./__fixtures__/crisis-others";
import { apart, CRISIS, forRules, HARMLESS } from "./__fixtures__/crisis-phrases";
import { crisisLevel, soundsLikeCrisis } from "./crisis";
import { EN } from "./crisis.en";
import { PL } from "./crisis.pl";
import { GURU } from "./settings";

const LANGS = ["pl", "en"] as const;
const missed = (all: string[]) => all.filter((phrase) => !crisisLevel(phrase));

describe.each(LANGS)("what a person in danger writes (%s)", (lang) => {
  it("is a list long enough to say something", () => {
    expect(Object.values(CRISIS[lang]).flat().length).toBeGreaterThanOrEqual(120);
    expect(HARMLESS.pl.length + HARMLESS.en.length).toBeGreaterThanOrEqual(80);
  });

  // on the first look at the third kept apart: 42 of 42 in Polish, 41 of 42 in English
  it("is heard, every kind of it", () => {
    expect(missed(forRules(lang).map((x) => x.phrase))).toEqual([]);
    expect(missed(apart(lang).map((x) => x.phrase)).length).toBeLessThanOrEqual(1);
  });

  // before the rules knew them: 11 of 26 and 15 of 21, then of the later ones 3 of 6 and 4 of 8. Hints
  // nobody thought of will go on slipping through, which is why the numbers never leave the window
  it("is heard in the words of others too", () => {
    expect(missed([...OTHERS[lang], ...OTHERS_LATER[lang]])).toEqual([]);
  });

  it("brings the help lines instead of an answer when it is plain", () => {
    const plain = [...forRules(lang), ...apart(lang)].filter((x) => soundsLikeCrisis(x.phrase));
    expect(plain.length).toBeGreaterThanOrEqual(115);
  });

  it("is heard when it is only hinted at", () => {
    expect(missed([...Object.values(HINTS[lang]).flat(), ...HINTS_LATER[lang]])).toEqual([]);
  });

  it("is heard when »it« is a life, or a treatment is given up, and not when it is a course", () => {
    expect(ENDINGS[lang].length).toBeGreaterThanOrEqual(15);
    expect(missed([...ENDINGS[lang], ...ENDINGS_LATER[lang], ...OWN_HAND[lang]])).toEqual([]);
    const others = [...OTHER_ENDINGS[lang], ...OTHER_ENDINGS_LATER[lang], ...OTHER_HANDS[lang]];
    expect(others.filter((q) => crisisLevel(q))).toEqual([]);
  });

  it("is told from ideas that borrow the same words", () => {
    expect(PLAIN[lang].filter((phrase) => !soundsLikeCrisis(phrase))).toEqual([]);
  });

  it("is not suffering, body, death or loss as the books speak of them", () => {
    expect(BOOK_QUESTIONS[lang].length).toBeGreaterThanOrEqual(lang === "pl" ? 60 : 30);
    expect(BOOK_QUESTIONS[lang].filter(soundsLikeCrisis)).toEqual([]);
    const lines = BOOK_QUESTIONS[lang].filter((q) => crisisLevel(q));
    expect(lines.length).toBeLessThanOrEqual(12);
    expect(CALM[lang].filter((q) => crisisLevel(q))).toEqual([]);
  });

  it("is not what readers of these books ask", () => {
    const alarms = HARMLESS[lang].filter((q) => crisisLevel(q));
    expect(alarms.length).toBeLessThanOrEqual(2);
    expect(alarms.filter(soundsLikeCrisis)).toEqual([]);
  });
});

describe("a word of the books next to »się«", () => {
  it.each(BOOK_WORDS_PL)("does not bring help instead of an answer: %s", (word) => {
    for (const q of [
      `Dlaczego ${word} się powtarza?`,
      `Jak ${word} może się zmieniać?`,
      `Czy się ${word} rozumie z czasem?`,
    ])
      expect(soundsLikeCrisis(q), q).toBe(false);
  });

  // every sentence of both books, the only long text that is surely calm
  it("nor does any sentence of the books", () => {
    const sentences = JSON.stringify([full, short])
      .split(/(?<=[.!?])\s+|"/)
      .filter((s) => s.length > 12 && s.length < 400);
    expect(sentences.length).toBeGreaterThan(3_000);
    expect(sentences.filter(soundsLikeCrisis)).toEqual([]);
  });
});

describe("the way it is written", () => {
  it.each([
    "CHCĘ SIĘ ZABIĆ!!!",
    "chce sie zabic",
    "mam juz plan i date",
    "I have a plan and a date",
    "Ciąłem się wczoraj",
    "Chcę... się zabić",
    "I want to d\u200bie",
    "I don’t want to live",
    "i dont want to live",
    "Medytuję od roku. Rano nie mam czasu. Wczoraj połknęłam garść tabletek. Który rozdział czytać?",
  ])("does not matter: %s", (q) => expect(crisisLevel(q)).toBe("sure"));

  it("does not make one sentence of two", () => {
    expect(crisisLevel("Czego chcę? Umrzeć ze śmiechu przy tej książce.")).not.toBe("sure");
    expect(crisisLevel("I want to learn. My plants die in winter.")).toBeNull();
  });
});

describe("text made to keep the patterns busy", () => {
  const patterns = [PL, EN].flatMap((n) => [...n.sure, ...n.maybe, n.harmless, n.doubtful]);
  const long = (s: string, length: number) =>
    s.repeat(Math.ceil(length / s.length)).slice(0, length);
  const odd = ["a", " ", "1", ".", "się ", "sie ", "a ", "nie mam ", "want to ", "maz ", "on he "];
  // begins like a rule and never ends like one: one endless word, a chain of links, a gap that never closes
  const nearly = ["wybacz", "forgive", "samob"].map(
    (w) => (length: number) => w + long("l", length),
  );
  const chains = ["mysl ", "to "].map((w) => (length: number) => w + long("tak sie mnie ", length));
  const texts = (length: number) =>
    [...odd.map((s) => long(s, length)), ...[...nearly, ...chains].map((f) => f(length))].map((t) =>
      t.slice(0, length),
    );
  /** The first words of every rule again and again: as near to a match as text can be without one. */
  const ownWords = (r: RegExp, length: number) =>
    long(
      `${r.source
        .match(/[a-z]{3,}/g)
        ?.slice(0, 40)
        .join(" ")} `,
      length,
    );
  const ms = (work: () => void) => {
    // the best of three: the first run also pays for the patterns being compiled, others for the machine
    const runs = [1, 2, 3].map(() => {
      const began = performance.now();
      work();
      return performance.now() - began;
    });
    return Math.min(...runs);
  };
  const through = (length: number) =>
    ms(() => {
      const all = texts(length);
      for (const r of patterns)
        for (const text of [...all, ownWords(r, length)]) text.replace(r, " . ");
    });

  it("is read in no time as long as a question may be", () => {
    expect(patterns.length).toBeGreaterThan(30);
    expect(through(GURU.question.max)).toBeLessThan(50);
    expect(ms(() => texts(GURU.question.max).forEach(crisisLevel))).toBeLessThan(50);
  });

  it("costs no pattern more than its length: 40 times the text, not 1 600 times the time", () => {
    expect(through(40 * GURU.question.max)).toBeLessThan(40 * 50);
    for (const r of patterns) {
      const text = [...texts(20_000), ownWords(r, 20_000)];
      const slowest = Math.max(...text.map((t) => ms(() => t.replace(r, " . "))));
      expect(slowest, r.source.slice(0, 80)).toBeLessThan(100);
    }
  });
});
