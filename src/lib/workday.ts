/**
 * The figures behind the "one day" section of the home page: one real day of Claude Code records, counted in
 * steps of ten minutes by scripts/workday.mjs (docs/WORKDAY.md). Pure functions; the drawing is
 * src/components/WorkDay.tsx and the words are src/content/workday.ts.
 */

export type Lane = {
  id: string;
  /** Per step: did the conversation itself answer in the hour this step belongs to. */
  talking: boolean[];
  /** Per step: how many of its agents were at work. */
  agents: number[];
  /** The most agents at once, which sets the height of the lane. */
  peak: number;
  agentsTotal: number;
};

export type WorkDay = {
  day: string;
  /** Minutes in one step. */
  step: number;
  steps: number;
  lanes: Lane[];
  /** Messages from the owner per step; missing when the file keeps his hours private. */
  owner?: number[];
  stopped: number[];
  published: { minute: number; pr: number }[];
  totals: {
    conversations: number;
    shorter: number;
    agents: number;
    busiestStep: number;
    ownerMessages: number;
    stopped: number;
  };
};

/** The file as the script writes it: a list of counts is one line of text. */
export type WorkDayFile = Omit<WorkDay, "steps" | "lanes" | "owner" | "stopped"> & {
  lanes: { id: string; talking: string; agents: string; agentsTotal: number }[];
  owner?: string;
  stopped: string;
};

export function readWorkDay(file: WorkDayFile): WorkDay {
  const steps = (24 * 60) / file.step;
  const counts = (text: string, of: string): number[] => {
    const list = text.split(" ").map(Number);
    if (list.length !== steps || list.some((n) => !Number.isInteger(n) || n < 0))
      throw new Error(`workday.json: "${of}" is not ${String(steps)} whole numbers`);
    return list;
  };
  return {
    ...file,
    steps,
    owner: file.owner === undefined ? undefined : counts(file.owner, "owner"),
    stopped: counts(file.stopped, "stopped"),
    lanes: file.lanes.map((lane) => {
      const agents = counts(lane.agents, lane.id);
      return {
        ...lane,
        agents,
        peak: Math.max(...agents),
        talking: Array.from(
          { length: steps },
          (_, s) => lane.talking[Math.floor((s * file.step) / 60)] === "1",
        ),
      };
    }),
  };
}

export type Reading = {
  conversations: number;
  agents: number;
  stopped: number;
  owner?: number;
};

export const laneWorks = (lane: Lane, step: number): boolean =>
  lane.talking[step] || lane.agents[step] > 0;

/** What was going on in one step (the conversations: in its hour). */
export function readingAt(day: WorkDay, step: number): Reading {
  return {
    conversations: day.lanes.filter((lane) => laneWorks(lane, step)).length,
    agents: day.lanes.reduce((sum, lane) => sum + lane.agents[step], 0),
    stopped: day.stopped[step],
    owner: day.owner?.[step],
  };
}

/** 569 -> "09:29". */
export function clock(minute: number): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(Math.floor(minute / 60))}:${two(minute % 60)}`;
}

/** The outline of a lane, one unit wide per step and one unit high per agent, standing on y = peak. */
export function ridge(lane: Lane): string {
  const points = lane.agents.map((n, s) => `${String(s + 0.5)} ${String(lane.peak - n)}`);
  return `M0 ${String(lane.peak)}L${points.join("L")}L${String(lane.agents.length)} ${String(lane.peak)}`;
}

/** The steps in which the conversation answered, as stretches [from, to) of neighbouring steps. */
export function stretches(talking: boolean[]): [number, number][] {
  const out: [number, number][] = [];
  talking.forEach((on, s) => {
    if (!on) return;
    const last = out.at(-1);
    if (last?.[1] === s) last[1] = s + 1;
    else out.push([s, s + 1]);
  });
  return out;
}

/** Where the needle stands at a step: the middle of its ten minutes, as a share of the day. */
export const middle = (step: number, steps: number): number => (step + 0.5) / steps;

/** The playing clock: where the needle is after `elapsed` ms, on the way from one step to another. */
export function playAt(
  { from, to, steps, dayMs }: { from: number; to: number; steps: number; dayMs: number },
  elapsed: number,
): { at: number; step: number; done: boolean } {
  const end = middle(to, steps);
  const at = Math.min(middle(from, steps) + elapsed / dayMs, end);
  return { at, step: Math.min(Math.floor(at * steps), to), done: at >= end };
}
