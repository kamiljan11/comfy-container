import { describe, expect, it } from "vitest";
import chatFacts from "../data/chatFacts.json";
import { PROJECTS } from "../data/projects";
import { daysBetween, staleMessages } from "./factAge";

describe("staleMessages", () => {
  const at = (checked: string) => staleMessages([{ name: "open-to", checked }], "2027-03-23", 90);

  it("is silent up to the limit and speaks the day after", () => {
    expect(daysBetween("2026-12-23", "2027-03-23")).toBe(90);
    expect(at("2026-12-23")).toEqual([]);
    expect(at("2026-12-22")).toHaveLength(1);
  });

  it("says in plain words what is old, how old, and what to do", () => {
    const [message] = at("2026-12-01");
    expect(message).toContain('"open-to" was last checked on 2026-12-01, 112 days ago');
    expect(message).toContain("Hold it against its source");
  });

  it("reports a date from the future and a missing one instead of passing them", () => {
    expect(at("2027-04-01")[0]).toContain("in the future");
    expect(at("")[0]).toContain('no valid "checked" date');
  });

  // The age itself is not tested against the clock here: it would turn every unrelated pull request
  // red on day 91. `npm run check:chat-facts` does that, once a week, on Kamil's laptop.
  it("the real data carries dates the check can read", () => {
    const all = [...chatFacts.facts, ...chatFacts.sections, ...PROJECTS];
    for (const { checked } of all) expect(daysBetween(checked, checked)).toBe(0);
  });
});
