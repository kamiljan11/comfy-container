#!/usr/bin/env node
/**
 * Reads one day of Claude Code records and writes the figures of the "one day" section on the home page
 * (src/data/workday.json). Records in, counts out: no title, text, path or name from a conversation ever
 * reaches the output, only how many of something happened in each ten minutes.
 *
 * The hours of the owner's messages are written only with --owner-hours.
 *
 *   node scripts/workday.mjs --day 2026-12-23 --lanes lanes.json --checks <dir with gates*.jsonl> <projects dir>...
 *
 * lanes.json stays outside this repository: { "<conversation id>": "<lane id from src/content/workday.ts>" }.
 * A conversation with at least MIN_MINUTES of work that has no lane stops the script, so a long one cannot be
 * left out silently. What each figure means and how to repeat it: docs/WORKDAY.md.
 */
import { createReadStream, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { basename, join, sep } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { minuteOf, ownerWrote, summarise } from "./workday-core.ts";

const { values, positionals: roots } = parseArgs({
  allowPositionals: true,
  options: {
    day: { type: "string" },
    lanes: { type: "string" },
    checks: { type: "string" },
    "owner-hours": { type: "boolean", default: false },
    out: {
      type: "string",
      default: fileURLToPath(new URL("../src/data/workday.json", import.meta.url)),
    },
  },
});
const { day, lanes: lanesFile, checks, out } = values;
if (!/^\d{4}-\d\d-\d\d$/.test(day ?? "") || !lanesFile || !checks || roots.length === 0) {
  console.error(
    "usage: workday.mjs --day YYYY-MM-DD --lanes lanes.json --checks <dir> <projects dir>...",
  );
  process.exit(2);
}

/** Calls back with every record of the day in a .jsonl file; a line cut off mid-write is skipped. */
async function eachRecord(file, onRecord) {
  for await (const line of createInterface({ input: createReadStream(file) })) {
    if (!line.includes(day)) continue;
    let record;
    try {
      record = JSON.parse(line);
    } catch {
      continue;
    }
    onRecord(record);
  }
}

const dayStart = Date.parse(`${day}T00:00:00Z`);
const files = roots.flatMap((root) =>
  readdirSync(root, { recursive: true })
    .filter((f) => f.endsWith(".jsonl"))
    .map((f) => join(root, f))
    .filter((f) => statSync(f).mtimeMs >= dayStart),
);

/** conversation id -> minutes with an answer, minutes with a message from the owner, one set of minutes per agent */
const conversations = new Map();
const conversation = (id) => {
  if (!conversations.has(id))
    conversations.set(id, { answers: new Set(), owner: [], agents: [], stopped: [] });
  return conversations.get(id);
};

for (const file of files) {
  const parts = file.split(sep);
  const at = parts.indexOf("subagents");
  const minutes = new Set();
  const c = conversation(at > 0 ? parts[at - 1] : basename(file, ".jsonl"));
  await eachRecord(file, (r) => {
    const minute = minuteOf(r.timestamp, day);
    if (minute === null) return;
    if (r.type === "assistant") minutes.add(minute);
    if (at < 0 && ownerWrote(r)) c.owner.push(minute);
  });
  if (at > 0) {
    if (minutes.size) c.agents.push(minutes);
  } else for (const m of minutes) c.answers.add(m);
}

for (const f of readdirSync(checks).filter((n) => /^gates(\.\d+)?\.jsonl$/.test(n))) {
  await eachRecord(join(checks, f), (r) => {
    const minute = minuteOf(r.ts, day);
    if (minute === null || r.event !== "blocked" || r.origin !== "agent") return;
    if (conversations.has(r.sid)) conversations.get(r.sid).stopped.push(minute);
  });
}

const published = execFileSync(
  "git",
  ["log", "origin/main", `--since=${day}T00:00:00Z`, `--until=${day}T23:59:59Z`, "--format=%ct %s"],
  { encoding: "utf8", cwd: fileURLToPath(new URL("..", import.meta.url)) },
)
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((l) => ({
    minute: Math.floor((Number(l.split(" ")[0]) * 1000 - dayStart) / 60_000),
    pr: Number(/\(#(\d+)\)$/.exec(l)?.[1]),
  }))
  .reverse();

const data = summarise({
  day,
  conversations,
  lanes: JSON.parse(readFileSync(lanesFile, "utf8")),
  published,
  ownerHours: values["owner-hours"],
});
writeFileSync(out, `${JSON.stringify(data, null, 2)}\n`);
console.log(data.totals);
