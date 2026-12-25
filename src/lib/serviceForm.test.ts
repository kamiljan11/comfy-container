import { describe, expect, it } from "vitest";
import { DEADLINE, MONEY } from "../data/moneyWords";
import { SERVICE_FORMS, serviceForm, type ServiceFormDef } from "../data/serviceForms";
import { MAX_MESSAGE_CHARS } from "../server/lead.server";
import {
  answerErrors,
  isAsked,
  MAX_COMPANY_CHARS,
  MAX_RAW_CHARS,
  serviceBrief,
  toServiceFormInput,
  type Answers,
} from "./serviceForm";

const LANGS = ["pl", "en"] as const;

/** Every question answered: all options where several may be ticked, texts of the given length. */
const filled = (def: ServiceFormDef, chars: number): Answers =>
  Object.fromEntries(
    def.fields.map((f) => [
      f.id,
      f.kind === "choice"
        ? f.many
          ? f.options.map((o) => o.id)
          : (f.options[0]?.id ?? "")
        : f.kind === "link"
          ? "https://example.com/".padEnd(Math.min(f.max, Math.max(chars, 20)), "a")
          : "ż".repeat(Math.min(f.max, chars)),
    ]),
  );

const TRAINING: Answers = {
  place: "onsite",
  town: "Rzeszów",
  people: "6-15",
  today: ["chatgpt", "none"],
  goal: "Odpisywać na reklamacje\ni składać raport.",
};

describe("the forms as data", () => {
  it.each(SERVICE_FORMS.map((d) => [d.slug, d] as const))("%s is well made", (_, def) => {
    const ids = def.fields.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    // three to five questions and one free field at the end; a dependent field counts with its question
    const always = def.fields.filter((f) => f.kind === "choice" || !f.onlyIf);
    expect(always.length).toBeGreaterThanOrEqual(4);
    expect(always.length).toBeLessThanOrEqual(6);
    expect(def.fields.filter((f) => f.kind === "area")).toEqual([def.fields.at(-1)]);

    for (const f of def.fields) {
      const words = [
        f.label,
        f.hint,
        ...(f.kind === "choice" ? f.options.map((o) => o.label) : []),
      ];
      for (const lang of LANGS)
        for (const w of words) {
          if (!w) continue;
          expect(w[lang].trim()).not.toBe("");
          expect(w[lang]).not.toMatch(MONEY);
          expect(w[lang]).not.toMatch(DEADLINE);
          expect(w[lang]).not.toMatch(/[\u2013\u2014]|bud[żg]et/i);
        }
      if (f.kind === "choice") {
        expect(new Set(f.options.map((o) => o.id)).size).toBe(f.options.length);
        expect(f.options.length).toBeGreaterThanOrEqual(3);
      } else {
        expect(f.max).toBeLessThanOrEqual(MAX_RAW_CHARS);
        const parent = def.fields.find((x) => x.id === f.onlyIf?.field);
        for (const id of f.onlyIf?.is ?? [])
          expect(parent?.kind === "choice" && parent.options.some((o) => o.id === id)).toBe(true);
      }
    }
  });

  it.each(SERVICE_FORMS.map((d) => [d.slug, d] as const))(
    "%s fits into the mail even when every field is full",
    (slug, def) => {
      for (const lang of LANGS) {
        const brief = serviceBrief({
          slug,
          lang,
          company: "x".repeat(MAX_COMPANY_CHARS),
          answers: filled(def, 9999),
        });
        expect(brief?.message.length).toBeLessThanOrEqual(MAX_MESSAGE_CHARS);
      }
    },
  );

  it.each(SERVICE_FORMS.map((d) => [d.slug, d] as const))(
    "%s: every question left empty is reported, every question answered goes into the message",
    (slug, def) => {
      const required = def.fields.filter((f) => f.required && isAsked(f, {})).map((f) => f.id);
      expect(Object.keys(answerErrors(def, {}))).toEqual(required);
      expect(serviceBrief({ slug, lang: "pl", company: "", answers: {} })).toBeNull();

      const answers = filled(def, 30);
      expect(answerErrors(def, answers)).toEqual({});
      for (const lang of LANGS) {
        const message = serviceBrief({ slug, lang, company: "ACME", answers })?.message ?? "";
        for (const f of def.fields) expect(message).toContain(f.label[lang]);
      }
    },
  );
});

