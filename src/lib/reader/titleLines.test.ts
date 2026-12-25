import { describe, expect, it } from "vitest";
import { titleLines } from "./titleLines";

describe("titleLines", () => {
  it("leaves a title that fits on one line", () => {
    expect(titleLines("What is the Essence of Suffering?")).toEqual([
      "What is the Essence of Suffering?",
    ]);
    expect(titleLines("Supercalifragilisticexpialidocious-and-more")).toHaveLength(1);
  });
  it("divides a longer one into two even lines, without losing a letter", () => {
    const title = "What is the Evolution of the Consciousness?";
    expect(titleLines(title)).toEqual(["What is the Evolution", "of the Consciousness?"]);
    expect(titleLines(title).join(" ")).toBe(title);
  });
});
