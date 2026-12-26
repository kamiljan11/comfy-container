import { describe, expect, it } from "vitest";
import { FEATURED } from "../data/caseStudies";
import { STUDY_TOPICS } from "./studyTopics";

const slugs = (id: string) => STUDY_TOPICS.find((t) => t.id === id)?.slugs ?? new Set<string>();

describe("topics of the case studies", () => {
  it("each narrows the list to a few studies, never to none or nearly all", () => {
    for (const t of STUDY_TOPICS) {
      expect(t.slugs.size, t.id).toBeGreaterThanOrEqual(3);
      expect(t.slugs.size, t.id).toBeLessThanOrEqual(FEATURED.length / 2);
    }
  });

  it("finds the studies a reader would look for there", () => {
    expect(slugs("quotes")).toContain("field-pricing-pwa");
    expect(slugs("contracts")).toContain("energy-audit-field-crm");
    expect(slugs("messages")).toContain("realtime-voice-agents-telephony-automation");
    expect(slugs("agents")).toContain("recruiter-facing-ai-assistant-kamiljan-com");
    expect(slugs("films")).toContain("talking-head-video-pipeline");
  });

  it("does not take a part of another word for a topic", () => {
    // "umówiło spotkanie" (arranged a meeting) is not a contract
    expect(slugs("contracts")).not.toContain("cold-outreach-lead-engine");
  });
});
