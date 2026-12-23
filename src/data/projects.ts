import raw from "./projects.json";

/**
 * Kamil's projects: what each one is called, whether it runs, and where to read about it. One list
 * for the homepage ("Selected Work") and for the chat, so a changed status or link reaches both.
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
  /** Shown in "Selected Work" on the homepage. */
  onHome: boolean;
  logo?: string;
  tags?: string[];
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

/** The projects on the homepage; each needs a text in src/i18n.ts. The compiler
 * holds the texts to this list, bot.prompt.test.ts holds projects.json to it (JSON has no types). */
export type HomeProjectId =
  "mas-group" | "flyt" | "quickfix" | "sleipnir" | "reykjawwwik" | "ekomoc" | "workshop";
export type HomeProject = Project & { id: HomeProjectId; logo: string; tags: string[] };
export const HOME_PROJECTS = PROJECTS.filter(
  (p): p is HomeProject => p.onHome && p.logo !== undefined && p.tags !== undefined,
);
