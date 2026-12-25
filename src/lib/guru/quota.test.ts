import { describe, expect, it } from "vitest";
import { GURU_COPY } from "./copy";
import { countStopped, currentQuota, setQuota } from "./talk";
import { whenAgain } from "./when";

describe("the answers left today", () => {
  it("are said in good Polish and English", () => {
    const { pl, en } = GURU_COPY;
    expect([1, 2, 4, 5].map(pl.left)).toEqual([
      "Zostało 1 pytanie na dziś",
      "Zostały 2 pytania na dziś",
      "Zostały 4 pytania na dziś",
      "Zostało 5 pytań na dziś",
    ]);
    expect([1, 2].map(en.left)).toEqual(["1 question left today", "2 questions left today"]);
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

  it("go down when an answer is stopped, and not below nothing", () => {
    setQuota(null);
    countStopped();
    expect(currentQuota()).toBeNull();
    setQuota({ left: 1, again: 7, by: "reader" });
    countStopped();
    countStopped();
    expect(currentQuota()).toEqual({ left: 0, again: 7, by: "reader" });
    setQuota(null);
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
