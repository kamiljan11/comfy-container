import { describe, expect, it } from "vitest";
import { stepNameLines } from "./stairsLabel";

describe("stepNameLines", () => {
  it("keeps a name that fits the step on one line", () => {
    expect(stepNameLines("Aplikacje", 86)).toEqual(["Aplikacje", ""]);
    expect(stepNameLines("Claude sam", 104)).toEqual(["Claude sam", ""]);
  });

  it("breaks a name too wide for a narrower step after its first word", () => {
    // six steps on the drawing make each 86 px: "Claude sam" ran into the next step
    expect(stepNameLines("Claude sam", 86)).toEqual(["Claude", "sam"]);
    expect(stepNameLines("Claude robi pracę sam", 104)).toEqual(["Claude", "robi pracę sam"]);
  });

  it("never splits a single word, however long", () => {
    expect(stepNameLines("zaawansowane", 86)).toEqual(["zaawansowane", ""]);
  });
});
