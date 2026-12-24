/**
 * The counting behind scripts/workday.mjs, without files, so that it can be tested. Node runs this file as
 * it is (type stripping), so it uses only types that disappear.
 */

export const STEP = 10;
export const STEPS = (24 * 60) / STEP;
const HOURS = 24;
/** A conversation with fewer minutes of work than this is counted, not drawn. */
export const MIN_MINUTES = 30;

export type Conversation = {
  /** Minutes of the day in which it answered. */
  answers: Set<number>;
  /** The minute of every message from the owner. */
  owner: number[];
  /** For each agent, the minutes in which it answered. */
  agents: Set<number>[];
  /** The minute of every time a check blocked something. */
  stopped: number[];
};

type Published = { minute: number; pr: number };

/** What the counting reads from one record; the rest of a record is not looked at. */
export type LogRecord = {
  type?: string;
  isMeta?: boolean;
  origin?: { kind?: string };
  message?: { content?: unknown };
};

/** Minute of the day (UTC, which is also the time in Iceland), or null for another day. */
export function minuteOf(timestamp: unknown, day: string): number | null {
  if (typeof timestamp !== "string" || !timestamp.startsWith(`${day}T`)) return null;
  return Number(timestamp.slice(11, 13)) * 60 + Number(timestamp.slice(14, 16));
}

const textOf = (part: unknown): string => {
  if (typeof part === "string") return part;
  const { type, text } = (part ?? {}) as { type?: unknown; text?: unknown };
  return type === "text" && typeof text === "string" ? text : "";
};

/**
 * True for a message the owner wrote. The app marks its origin; notes the app adds in front of or instead of
 * his words are cut off first, so a record that holds only such a note does not count.
 */
export function ownerWrote(record: LogRecord): boolean {
  if (record.type !== "user" || record.isMeta || record.origin?.kind !== "human") return false;
  const content = record.message?.content;
  const text = (Array.isArray(content) ? content : [content]).map(textOf).join("\n");
  return text.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "").trim() !== "";
}

const stepOf = (minute: number) => Math.floor(minute / STEP);
const zeros = () => new Array<number>(STEPS).fill(0);
const total = (list: number[]) => list.reduce((a, b) => a + b, 0);

function countSteps(minutes: number[]): number[] {
  const steps = zeros();
  for (const m of minutes) steps[stepOf(m)] += 1;
  return steps;
}

/**
 * Turns the minutes of every conversation into the figures of the page (src/lib/workday.ts reads them). The
 * hours of the owner's messages are left out unless `ownerHours` asks for them; their total is always there.
 */
export function summarise({
  day,
  conversations,
  lanes,
  published,
  ownerHours = false,
}: {
  day: string;
  conversations: Map<string, Conversation>;
  /** conversation id -> lane id; the conversation id stays out of the result */
  lanes: Record<string, string>;
  published: Published[];
  ownerHours?: boolean;
}) {
  const active = [...conversations].filter(([, c]) => c.answers.size > 0 || c.agents.length > 0);
  const long = active.filter(([, c]) => c.answers.size >= MIN_MINUTES);
  const unnamed = long.filter(([id]) => !lanes[id]).map(([id]) => id);
  if (unnamed.length > 0) throw new Error(`no lane for: ${unnamed.join(", ")}`);
  if (published.some((p) => !Number.isInteger(p.pr)))
    throw new Error("a commit without a pull request number");

  const all = zeros();
  const drawn = long
    .map(([id, c]) => {
      const working = zeros();
      for (const agent of c.agents)
        for (const s of new Set([...agent].map(stepOf))) {
          working[s] += 1;
          all[s] += 1;
        }
      const hours = new Set([...c.answers].map((m) => Math.floor(m / 60)));
      return {
        id: lanes[id],
        // one character for each hour: 1 = the conversation itself answered. Not finer on purpose: a short
        // answer after a silence mostly follows a message, so ten minutes would show when the owner wrote.
        talking: Array.from({ length: HOURS }, (_, h) => (hours.has(h) ? "1" : "0")).join(""),
        agents: working.join(" "),
        agentsTotal: c.agents.length,
      };
    })
    .sort(
      (a, b) => a.talking.indexOf("1") - b.talking.indexOf("1") || b.agentsTotal - a.agentsTotal,
    );

  const owner = countSteps(long.flatMap(([, c]) => c.owner));
  const stopped = countSteps(long.flatMap(([, c]) => c.stopped));
  return {
    day,
    step: STEP,
    lanes: drawn,
    ...(ownerHours ? { owner: owner.join(" ") } : {}),
    stopped: stopped.join(" "),
    published,
    totals: {
      conversations: drawn.length,
      shorter: active.length - long.length,
      agents: total(drawn.map((l) => l.agentsTotal)),
      busiestStep: all.indexOf(Math.max(...all)),
      ownerMessages: total(owner),
      stopped: total(stopped),
    },
  };
}
