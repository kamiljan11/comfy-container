import { describe, expect, it } from "vitest";
import { toSuggestInput } from "./suggestInput";

describe("toSuggestInput", () => {
  it("keeps strings and turns anything else into empty strings", () => {
    expect(toSuggestInput({ word: "RAG", email: 5, consent: true, extra: "x" })).toEqual({
      kind: "",
      word: "RAG",
      context: "",
      email: "",
      consent: "",
      hp: "",
    });
  });
  it("survives a body that is not an object", () => {
    expect(toSuggestInput(null).word).toBe("");
    expect(toSuggestInput("x").word).toBe("");
  });
});
