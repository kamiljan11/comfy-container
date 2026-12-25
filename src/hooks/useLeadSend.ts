import { useState } from "react";
import type { LeadInput } from "../server/lead.server";
import { submitLead } from "../lib/lead.functions";

export type LeadStatus =
  { state: "idle" | "sending" | "sent" } | { state: "error"; reason: string };

/**
 * Sending a form to Kamil and what became of it. Every failure is logged with its reason and comes
 * back as a status for the form to show, never swallowed. `source` is the page the form sits on.
 */
export function useLeadSend(source: string) {
  const [status, setStatus] = useState<LeadStatus>({ state: "idle" });

  const send = async (data: LeadInput) => {
    setStatus({ state: "sending" });
    try {
      const res = await submitLead({ data });
      if (res.ok) {
        setStatus({ state: "sent" });
      } else {
        console.error("[consult-form] lead rejected", { source, reason: res.error });
        setStatus({ state: "error", reason: res.error });
      }
    } catch (err) {
      console.error("[consult-form] lead request failed", { source }, err);
      setStatus({ state: "error", reason: "network" });
    }
  };

  return { status, send };
}
