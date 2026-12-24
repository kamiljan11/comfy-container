import { describe, expect, it } from "vitest";
import file from "../data/workday.json";
import { WORKDAY_COPY } from "../content/workday";
import { minuteOf, ownerWrote, summarise } from "../../scripts/workday-core";
import {
  clock,
  laneWorks,
  middle,
  playAt,
  readWorkDay,
  readingAt,
  ridge,
  stretches,
  type Lane,
} from "./workday";

const DAY = "2026-12-23";
const at = (time: string) => `${DAY}T${time}:00.000Z`;

describe("counting a day (scripts/workday-core)", () => {
  it("takes the minute only from the day it counts", () => {
    expect(minuteOf(at("09:29"), DAY)).toBe(569);
    expect(minuteOf("2026-12-24T09:29:00.000Z", DAY)).toBeNull();
    expect(minuteOf(undefined, DAY)).toBeNull();
  });

  it("counts a message as the owner's only when he wrote words", () => {
    const message = (content: unknown, more = {}) => ({
      type: "user",
      origin: { kind: "human" },
      message: { content },
      ...more,
    });
    const note = "<system-reminder>\nadded by the app\n</system-reminder>";
    expect(ownerWrote(message("do it"))).toBe(true);
    expect(ownerWrote(message([{ type: "text", text: `${note} do it` }]))).toBe(true);
    expect(ownerWrote(message(note))).toBe(false);
    expect(ownerWrote(message([{ type: "image" }]))).toBe(false);
    expect(ownerWrote(message("done", { origin: { kind: "task-notification" } }))).toBe(false);
    expect(ownerWrote(message("do it", { isMeta: true }))).toBe(false);
    expect(ownerWrote({ type: "assistant", message: { content: "do it" } })).toBe(false);
  });

  const talk = (from: number, minutes: number) =>
    new Set(Array.from({ length: minutes }, (_, i) => from + i));
  const conversation = (more = {}) => ({
    answers: talk(0, 30),
    owner: [],
    agents: [],
    stopped: [],
    ...more,
  });

  it("counts an agent once in each ten minutes and never prints a conversation's id", () => {
    const out = summarise({
      day: DAY,
      conversations: new Map([
        [
          "secret-id",
          conversation({ agents: [talk(0, 12), talk(5, 2)], owner: [3], stopped: [15] }),
        ],
        ["short-id", conversation({ answers: talk(0, 5) })],
        ["silent-id", conversation({ answers: new Set() })],
      ]),
      lanes: { "secret-id": "laptop" },
      published: [],
    });
    expect(out.lanes[0].agents.startsWith("2 1 0")).toBe(true);
    expect(out.lanes[0].talking).toBe(`1${"0".repeat(23)}`);
    expect(out.totals).toEqual({
      conversations: 1,
      shorter: 1,
      agents: 2,
      busiestStep: 0,
      ownerMessages: 1,
      stopped: 1,
    });
    expect(JSON.stringify(out)).not.toContain("-id");
  });

  it("writes the hours of the owner's messages only when asked, their number always", () => {
    const input = {
      day: DAY,
      conversations: new Map([["a", conversation({ owner: [3, 25] })]]),
      lanes: { a: "laptop" },
      published: [],
    };
    expect(summarise(input)).not.toHaveProperty("owner");
    expect(summarise(input).totals.ownerMessages).toBe(2);
    expect(summarise({ ...input, ownerHours: true }).owner?.startsWith("1 0 1 0")).toBe(true);
  });

  it("stops at a long conversation without a name, and at a commit without a pull request", () => {
    const conversations = new Map([["a", conversation()]]);
    expect(() => summarise({ day: DAY, conversations, lanes: {}, published: [] })).toThrow(
      /no lane/,
    );
    expect(() =>
      summarise({
        day: DAY,
        conversations,
        lanes: { a: "x" },
        published: [{ minute: 1, pr: NaN }],
      }),
    ).toThrow(/pull request/);
  });
});

