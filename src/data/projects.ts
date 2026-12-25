import raw from "./projects.json";

/**
 * Kamil's projects: what each one is called, whether it runs, and where to read about it. One list
 * for the homepage (section "work") and for the chat, so a changed status or link reaches both.
 *
 * JSON, not TypeScript, so that a tool can prepare a correction here too (a dead link becomes
 * null). What the project does is not repeated: the homepage texts are in src/i18n.ts under the same
 * id, the long versions in caseStudies.ts.
 *
 * Everything in the file is public, `note` too: the homepage ships the whole list to the browser.
 */
export const PROJECT_STATUSES = ["active", "delivered", "handed-over", "paused", "past"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export type Project = {
  id: string;
  name: string;
  /** Where the homepage shows it: among the systems for companies, among the tools anybody can take, or nowhere. */
  home: "system" | "tool" | null;
  /** Systems have a logo in their row; tools have a picture (src/content/homeWork.ts). */
  logo?: string;
  /** "2023–now" while it is active, closed otherwise. */
  year: string;
  status: ProjectStatus;
  /** What the chat has to know about the status, and what it must not claim. */
  note: string;
  /** Public write-up or code; null when there is none a visitor can open. */
  writeUp: string | null;
  /** The live address. */
  site: string | null;
  /** Slug on /case-studies. */
  caseStudy: string | null;
  /** `role` of the entry under "Selected projects" in the English CV, when that is where it is described. */
  cvProject: string | null;
  /** The day somebody last held this entry against its sources. */
  checked: string;
  /** Set when the sentence is agreed with the owner; the date is in `checked`. */
  fixedWording?: boolean;
};

export const PROJECTS = raw as Project[];

export type SystemId = "mas-group" | "workshop" | "ekomoc" | "site-chat";
export type ToolId = "higher-mind" | "ai-dictionary" | "waiting-for-you" | "claude-autoshutdown";
/** The projects on the homepage; each needs a text in src/i18n.ts. The compiler
 * holds the texts to this list, HomeWork.test.ts holds projects.json to it (JSON has no types). */
export type HomeProjectId = SystemId | ToolId;
/** No longer on the homepage; the chat still describes them with the same texts. */
export type FormerHomeProjectId = "flyt" | "quickfix" | "sleipnir" | "reykjawwwik";

export type SystemProject = Project & { id: SystemId; home: "system"; logo: string };
export type ToolProject = Project & { id: ToolId; home: "tool" };
/** A system without a logo stops everything that loads this file: left out quietly, nobody would miss it. */
export function systemsOf(projects: Project[]): SystemProject[] {
  return projects.filter((p): p is SystemProject => {
    if (p.home !== "system") return false;
    if (!p.logo) throw new Error(`projects.json: the system "${p.id}" has no logo`);
    return true;
  });
}
export const HOME_SYSTEMS = systemsOf(PROJECTS);
export const HOME_TOOLS = PROJECTS.filter((p): p is ToolProject => p.home === "tool");
