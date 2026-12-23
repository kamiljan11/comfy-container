#!/usr/bin/env node
// Names every statement of the chat that nobody has confirmed for `maxAgeDays` (chatFacts.json).
//   node scripts/check-chat-facts.mjs              today
//   node scripts/check-chat-facts.mjs 2027-04-01   as if it were that day
// Exit 0 = all fresh, 1 = something is too old, 2 = the check did not run (wrong date, unreadable
// file). Not part of `npm test` on purpose, see src/lib/factAge.test.ts.
import { readFileSync } from "node:fs";

/** Parsed file, or an error that names the file instead of a position in it. */
function read(path) {
  try {
    return JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
  } catch (error) {
    throw new Error(`cannot read ${path} (${error.message})`, { cause: error });
  }
}

function dateFrom(text) {
  const date = new Date(`${text}T00:00:00Z`);
  // the round trip also refuses 2027-02-30, which JavaScript would move to March
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text)
    throw new Error(`"${text}" is not a date, write it as 2027-04-01`);
  return text;
}

try {
  // loaded here, so that an old Node, which cannot read TypeScript, also ends with 2
  const { staleMessages } = await import("../src/lib/factAge.ts");
  const today = dateFrom(process.argv[2] ?? new Date().toISOString().slice(0, 10));
  const { maxAgeDays, facts, sections } = read("src/data/chatFacts.json");
  const items = [
    ...facts.map((f) => ({ name: f.id, checked: f.checked })),
    ...sections.map((s) => ({ name: `section ${s.heading}`, checked: s.checked })),
    ...read("src/data/projects.json").map((p) => ({
      name: `project ${p.id}`,
      checked: p.checked,
    })),
  ];
  const messages = staleMessages(items, today, maxAgeDays);
  console.log(messages.join("\n") || `All ${items.length} facts of the chat are fresh (${today}).`);
  process.exitCode = messages.length ? 1 : 0;
} catch (error) {
  console.error(`The check did not run: ${error.message}`);
  process.exitCode = 2;
}
