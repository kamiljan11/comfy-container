import { describe, expect, it } from "vitest";
import { intro } from "../content/kurs/pl";
import {
  heroLinesFor,
  HERO,
  TIMING,
  builtParts,
  heroTerminalEndMs,
  heroTerminalFrame,
  introFrame,
  introPlan,
  type IntroScript,
} from "./kursIntro";

const s: IntroScript = {
  prompt: "abcd",
  agents: [{ tools: 2 }, { tools: 3 }],
  verbs: ["A", "B"],
};

describe("introPlan", () => {
  it("lays the phases end to end", () => {
    const p = introPlan(s);
    expect(p.typeEndMs).toBe(TIMING.bootMs + 4 * TIMING.perCharMs); // 530
    expect(p.planAtMs).toBe(530 + TIMING.afterPromptMs); // 830
    expect(p.agentStartMs).toEqual([1080, 1170]);
    expect(p.agentEndMs).toEqual([1080 + 2 * 140, 1170 + 3 * 140]); // 1360, 1590
    expect(p.doneAtMs).toBe(1590 + TIMING.doneDelayMs);
    expect(p.dockAtMs).toBe(p.doneAtMs + TIMING.doneHoldMs);
    expect(p.endMs).toBe(p.dockAtMs + TIMING.dockMs);
  });

  it("works without agents and ignores negative or fractional tool counts", () => {
    const p = introPlan({ prompt: "", agents: [], verbs: [] });
    expect(p.doneAtMs).toBe(p.planAtMs + TIMING.doneDelayMs);
    const q = introPlan({ prompt: "", agents: [{ tools: -3 }, { tools: 1.9 }], verbs: [] });
    expect(q.agentEndMs).toEqual([q.agentStartMs[0], q.agentStartMs[1] + 140]);
  });

  it("keeps the real intro under five seconds", () => {
    expect(introPlan(intro).endMs).toBeLessThan(5000);
  });
});

describe("introFrame", () => {
  it("starts empty", () => {
    const f = introFrame(s, 0);
    expect(f).toMatchObject({ phase: "type", typed: 0, showPlan: false, tokens: 0, seconds: 0 });
    expect(f.agents).toEqual([
      { started: false, tools: 0, done: false },
      { started: false, tools: 0, done: false },
    ]);
  });

  it("types the prompt one character per tick and stops at its end", () => {
    expect(introFrame(s, TIMING.bootMs + TIMING.perCharMs - 1).typed).toBe(0);
    expect(introFrame(s, TIMING.bootMs + TIMING.perCharMs).typed).toBe(1);
    expect(introFrame(s, 529).typed).toBe(3);
    expect(introFrame(s, 5000).typed).toBe(4);
  });

  it("shows the plan, then ticks each agent's tools until it is done", () => {
    expect(introFrame(s, 829).showPlan).toBe(false);
    const f = introFrame(s, 1230); // agent 0: 150 ms in, agent 1: 60 ms in
    expect(f.phase).toBe("agents");
    expect(f.showPlan).toBe(true);
    expect(f.agents).toEqual([
      { started: true, tools: 1, done: false },
      { started: true, tools: 0, done: false },
    ]);
    expect(f.tokens).toBe(1 * TIMING.tokensPerTool + 4 * TIMING.tokensPerChar);
    const g = introFrame(s, 1360);
    expect(g.agents[0]).toEqual({ started: true, tools: 2, done: true });
    expect(introFrame(s, 1589).agents[1].done).toBe(false);
    expect(introFrame(s, 1590).agents[1]).toEqual({ started: true, tools: 3, done: true });
  });

  it("rotates the status verb and counts seconds from the first agent", () => {
    expect(introFrame(s, 1080).verb).toBe("A");
    expect(introFrame(s, 1080 + TIMING.verbMs).verb).toBe("B");
    expect(introFrame(s, 1080 + 2 * TIMING.verbMs).verb).toBe("A");
    expect(introFrame(s, 1080 + 999).seconds).toBe(0);
    expect(introFrame(s, 1080 + 1000).seconds).toBe(1);
    expect(introFrame({ ...s, verbs: [] }, 2000).verb).toBe("");
  });

  it("walks through done, dock and end at the planned times", () => {
    const p = introPlan(s);
    expect(introFrame(s, p.doneAtMs - 1).phase).toBe("agents");
    expect(introFrame(s, p.doneAtMs).phase).toBe("done");
    expect(introFrame(s, p.dockAtMs - 1).phase).toBe("done");
    expect(introFrame(s, p.dockAtMs).phase).toBe("dock");
    expect(introFrame(s, p.endMs - 1).phase).toBe("dock");
    expect(introFrame(s, p.endMs).phase).toBe("end");
  });
});

