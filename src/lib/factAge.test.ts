import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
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
    // Date.parse would read the second one as 2 March
    for (const wrong of ["", "2027-02-30", "01.04.2027"])
      expect(at(wrong)[0]).toContain('no valid "checked" date');
  });

  // The age itself is not tested against the clock here: it would turn every unrelated pull request
  // red on day 91. scripts/check-chat-facts.mjs does that, outside this suite (docs/RUNBOOK.md).
  it("the real data carries dates the check can read", () => {
    const all = [...chatFacts.facts, ...chatFacts.sections, ...PROJECTS];
    for (const { checked } of all) expect(daysBetween(checked, checked)).toBe(0);
  });
});

describe("scripts/check-chat-facts.mjs", () => {
  const dirs: string[] = [];
  afterEach(() => {
    for (const d of dirs.splice(0)) rmSync(d, { recursive: true });
  });
  /** A copy with its own facts, so the result does not depend on today's data. */
  const copy = (facts: string) => {
    const dir = mkdtempSync(join(tmpdir(), "chat-facts-"));
    dirs.push(dir);
    for (const d of ["scripts", "src/data", "src/lib"])
      mkdirSync(join(dir, d), { recursive: true });
    cpSync("scripts/check-chat-facts.mjs", join(dir, "scripts/check-chat-facts.mjs"));
    cpSync("src/lib/factAge.ts", join(dir, "src/lib/factAge.ts"));
    writeFileSync(join(dir, "src/data/projects.json"), "[]");
    writeFileSync(join(dir, "src/data/chatFacts.json"), facts);
    return dir;
  };
  const GOOD = JSON.stringify({
    maxAgeDays: 90,
    facts: [{ id: "where", checked: "2026-12-23" }],
    sections: [],
  });
  const run = (dir: string, ...args: string[]) => {
    const r = spawnSync(process.execPath, [join(dir, "scripts/check-chat-facts.mjs"), ...args], {
      encoding: "utf8",
    });
    return { code: r.status, out: r.stdout, err: r.stderr };
  };

  it("0 when all is fresh, 1 when a fact is too old", () => {
    const dir = copy(GOOD);
    expect(run(dir, "2026-12-24").code).toBe(0);
    const old = run(dir, "2027-06-01");
    expect(old.code).toBe(1);
    expect(old.out).toContain('"where" was last checked on 2026-12-23');
  });

  it.each(["01.04.2027", "abc", "2027-02-30"])("2 and a plain sentence for the date %s", (date) => {
    const r = run(copy(GOOD), date);
    expect(r.code).toBe(2);
    expect(r.err).toContain(`"${date}" is not a date`);
    expect(r.out).toBe("");
  });

  it("2 and a plain sentence when a file cannot be read", () => {
    const r = run(copy("{ broken"), "2026-12-24");
    expect(r.code).toBe(2);
    expect(r.err).toMatch(/^The check did not run: .*chatFacts\.json/);
    expect(r.err).not.toContain("    at ");
  });
});
