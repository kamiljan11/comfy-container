import type { Project } from "../data/projects";
import type { Lang } from "../i18n";
import { langHref } from "./langHref";

const SITE = "https://kamiljan.com";

/** The pages of this site open in the reader's language; any other address stays as it is. */
export function localHref(url: string, lang: Lang): { href: string; external: boolean } {
  if (!url.startsWith(`${SITE}/`)) return { href: url, external: true };
  return { href: langHref(url.slice(SITE.length), lang), external: false };
}

export const caseStudyHref = (slug: string, lang: Lang) => langHref("/case-studies", lang, slug);

/** "https://github.com/kamiljan11/worktime-open" -> "worktime-open": the name a visitor finds there. */
export const repoName = (writeUp: string) => writeUp.split("/").at(-1) ?? writeUp;

export type ToolLink = { kind: "open" | "code" | "caseStudy"; href: string; external: boolean };

/** What a visitor can do with a public tool, the most useful first; at most two links. */
export function toolLinks(
  p: Pick<Project, "site" | "writeUp" | "caseStudy">,
  lang: Lang,
): ToolLink[] {
  const links: ToolLink[] = [];
  if (p.site) links.push({ kind: "open", ...localHref(p.site, lang) });
  if (p.writeUp) links.push({ kind: "code", ...localHref(p.writeUp, lang) });
  if (p.caseStudy)
    links.push({ kind: "caseStudy", href: caseStudyHref(p.caseStudy, lang), external: false });
  return links.slice(0, 2);
}
