import { describe, expect, it } from "vitest";
import full from "../../data/books/full.json";
import type { Book } from "../books/model";
import { blockTexts } from "./notes";
import { readerPages } from "./pages";
import { pickVoice, sentencesOf } from "./speech";

const cut = (text: string) => sentencesOf(text).map((s) => text.slice(s.from, s.to));

describe("sentences to read aloud", () => {
  it("are whole, without the air between them", () => {
    expect(cut("Breathe in.  Hold it! What do you notice? ")).toEqual([
      "Breathe in.",
      "Hold it!",
      "What do you notice?",
    ]);
  });
  it("leave out a line that is only a sign", () => {
    expect(cut("…")).toEqual([]);
    expect(cut("")).toEqual([]);
  });
  it("lose no word of the book", () => {
    const letters = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, "");
    for (const page of readerPages(full as Book))
      for (const text of blockTexts(page)) expect(letters(cut(text).join(""))).toBe(letters(text));
  });
});

describe("the voice", () => {
  const voice = (lang: string, localService = true, isDefault = false) => ({
    lang,
    localService,
    default: isDefault,
  });
  it("is English and lives on the device", () => {
    expect(pickVoice([voice("pl-PL"), voice("en-US", false)])).toBeNull();
    expect(pickVoice([])).toBeNull();
    expect(pickVoice([voice("pl-PL"), voice("en_US")])?.lang).toBe("en_US");
  });
  it("is the one the reader has chosen on the device, then a British one", () => {
    expect(pickVoice([voice("en-GB"), voice("en-AU", true, true)])?.lang).toBe("en-AU");
    expect(pickVoice([voice("en-US"), voice("en-GB")])?.lang).toBe("en-GB");
  });
});
