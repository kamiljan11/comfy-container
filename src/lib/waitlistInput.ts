import type { WaitlistInput } from "../server/waitlist.server";

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const field = (data: unknown, key: string): unknown =>
  typeof data === "object" && data !== null ? (data as Record<string, unknown>)[key] : undefined;

/** Coerces the signup POST body to strings; anything else becomes "". Pure. */
export function toWaitlistInput(data: unknown): WaitlistInput {
  return {
    email: str(field(data, "email")),
    name: str(field(data, "name")),
    goal: str(field(data, "goal")),
    level: str(field(data, "level")),
    hp: str(field(data, "hp")),
  };
}

/** Longest token the confirm endpoint reads; a real one is ~300 characters. */
export const MAX_TOKEN_CHARS = 2200;

/** Coerces the confirm POST body to a bounded token string. Pure. */
export function toConfirmInput(data: unknown): { t: string } {
  return { t: str(field(data, "t")).slice(0, MAX_TOKEN_CHARS) };
}
