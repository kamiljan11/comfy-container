import { describe, expect, it } from "vitest";
import { MAX_SOURCE_CHARS, toLeadInput } from "./leadInput";

describe("toLeadInput", () => {
  it("keeps string fields and the transcript array", () => {
    const transcript = [{ role: "user", content: "hej" }];
    expect(
      toLeadInput({
        name: "Jan",
        email: "jan@example.pl",
        message: "Pomocy",
        transcript,
        hp: "",
        source: "/kontakt",
      }),
    ).toEqual({
      name: "Jan",
      email: "jan@example.pl",
      message: "Pomocy",
      transcript,
      hp: "",
      source: "/kontakt",
    });
  });

  it("turns anything that is not a string into an empty string, and a non-array transcript into []", () => {
    expect(
      toLeadInput({ name: 1, email: null, message: {}, transcript: "x", hp: true, source: [] }),
    ).toEqual({ name: "", email: "", message: "", transcript: [], hp: "", source: "" });
  });

  it("accepts a body that is not an object at all", () => {
    for (const body of [null, undefined, "x", 3]) {
      expect(toLeadInput(body)).toEqual({
        name: "",
        email: "",
        message: "",
        transcript: [],
        hp: "",
        source: "",
      });
    }
  });

  it("bounds the source", () => {
    const long = `/${"a".repeat(300)}`;
    expect(toLeadInput({ source: long }).source).toHaveLength(MAX_SOURCE_CHARS);
    expect(toLeadInput({ source: long.slice(0, MAX_SOURCE_CHARS) }).source).toBe(
      long.slice(0, MAX_SOURCE_CHARS),
    );
  });
});