describe("the day on the page", () => {
  const day = readWorkDay(file);
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

  it("has totals that agree with the rows they sum up", () => {
    expect(day.totals.conversations).toBe(day.lanes.length);
    expect(day.totals.agents).toBe(sum(day.lanes.map((l) => l.agentsTotal)));
    if (day.owner) expect(day.totals.ownerMessages).toBe(sum(day.owner));
    expect(day.totals.stopped).toBe(sum(day.stopped));
    const agents = day.stopped.map((_, s) => readingAt(day, s).agents);
    expect(agents[day.totals.busiestStep]).toBe(Math.max(...agents));
  });

  it.each(["en", "pl"] as const)("has words for every row and result in %s", (lang) => {
    const t = WORKDAY_COPY[lang];
    expect(Object.keys(t.lanes).sort()).toEqual(day.lanes.map((l) => l.id).sort());
    for (const r of t.results) expect(day.published.map((p) => p.pr)).toContain(r.pr);
    // the title and the lead say these in words
    expect(day.day).toBe("2026-12-23");
    expect(day.lanes).toHaveLength(8);
  });

  it("shows a conversation by the whole hour", () => {
    for (const lane of file.lanes) expect(lane.talking).toMatch(/^[01]{24}$/);
    const hours = day.lanes[0].talking;
    expect(hours.every((on, s) => on === hours[s - (s % 6)])).toBe(true);
  });

  it("refuses a list that does not cover the day", () => {
    expect(() => readWorkDay({ ...file, owner: "1 2 3" })).toThrow(/owner/);
    expect(() => readWorkDay({ ...file, stopped: file.stopped.replace(/^0/, "-1") })).toThrow(
      /stopped/,
    );
  });
});

describe("reading one moment", () => {
  const lane = (more: Partial<Lane>): Lane => ({
    id: "x",
    talking: [false],
    agents: [0],
    peak: 0,
    agentsTotal: 0,
    ...more,
  });
  const talks = lane({ talking: [true] });
  const waits = lane({ agents: [3] });

  it("counts a conversation as working when it answers or its agents do", () => {
    expect(laneWorks(talks, 0)).toBe(true);
    expect(laneWorks(waits, 0)).toBe(true);
    expect(laneWorks(lane({}), 0)).toBe(false);
    const day = { ...readWorkDay(file), lanes: [talks, waits, lane({})], stopped: [4], owner: [2] };
    expect(readingAt(day, 0)).toEqual({ conversations: 2, agents: 3, stopped: 4, owner: 2 });
  });
});

describe("the playing clock", () => {
  const clip = { from: 0, to: 9, steps: 10, dayMs: 1000 };

  it("starts in the middle of the first step and moves with the time", () => {
    expect(playAt(clip, 0)).toEqual({ at: 0.05, step: 0, done: false });
    expect(playAt(clip, 500).step).toBe(5);
    expect(playAt(clip, 500).done).toBe(false);
  });

  it("ends exactly on the last step, however late the frame comes", () => {
    const end = { at: middle(9, 10), step: 9, done: true };
    expect(playAt(clip, 900)).toEqual(end);
    expect(playAt(clip, 60_000)).toEqual(end);
  });
});

describe("drawing", () => {
  it("writes the clock with two digits", () => {
    expect(clock(0)).toBe("00:00");
    expect(clock(569)).toBe("09:29");
    expect(clock(1440)).toBe("24:00");
  });

  it("draws a lane as high as its agents, from one end of the day to the other", () => {
    const lane: Lane = { id: "x", talking: [], agents: [0, 2, 1], peak: 2, agentsTotal: 3 };
    expect(ridge(lane)).toBe("M0 2L0.5 2L1.5 0L2.5 1L3 2");
  });

  it("joins neighbouring steps into one stretch", () => {
    expect(stretches([true, true, false, true])).toEqual([
      [0, 2],
      [3, 4],
    ]);
    expect(stretches([false])).toEqual([]);
  });
});
