import { describe, expect, it } from "vitest";
import { GURU_COPY } from "./copy";
import { whenAgain } from "./when";

describe("the answers left today", () => {
  it("are said in good Polish and English", () => {
    const { pl, en } = GURU_COPY;
    expect([1, 2, 4, 5].map((n) => pl.left(n, "jutro o 01:00"))).toEqual([
      "Zostało 1 pytanie na dziś, nowe jutro o 01:00.",
      "Zostały 2 pytania na dziś, nowe jutro o 01:00.",
      "Zostały 4 pytania na dziś, nowe jutro o 01:00.",
      "Zostało 5 pytań na dziś, nowe jutro o 01:00.",
    ]);
    expect([1, 2].map((n) => en.left(n, "tomorrow at 00:00"))).toEqual([
      "1 question left today, new ones tomorrow at 00:00.",
      "2 questions left today, new ones tomorrow at 00:00.",
    ]);
  });

  it("start anew at an hour on the reader's own clock", () => {
    const at = Date.UTC(2026, 11, 26);
    const noon = Date.UTC(2026, 11, 25, 12);
    expect(whenAgain(at, noon, "pl", "Europe/Warsaw")).toBe("jutro o 01:00");
    expect(whenAgain(at, Date.UTC(2026, 11, 25, 23, 30), "pl", "Europe/Warsaw")).toBe(
      "dziś o 01:00",
    );
    expect(whenAgain(at, noon, "en", "Atlantic/Reykjavik")).toBe("tomorrow at 00:00");
    expect(whenAgain(at, noon, "en", "America/New_York")).toBe("today at 19:00");
  });

  it("promise nothing for money", () =>
    expect(
      JSON.stringify([
        GURU_COPY,
        GURU_COPY.pl.noneLeft.reader(""),
        GURU_COPY.pl.noneLeft.network(""),
        GURU_COPY.en.noneLeft.reader(""),
        GURU_COPY.en.noneLeft.network(""),
      ]),
    ).not.toMatch(/płat|zapłac|kup|premium|\bpay|\bbuy|subscri/i));
});
