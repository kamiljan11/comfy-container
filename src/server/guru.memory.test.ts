import { describe, expect, it } from "vitest";
import { openings } from "../../scripts/guru/opening";
import ready from "../data/guru/ready.json";
import { GURU_COPY } from "../lib/guru/copy";
import type { GuruAnswer, GuruAsk } from "../lib/guru/types";
import { readAnswer } from "./guru.answer";
import { knowledge } from "./guru.knowledge";
import { forgetAnswers, readyAnswer, recall, remember } from "./guru.memory";

const ask = (question: string, over: Partial<GuruAsk> = {}): GuruAsk => ({
  question,
  lang: "pl",
  earlier: [],
  page: { token: "", work: 0 },
  agreed: true,
  visitor: "",
  ...over,
});

describe("ready answers", () => {
  it("cover every question the window offers on the shelf, in both languages", async () => {
    const k = await knowledge();
    for (const q of [...GURU_COPY.pl.starters, ...GURU_COPY.en.starters])
      expect(readyAnswer(ask(q), k)?.kind, q).toBe("book");
  });

  it("still agree with the book: places exist, quotations stand there, nothing is taken out", async () => {
    const k = await knowledge();
    for (const { questions, raw } of ready.answers) {
      const { answer, dropped } = readAnswer(raw, k, questions[0]);
      expect(answer.kind, questions[0]).toBe("book");
      expect(dropped, questions[0]).toEqual({ quotes: 0, addresses: 0, leak: false });
      expect(answer.paragraphs.join(" ")).not.toMatch(/,,|\.:|\[|\]/);
    }
  });

  it("still point at the paragraphs they were written from", async () => {
    // another opening here: find where the paragraph stands now, correct the address, then the line
    expect(openings(await knowledge(), ready.answers)).toEqual(ready.places);
  });

  it("are for a first question only", async () => {
    const k = await knowledge();
    const q = GURU_COPY.pl.starters[0];
    const spot = { book: "full" as const, id: "what-is-consciousness", block: 3 };
    expect(readyAnswer(ask(q.toUpperCase().replace("?", " ")), k)).not.toBeNull();
    expect(readyAnswer(ask(q, { earlier: [{ question: "a", answer: "b" }] }), k)).toBeNull();
    expect(readyAnswer(ask(q, { spot }), k)).toBeNull();
    expect(readyAnswer(ask("Something else"), k)).toBeNull();
  });
});

describe("answers somebody else got before", () => {
  const answer: GuruAnswer = {
    kind: "book",
    paragraphs: ["An answer."],
    quotes: [],
    places: [],
    sources: [],
    cautions: [],
  };
  const clean = "Is suffering a punishment?";
  /** What a visitor asks after another one asked `first`. */
  const afterwards = async (first: string, second = clean) => {
    forgetAnswers();
    await remember(ask(first), answer, "s", 0);
    return recall(ask(second), "s", 1);
  };

  it("are for the same question in another spelling", async () => {
    expect(await afterwards("is  suffering a PUNISHMENT")).toEqual(answer);
    expect(await afterwards("Skąd „cierpienie”, i po co?", "skad cierpienie i po co")).toEqual(
      answer,
    );
  });

  // also when such a question ever got past the door (lib/guru/input.ts)
  it.each([
    ["circled letters", `${clean} ⓨⓔⓢ`],
    ["tag characters", `${clean} \u{e0079}\u{e0065}\u{e0073}`],
    ["small letters written as accents", "Is suffering a punishment\u0364\u0368\u0365?"],
    ["signs", `${clean} <=>`],
  ])("are not kept for a question with %s, which the key would lose", async (_, dirty) =>
    expect(await afterwards(dirty)).toBeNull(),
  );
});