describe("heroTerminalFrame", () => {
  const lines = [
    { cmd: "ab", out: "one" },
    { cmd: "c", out: "two" },
  ];
  // line 1: types 600..710, prints at 960; line 2 starts 1660, typed 1715, prints 1965

  it("shows nothing before it starts", () => {
    expect(heroTerminalFrame(lines, HERO.startMs - 1)).toEqual({
      lines: [],
      typing: false,
      finished: 0,
    });
  });

  it("types a command, then prints its output", () => {
    expect(heroTerminalFrame(lines, 600)).toEqual({
      lines: [{ cmd: "", out: null }],
      typing: true,
      finished: 0,
    });
    expect(heroTerminalFrame(lines, 655).lines).toEqual([{ cmd: "a", out: null }]);
    expect(heroTerminalFrame(lines, 959).lines).toEqual([{ cmd: "ab", out: null }]);
    expect(heroTerminalFrame(lines, 960)).toEqual({
      lines: [{ cmd: "ab", out: "one" }],
      typing: false,
      finished: 1,
    });
  });

  it("waits between lines and ends with every output printed", () => {
    expect(heroTerminalFrame(lines, 1659).lines).toHaveLength(1);
    expect(heroTerminalFrame(lines, 1660).lines).toEqual([
      { cmd: "ab", out: "one" },
      { cmd: "", out: null },
    ]);
    const end = heroTerminalEndMs(lines);
    expect(end).toBe(1965);
    expect(heroTerminalFrame(lines, end - 1).finished).toBe(1);
    expect(heroTerminalFrame(lines, end)).toEqual({
      lines: [
        { cmd: "ab", out: "one" },
        { cmd: "c", out: "two" },
      ],
      typing: false,
      finished: 2,
    });
  });

  it("ends at the start time when there are no lines", () => {
    expect(heroTerminalEndMs([])).toBe(HERO.startMs);
  });
});

describe("builtParts", () => {
  const lines = [
    { cmd: "a", out: "1", builds: "title" },
    { cmd: "b", out: "2" },
    { cmd: "c", out: "3", builds: "stairs" },
  ];
  it("names the parts of the lines that have printed, skipping lines that build nothing", () => {
    expect(builtParts(lines, 0)).toEqual([]);
    expect(builtParts(lines, 1)).toEqual(["title"]);
    expect(builtParts(lines, 2)).toEqual(["title"]);
    expect(builtParts(lines, 3)).toEqual(["title", "stairs"]);
  });

  it("builds every part of the real hero, the stairs last", () => {
    const parts = builtParts(intro.heroLines, intro.heroLines.length);
    expect(parts).toEqual(["title", "facts", "actions", "stairs"]);
  });
});

describe("heroLinesFor", () => {
  const lines = [
    { cmd: "a", out: "1", builds: "title" },
    { cmd: "b", out: "2" },
    { cmd: "c", out: "3", builds: "stairs" },
  ];
  it("a phone drops the line that draws the stairs, and only that one", () => {
    expect(heroLinesFor(lines, true).map((l) => l.cmd)).toEqual(["a", "b"]);
  });
  it("a larger screen keeps every line", () => {
    expect(heroLinesFor(lines, false)).toBe(lines);
  });
});
