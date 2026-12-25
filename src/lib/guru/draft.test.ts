import { describe, expect, it } from "vitest";
import { afterStop } from "./draft";

describe("a stopped question", () => {
  const passage = { book: "full" as const, id: "x", block: 9, shown: "Many", words: "Many" };

  it("comes back into an empty field with its passage", () => {
    expect(afterStop({ text: " ", passage: null }, { question: "Why?", passage })).toEqual({
      text: "Why?",
      passage,
    });
    expect(afterStop({ text: "", passage: null }, { question: "Why?" })).toEqual({
      text: "Why?",
      passage: null,
    });
  });

  it("never comes over something the reader has begun", () => {
    expect(afterStop({ text: "And", passage: null }, { question: "Why?", passage })).toBeNull();
    expect(afterStop({ text: "", passage }, { question: "Why?" })).toBeNull();
  });
});