describe("answerErrors", () => {
  const training = serviceForm("szkolenia-ai-dla-firm") as ServiceFormDef;
  const engine = serviceForm("silniki-tresci") as ServiceFormDef;
  const engineAnswers = filled(engine, 30);

  it("asks for the town only when the training is on site", () => {
    expect(answerErrors(training, { ...TRAINING, town: "" })).toEqual({ town: "missing" });
    expect(answerErrors(training, { ...TRAINING, town: "", place: "online" })).toEqual({});
  });

  it("refuses an option the form does not have, and two answers where one is asked", () => {
    expect(answerErrors(training, { ...TRAINING, people: "1000" })).toEqual({
      people: "unknown-option",
    });
    expect(answerErrors(training, { ...TRAINING, people: ["1-5", "6-15"] })).toEqual({
      people: "unknown-option",
    });
    expect(answerErrors(training, { ...TRAINING, today: ["claude", "x"] })).toEqual({
      today: "unknown-option",
    });
  });

  it("wants more than a word in the free field", () => {
    expect(answerErrors(training, { ...TRAINING, goal: "  ok  " })).toEqual({ goal: "missing" });
    expect(answerErrors(training, { ...TRAINING, goal: ["a", "b"] })).toEqual({ goal: "missing" });
  });

  it("takes only a web address as a link, and none at all is fine", () => {
    for (const example of ["example.com", "javascript:alert(1)", "ftp://x.pl", "https://a b.pl"])
      expect(answerErrors(engine, { ...engineAnswers, example })).toEqual({ example: "bad-link" });
    for (const example of ["", "  ", "https://youtu.be/abc", "http://example.com/a?b=1"])
      expect(answerErrors(engine, { ...engineAnswers, example })).toEqual({});
  });
});

describe("serviceBrief", () => {
  const form = {
    slug: "szkolenia-ai-dla-firm",
    lang: "pl" as const,
    company: " Firma\nX ",
    answers: TRAINING,
  };

  it("writes the answers out in the language of the form", () => {
    expect(serviceBrief({ ...form, lang: "pl" })).toEqual({
      service: "Szkolenia z AI",
      source: "/uslugi/szkolenia-ai-dla-firm",
      message: [
        "Formularz usługi: Szkolenia z AI (/uslugi/szkolenia-ai-dla-firm)",
        "Firma: Firma X",
        "",
        "Gdzie ma być szkolenie? U nas w firmie",
        "Miejscowość: Rzeszów",
        "Ile osób? 6 do 15",
        "Z jakiej AI zespół korzysta dziś? ChatGPT, Jeszcze z niczego",
        "",
        "Co zespół ma umieć po szkoleniu?",
        "Odpisywać na reklamacje\ni składać raport.",
      ].join("\n"),
    });
    const en = serviceBrief({ ...form, lang: "en", company: "" });
    expect(en?.service).toBe("AI training");
    expect(en?.message).toContain("Where should the training take place? At our company");
    expect(en?.message).not.toContain("Company");
  });

  it("leaves out a town typed before the answer changed to online", () => {
    const brief = serviceBrief({ ...form, lang: "pl", answers: { ...TRAINING, place: "online" } });
    expect(brief?.message).not.toContain("Rzeszów");
  });

  it("is null for a form that does not exist", () => {
    expect(serviceBrief({ ...form, lang: "pl", slug: "integracje" })).toBeNull();
  });
});

describe("toServiceFormInput", () => {
  it("bounds what a script can send", () => {
    const read = toServiceFormInput({
      slug: "szkolenia-ai-dla-firm",
      company: "x".repeat(9999),
      answers: {
        today: Array.from({ length: 500 }, () => "claude"),
        __proto__: { place: "online" },
      },
    });
    expect(read?.company).toHaveLength(MAX_RAW_CHARS);
    expect(read?.answers.today).toHaveLength(20);
    expect(read?.lang).toBe("pl");
  });

  it("is absent when no form was sent", () => {
    for (const v of [undefined, null, "x", 3]) expect(toServiceFormInput(v)).toBeUndefined();
  });
});
