#!/usr/bin/env node
// Names every statement of the chat that nobody has confirmed for `maxAgeDays` (chatFacts.json).
//   npm run check:chat-facts                 today
//   npm run check:chat-facts -- 2027-04-01   as if it were that day
// Exit 1 = something is too old. Not part of `npm test` on purpose, see src/lib/factAge.test.ts.
import { readFileSync } from "node:fs";
import { staleMessages } from "../src/lib/factAge.ts";

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const { maxAgeDays, facts, sections } = read("../src/data/chatFacts.json");
const items = [
  ...facts.map((f) => ({ name: f.id, checked: f.checked })),
  ...sections.map((s) => ({ name: `section ${s.heading}`, checked: s.checked })),
  ...read("../src/data/projects.json").map((p) => ({
    name: `project ${p.id}`,
    checked: p.checked,
  })),
];
const today = process.argv[2] ?? new Date().toISOString().slice(0, 10);
const messages = staleMessages(items, today, maxAgeDays);
console.log(messages.join("\n") || `All ${items.length} facts of the chat are fresh (${today}).`);
process.exitCode = messages.length ? 1 : 0;
