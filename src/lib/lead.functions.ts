import { createServerFn } from "@tanstack/react-start";
import { sendLead, type LeadResult } from "../server/lead.server";
import { toLeadInput } from "./leadInput";

/**
 * Server function the chat's "message Kamil" form calls. Validation runs in the
 * input validator; the actual send (Resend + AI brief) stays server-only so no
 * key ever reaches the browser.
 */
export const submitLead = createServerFn({ method: "POST" })
  .inputValidator(toLeadInput)
  .handler(async ({ data }): Promise<LeadResult> => sendLead(data));
