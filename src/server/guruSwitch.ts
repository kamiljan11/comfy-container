/**
 * Is the guru on? The value `guru` in the Vercel configuration store decides, without a deploy: "on"
 * opens it, anything else, or no value, keeps it closed (docs/RUNBOOK.md, ADR 0020). It is closed until
 * somebody opens it, because every question costs money.
 */
import { readStore } from "./configStore";

export const GURU_KEY = "guru";
/** Every page of the books asks; one answer of the store is good for a minute. */
export const GURU_SWITCH_KEPT_MS = 60_000;

let last: { on: boolean; at: number } | undefined;

export const forgetSwitch = () => {
  last = undefined;
};

export async function guruIsOn(now = Date.now()): Promise<boolean> {
  if (!process.env.ANTHROPIC_API_KEY) return false;
  if (last && now - last.at < GURU_SWITCH_KEPT_MS) return last.on;
  const stored = await readStore(GURU_KEY);
  // a store that did not answer changes nothing: the last known state stays, closed when there is none
  const silent = !stored.found && (stored.why === "slow" || stored.why === "unreachable");
  const on = silent ? (last?.on ?? false) : stored.found && stored.value === "on";
  // a silent store is asked again by the next page
  if (!silent) last = { on, at: now };
  return on;
}
