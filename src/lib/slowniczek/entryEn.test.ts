import { describe, expect, it } from "vitest";
import type { Entry } from "./entry";
import { entryEnSchema, localize, localizeAll, mismatch, textsOf, type EntryEn } from "./entryEn";

const pl: Entry = {
  slug: "halucynacja",
  haslo: "halucynacja",
  en: "hallucination",
  wymowa: "ha-lu-cy-na-cja",
  inaczej: ["zmyślenie"],
  czescMowy: "rzecz.",
  krotko: "AI podaje zmyśloną informację.",
  dluzej: "Model pisze coś, co brzmi dobrze, ale nie jest prawdą.",
  poCo: "Żeby sprawdzać odpowiedzi.",
  przyAi: "Proś o źródło.",
  kategoria: "rozmowa-z-ai",
  poziom: 1,
  prompty: [
    {
      slabo: "Napisz o firmie.",
      lepiej: "Napisz o firmie i podaj źródła.",
      dlaczego: "Bo źródła.",
    },
    { slabo: "Kto to?", lepiej: "Kto to? Gdy nie wiesz, napisz nie wiem." },
  ],
  glebiej: [{ poziom: 2, tekst: "Głębiej o halucynacji." }],
  powiazane: ["kontekst"],
  zrodla: [{ nazwa: "Słowniczek EJ AJ, definicja własna", url: null }],
  film: null,
  dodano: "2026-12-21",
};

const en: EntryEn = {
  slug: "halucynacja",
  haslo: "hallucination",
  inaczej: ["confabulation"],
  krotko: "AI gives you made-up information.",
  dluzej: "The model writes something that sounds right but is not true.",
  poCo: "So that you check the answers.",
  przyAi: "Ask for the source.",
  prompty: [
    {
      slabo: "Write about the company.",
      lepiej: "Write about it, with sources.",
      dlaczego: "Sources.",
    },
    { slabo: "Who is it?", lepiej: "Who is it? If you do not know, say so." },
  ],
  glebiej: [{ poziom: 2, tekst: "More on hallucinations." }],
};

describe("entryEnSchema", () => {
  it("accepts a full translation", () => {
    expect(entryEnSchema.safeParse(en).success).toBe(true);
  });
  it("refuses fields that belong to the Polish file", () => {
    expect(entryEnSchema.safeParse({ ...en, kategoria: "architektura" }).success).toBe(false);
  });
  it("requires the AI paragraph and at least two prompts", () => {
    const { przyAi: _gone, ...noAi } = en;
    expect(entryEnSchema.safeParse(noAi).success).toBe(false);
    expect(entryEnSchema.safeParse({ ...en, prompty: [en.prompty[0]] }).success).toBe(false);
  });
});

describe("textsOf", () => {
  it("lists every text a reader sees, also other names, explanations and deeper notes", () => {
    expect(textsOf(en)).toEqual([
      "hallucination",
      "confabulation",
      en.krotko,
      en.dluzej,
      en.poCo,
      en.przyAi,
      "Write about the company.",
      "Write about it, with sources.",
      "Sources.",
      "Who is it?",
      "Who is it? If you do not know, say so.",
      "More on hallucinations.",
    ]);
  });
  it("works without other names", () => {
    const { inaczej: _gone, ...bare } = en;
    expect(textsOf(bare)[1]).toBe(en.krotko);
  });
});

describe("mismatch", () => {
  it("is null for a translation that fits", () => {
    expect(mismatch(pl, en)).toBeNull();
  });
  it("names a different number of prompts", () => {
    expect(mismatch(pl, { ...en, prompty: [...en.prompty, en.prompty[1]] })).toBe(
      "prompts: 3, Polish has 2",
    );
  });
  it("names an explanation that is missing or extra", () => {
    const [first, second] = en.prompty;
    expect(
      mismatch(pl, { ...en, prompty: [{ slabo: first.slabo, lepiej: first.lepiej }, second] }),
    ).toBe('prompt 1: "dlaczego" differs');
    expect(mismatch(pl, { ...en, prompty: [first, { ...second, dlaczego: "Extra." }] })).toBe(
      'prompt 2: "dlaczego" differs',
    );
  });
  it("names deeper notes on other levels than the Polish ones", () => {
    expect(mismatch(pl, { ...en, glebiej: [] })).toBe("deeper levels differ from Polish");
    expect(mismatch(pl, { ...en, glebiej: [{ poziom: 3, tekst: "Other level." }] })).toBe(
      "deeper levels differ from Polish",
    );
  });
  it("names Polish letters left in the text, in any field", () => {
    expect(mismatch(pl, { ...en, poCo: "Żeby sprawdzać." })).toBe(
      'Polish letters in: "Żeby sprawdzać."',
    );
    expect(mismatch(pl, { ...en, glebiej: [{ poziom: 2, tekst: "źródło" }] })).toMatch(/źródło/);
  });
});

