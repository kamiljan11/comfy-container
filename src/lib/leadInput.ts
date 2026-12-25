import type { LeadInput, LeadMessage } from "../server/lead.server";
import { toServiceFormInput } from "./serviceForm";

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const field = (data: unknown, key: string): unknown =>
  typeof data === "object" && data !== null ? (data as Record<string, unknown>)[key] : undefined;

/** Longest `source` read; a real one is a short page path like "/uslugi/automatyzacja". */
export const MAX_SOURCE_CHARS = 100;

/**
 * Coerces the lead POST body: strings stay, anything else becomes "" (transcript: []). `form` is
 * there only when a dedicated service form sent it. Pure.
 */
export function toLeadInput(data: unknown): LeadInput {
  const transcript = field(data, "transcript");
  const form = toServiceFormInput(field(data, "form"));
  return {
    name: str(field(data, "name")),
    email: str(field(data, "email")),
    message: str(field(data, "message")),
    transcript: Array.isArray(transcript) ? (transcript as LeadMessage[]) : [],
    hp: str(field(data, "hp")),
    source: str(field(data, "source")).slice(0, MAX_SOURCE_CHARS),
    ...(form ? { form } : {}),
  };
}
