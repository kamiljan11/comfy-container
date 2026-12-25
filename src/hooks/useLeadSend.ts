import { useRef, useState } from "react";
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

  // two quick clicks come before the button is drawn as disabled: only one mail may leave
  const underWay = useRef(false);

  const send = async (data: LeadInput) => {
    if (underWay.current) return;
    underWay.current = true;
    setStatus({ state: "sending" });
    try {
      const res = await submitLead({ data });
      if (res.ok) {
        setStatus({ state: "sent" });
      } else {
        console.error("[lead-form] lead rejected", { source, reason: res.error });
        setStatus({ state: "error", reason: res.error });
      }
    } catch (err) {
      console.error("[lead-form] lead request failed", { source }, err);
      setStatus({ state: "error", reason: "network" });
    } finally {
      underWay.current = false;
    }
  };

  return { status, send };
}
