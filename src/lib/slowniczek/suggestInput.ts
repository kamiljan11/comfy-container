import type { SuggestInput } from "../../server/slowniczekSuggest.server";

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const field = (data: unknown, key: string): unknown =>
  typeof data === "object" && data !== null ? (data as Record<string, unknown>)[key] : undefined;

/** Coerces the form POST body to strings; anything else becomes "". Pure. */
export function toSuggestInput(data: unknown): SuggestInput {
  return {
    kind: str(field(data, "kind")),
    word: str(field(data, "word")),
    context: str(field(data, "context")),
    email: str(field(data, "email")),
    consent: str(field(data, "consent")),
    hp: str(field(data, "hp")),
  };
}
