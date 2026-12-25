import { describe, expect, it } from "vitest";
import { HELP, helpFor, shortHelp } from "./help";

describe("help lines", () => {
  it("begin with the countries of the reader's language, and leave none out", () => {
    expect(helpFor("pl").map((c) => c.id)).toEqual(["pl", "is", "other"]);
    expect(helpFor("en").map((c) => c.id)).toEqual(["is", "other", "pl"]);
    expect(helpFor("en")).toHaveLength(HELP.length);
  });

  it("are the same lines in the short row", () => {
    const row = (lang: "pl" | "en") =>
      shortHelp(lang).map(({ shown, short }) => short?.[lang] ?? shown);
    expect(row("pl")).toEqual(["112", "800 70 2222", "116 111 (dzieci i młodzież)", "inne kraje"]);
    expect(row("en")).toEqual([
      "112",
      "1717 (Iceland)",
      "116 123 (UK, Ireland)",
      "988 (USA, Canada)",
      "elsewhere",
    ]);
    const all = HELP.flatMap((c) => c.lines);
    for (const line of [...shortHelp("pl"), ...shortHelp("en")]) expect(all).toContain(line);
  });
});
