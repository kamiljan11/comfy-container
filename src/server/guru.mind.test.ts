// How the book thinks (mind.json) is made of addresses: they have to exist, and to lead to the paragraphs
// they were taken from.
import { describe, expect, it } from "vitest";
import { openings } from "../../scripts/guru/opening";
import mind from "../data/guru/mind.json";
import { knowledge } from "./guru.knowledge";

const { places, note, ...said } = mind;

describe("how the book thinks", () => {
  it("points at the paragraphs it was read from", async () => {
    expect(note).toContain("never a claim");
    // another opening here: find where the paragraph stands now, correct the address, then the line
    expect(openings(await knowledge(), [{ raw: JSON.stringify(said) }])).toEqual(places);
    expect(Object.values(places)).not.toContain("");
  });

  it("has an address for every principle and every big word", () => {
    for (const line of [...mind.principles, ...Object.values(mind.words)])
      expect(line, line).toMatch(/\[[FS](\d{1,2}|[a-z])\.\d+\]/);
    expect(Object.keys(mind.words).length).toBeGreaterThanOrEqual(16);
  });

  it("stands in the part of the prompt that is the same for everybody", async () => {
    const { overview } = await knowledge();
    for (const line of [...mind.principles, ...mind.roots, ...mind.tone])
      expect(overview).toContain(line);
  });
});
