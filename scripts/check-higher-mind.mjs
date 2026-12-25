#!/usr/bin/env node
// Compares /claude with the public repository: the version, the number of releases and of skills.
//   node scripts/check-higher-mind.mjs
// Exit 0 = the same, 1 = the page has to follow, 2 = the check did not run (no net, changed README).
// Not part of `npm test`: a test must not depend on the net. Run it after a release and once a week.
import { readFileSync } from "node:fs";

const REPO = "https://raw.githubusercontent.com/kamiljan11/coding-higher-mind/main/";

async function get(file) {
  const res = await fetch(REPO + file, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  return res.text();
}

try {
  // loaded here, so that an old Node, which cannot read TypeScript, also ends with 2
  const { RELEASE } = await import("../src/content/claude/release.ts");
  const [readme, skills] = await Promise.all([get("README.md"), get("skills.json")]);
  const version = readme.match(/\*\*Version v(\d+\.\d+\.\d+)/)?.[1];
  const releases = readme.match(/(\d+) public releases/)?.[1];
  if (!version || !releases) throw new Error("README.md no longer names its version and releases");
  const snapshot = JSON.parse(
    readFileSync(new URL("../src/data/higher-mind-skills.json", import.meta.url), "utf8"),
  );
  const pairs = [
    ["version", RELEASE.version, version],
    ["public releases", String(RELEASE.releases), releases],
    ["skills", String(snapshot.count), String(JSON.parse(skills).count)],
  ];
  const wrong = pairs.filter(([, page, repo]) => page !== repo);
  for (const [what, page, repo] of wrong)
    console.log(`${what}: /claude says ${page}, the repository ${repo}`);
  if (!wrong.length)
    console.log(`/claude and the repository agree (${version}, ${releases} releases).`);
  process.exitCode = wrong.length ? 1 : 0;
} catch (error) {
  console.error(`The check did not run: ${error.message}`);
  process.exitCode = 2;
}