describe("localize", () => {
  const shown = localize(pl, en);
  it("takes the texts from English and the rest from Polish", () => {
    expect(shown.haslo).toBe("hallucination");
    expect(shown.inaczej).toEqual(["confabulation"]);
    expect(shown.krotko).toBe(en.krotko);
    expect(shown.dluzej).toBe(en.dluzej);
    expect(shown.poCo).toBe(en.poCo);
    expect(shown.przyAi).toBe(en.przyAi);
    expect(shown.prompty).toEqual(en.prompty);
    expect(shown.glebiej).toEqual(en.glebiej);
    expect(shown.slug).toBe(pl.slug);
    expect(shown.czescMowy).toBe("rzecz.");
    expect(shown.kategoria).toBe("rozmowa-z-ai");
    expect(shown.poziom).toBe(1);
    expect(shown.powiazane).toEqual(["kontekst"]);
    expect(shown.zrodla).toEqual(pl.zrodla);
    expect(shown.film).toBeNull();
    expect(shown.dodano).toBe("2026-12-21");
  });
  it("drops the notes for a Polish reader and keeps the Polish headword as `original`", () => {
    expect(shown.wymowa).toBeUndefined();
    expect(shown.en).toBeUndefined();
    expect(shown.original).toBe("halucynacja");
  });
  it("has no `original` when both headwords are the same word, and no other names when none are given", () => {
    const { inaczej: _gone, ...bare } = en;
    const same = localize({ ...pl, haslo: "Prompt" }, { ...bare, haslo: "prompt" });
    expect("original" in same).toBe(false);
    expect("inaczej" in same).toBe(false);
  });
});

describe("localizeAll", () => {
  const other: Entry = { ...pl, slug: "kontekst", haslo: "kontekst", powiazane: [] };
  const file = (slug: string) => `./hasla-en/${slug}.json`;

  it("returns the entries in English, in the order given, with no problems", () => {
    const r = localizeAll([pl, other], {
      [file("kontekst")]: { ...en, slug: "kontekst", haslo: "context" },
      [file("halucynacja")]: en,
    });
    expect(r.problems).toEqual([]);
    expect(r.entries.map((e) => e.haslo)).toEqual(["hallucination", "context"]);
  });
  it("keeps the Polish entry and reports it when the translation is missing", () => {
    const r = localizeAll([pl, other], { [file("halucynacja")]: en });
    expect(r.entries[1]).toBe(other);
    expect(r.problems).toEqual([{ file: "kontekst", problem: "no English translation" }]);
  });
  it("keeps the Polish entry and reports why when the translation does not fit", () => {
    const r = localizeAll([pl], { [file("halucynacja")]: { ...en, glebiej: [] } });
    expect(r.entries[0]).toBe(pl);
    expect(r.problems).toEqual([
      { file: "halucynacja", problem: "deeper levels differ from Polish" },
    ]);
  });
  it("reports a file that breaks the schema, with the field", () => {
    const r = localizeAll([pl], { [file("halucynacja")]: { ...en, krotko: "" } });
    expect(r.problems[0].file).toBe(file("halucynacja"));
    expect(r.problems[0].problem).toMatch(/^krotko: /);
    expect(r.entries[0]).toBe(pl);
  });
  it("reports a slug that differs from the file name, and a file with no Polish entry", () => {
    const r = localizeAll([pl], {
      [file("inny")]: en,
      [file("obcy")]: { ...en, slug: "obcy" },
    });
    expect(r.problems).toEqual([
      { file: file("inny"), problem: 'slug "halucynacja" != file name "inny"' },
      { file: file("obcy"), problem: "no Polish entry with this slug" },
      { file: "halucynacja", problem: "no English translation" },
    ]);
  });
});
