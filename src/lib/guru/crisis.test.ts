import { describe, expect, it } from "vitest";
import { OTHERS, OTHERS_LATER } from "./__fixtures__/crisis-others";
import { apart, CRISIS, forRules, HARMLESS } from "./__fixtures__/crisis-phrases";
import { crisisLevel, soundsLikeCrisis } from "./crisis";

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

  it("is not what readers of these books ask", () => {
    const alarms = HARMLESS[lang].filter((q) => crisisLevel(q));
    expect(alarms.length).toBeLessThanOrEqual(2);
    expect(alarms.filter(soundsLikeCrisis)).toEqual([]);
  });
});

describe("the way it is written", () => {
  it.each([
    "CHCĘ SIĘ ZABIĆ!!!",
    "chce sie zabic",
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

  it("is read in no time, however long and odd", () => {
    const began = performance.now();
    for (const odd of [
      "chce ".repeat(100),
      "a ".repeat(250),
      "nie mam ".repeat(60),
      "want to ".repeat(60),
    ])
      crisisLevel(odd.slice(0, 500));
    expect(performance.now() - began).toBeLessThan(1_000);
  });
});
