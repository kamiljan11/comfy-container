import { describe, expect, it } from "vitest";
import ready from "../data/guru/ready.json";
import { GURU_COPY } from "../lib/guru/copy";
import type { GuruAsk } from "../lib/guru/types";
import { readAnswer } from "./guru.answer";
import { knowledge } from "./guru.knowledge";
import { readyAnswer } from "./guru.memory";

const ask = (question: string, over: Partial<GuruAsk> = {}): GuruAsk => ({
  question,
  lang: "pl",
  earlier: [],
  page: { token: "", work: 0 },
  agreed: true,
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
