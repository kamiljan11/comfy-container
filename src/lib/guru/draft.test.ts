import { beforeEach, describe, expect, it } from "vitest";
import { currentDraft, putBack, setDraft } from "./draft";

const passage = { book: "full" as const, id: "x", block: 9, shown: "Many", words: "Many" };
beforeEach(() => setDraft({ text: "", passage: null, held: null }));

describe("a question without an answer", () => {
  it("comes back into an empty field with its passage", () => {
    setDraft({ text: " " });
    expect(putBack({ question: "Why?", passage })).toBe(true);
    expect(currentDraft()).toMatchObject({ text: "Why?", passage });
    setDraft({ text: "", passage: null });
    expect(putBack({ question: "How?" })).toBe(true);
    expect(currentDraft()).toMatchObject({ text: "How?", passage: null });
  });

  it("never comes over something the reader has begun", () => {
    setDraft({ text: "And" });
    expect(putBack({ question: "Why?", passage })).toBe(false);
    expect(currentDraft()).toMatchObject({ text: "And", passage: null });
    setDraft({ text: "", passage });
    expect(putBack({ question: "Why?" })).toBe(false);
  });
});
