import { describe, expect, it } from "vitest";
import { MAX_SOURCE_CHARS, toLeadInput } from "./leadInput";
import { MAX_RAW_CHARS } from "./serviceForm";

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

  it("carries a service form only when one was sent, cut to the fields it really has", () => {
    expect(toLeadInput({ message: "hej" })).not.toHaveProperty("form");
    const { form } = toLeadInput({
      form: {
        slug: "szkolenia-ai-dla-firm",
        lang: "en",
        company: 7,
        answers: { place: "online", today: ["claude", 3], goal: "x".repeat(9000), extra: "?" },
      },
    });
    expect(form).toEqual({
      slug: "szkolenia-ai-dla-firm",
      lang: "en",
      company: "",
      answers: {
        place: "online",
        town: "",
        people: "",
        today: ["claude"],
        goal: "x".repeat(MAX_RAW_CHARS),
      },
    });
  });

  it("keeps an unknown form visible as one, so the server can refuse it", () => {
    for (const form of [{}, { slug: "integracje" }, { slug: 4, answers: "x" }, []])
      expect(toLeadInput({ form }).form).toEqual({
        slug: "",
        lang: "pl",
        company: "",
        answers: {},
      });
    expect(toLeadInput({ form: null })).not.toHaveProperty("form");
  });

  it("bounds the source", () => {
    const long = `/${"a".repeat(300)}`;
    expect(toLeadInput({ source: long }).source).toHaveLength(MAX_SOURCE_CHARS);
    expect(toLeadInput({ source: long.slice(0, MAX_SOURCE_CHARS) }).source).toBe(
      long.slice(0, MAX_SOURCE_CHARS),
    );
  });
});
