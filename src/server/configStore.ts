/**
 * One value from the Vercel configuration store, which changes without a deploy (docs/RUNBOOK.md).
 * Read by chatModel.ts (which model answers) and guruSwitch.ts (is the guru on).
 */

/** A visitor is waiting: a slow store is not waited for. */
export const STORE_TIME_LIMIT_MS = 500;

export type Stored =
  | { found: true; value: unknown }
  | { found: false; why: "no-store" | "empty" | "slow" | "unreachable" };

export async function readStore(key: string): Promise<Stored> {
  // set by Vercel when a store is connected to the project; the second name is the older one
  const connection = process.env.GLOBAL_CONFIG || process.env.EDGE_CONFIG;
  if (!connection) return { found: false, why: "no-store" };
  try {
    const url = new URL(connection);
    url.pathname = `${url.pathname.replace(/\/$/, "")}/item/${key}`;
    const res = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(STORE_TIME_LIMIT_MS),
    });
    if (res.status === 404) return { found: false, why: "empty" };
    if (!res.ok) return { found: false, why: "unreachable" };
    const value: unknown = await res.json();
    if (value === null || value === "") return { found: false, why: "empty" };
    return { found: true, value };
  } catch (error) {
    // the message could carry the address with its token, so only the kind is looked at
    const slow = error instanceof Error && error.name === "TimeoutError";
    return { found: false, why: slow ? "slow" : "unreachable" };
  }
}
