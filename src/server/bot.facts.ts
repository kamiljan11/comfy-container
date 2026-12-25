/**
 * The part of the chat's knowledge that the site already keeps as data: projects, CV, services,
 * areas, case studies, course, blog, contact. It is put together here from the same files the pages
 * render, so one change updates the page and the chat. What exists nowhere else is in
 * src/data/chatFacts.json, each fact with the day it was last checked (ADR 0016).
 */
import { T } from "../i18n";
import chatFacts from "../data/chatFacts.json";
import { AREAS } from "../data/areas";
import { CASE_STUDIES } from "../data/caseStudies";
import { CV_CONTENT, type Job, type Labeled } from "../data/cv";
import type { Post } from "../data/posts";
import { PROJECTS, type Project } from "../data/projects";
import { SERVICES } from "../data/services";
import { KNOWLEDGE_ITEMS } from "../data/siteMap";
import {
  author,
  CTA,
  hero,
  later,
  levels,
  plannedLessons,
  polishOnly,
  START_LESSONS,
} from "../content/kurs/pl";
import { FREE_FILM_ID, isFreeFilmOut, premiereLabel } from "../lib/freeFilm";
import { CONTACT, SOCIAL } from "../lib/social";
import { postsOut } from "./blog.server";

const SITE = "kamiljan.com";
/** Posts with a description in the prompt; older ones keep title and address, so it stays short. */
const POSTS_IN_FULL = 3;
/** Older posts are not listed at all: the prompt must not grow with every post. */
export const MAX_POSTS = 20;

/** "[label](https://x)" -> "label": the chat writes plain text and gets the addresses separately. */
const plainLinks = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
/** The first `n` sentences: enough to answer from, the page has the rest. */
const firstSentences = (s: string, n: number) =>
  s
    .split(/(?<=[.!?]) (?=[A-Z])/)
    .slice(0, n)
    .join(" ");
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");
const line = (...parts: (string | null | undefined | false)[]) =>
  `- ${parts.filter(Boolean).join(" ")}`;

/**
 * Hand-written facts as list lines. One that is missing is left out: a fact nobody can confirm any
 * more is simply deleted from chatFacts.json, and the chat then says it does not know.
 */
export function factLines(...ids: string[]): string {
  return chatFacts.facts
    .filter((f) => ids.includes(f.id))
    .map((f) => line(f.text))
    .join("\n");
}

/** The same fact inside a sentence; nothing when it was withdrawn. */
export const factText = (id: string): string => factLines(id).replace(/^- /, "");

const STATUS_WORDS: Record<Project["status"], string> = {
  active: "ACTIVE",
  delivered: "DELIVERED TO A CLIENT",
  "handed-over": "BUILT AND HANDED OVER TO THE TEAM",
  paused: "PAUSED",
  past: "PAST WORK",
};

/** What the project does, in the words of the page that already describes it. */
function about(p: Project): string {
  // the CV first: the homepage text of a tool points at things only the page shows (the chart)
  const cv = p.cvProject && CV_CONTENT.en.projects.find((j) => j.role === p.cvProject);
  if (cv) return plainLinks(cv.bullets[0].replace(/ \[Code on GitHub\].*$/, ""));
  const texts: Partial<Record<string, { outcome: string }>> = T.en.projects;
  const text = texts[p.id];
  if (text) return text.outcome;
  const study = CASE_STUDIES.en.find((c) => c.slug === p.caseStudy);
  return study ? firstSentences(study.resultsPreview, 2) : "";
}

export function projectLines(): string {
  return PROJECTS.map((p) =>
    line(
      `${p.name} (${p.year}). ${STATUS_WORDS[p.status]}. ${p.note}`,
      about(p),
      p.site && `Address: ${bare(p.site)}.`,
      p.writeUp && `Write-up: ${bare(p.writeUp)}.`,
      p.caseStudy && `Case study: #${p.caseStudy}.`,
    ),
  ).join("\n");
}

/**
 * An address for a sentence written by hand (the canonical answers). When the project has lost it, the
 * case studies page: the sentence stays true and the visitor still lands somewhere.
 */
export function projectLink(id: string, field: "site" | "writeUp"): string {
  const project = PROJECTS.find((p) => p.id === id);
  if (!project) throw new Error(`projects.json has no project "${id}"`);
  return bare(project[field] ?? `${SITE}/case-studies`);
}

function jobLine(j: Job): string {
  return line(
    `${j.role}, ${j.org} (${j.dates}${j.loc ? `; ${j.loc}` : ""}):`,
    j.bullets.map(plainLinks).join(" "),
  );
}

/** Roles he is open to: the CV decides (Kamil, 2026-12-23), the chat adds none. */
export const openToRoles = () => CV_CONTENT.en.openTo.replace(/\.$/, "").split(" · ").join(", ");

export const experienceLines = () => CV_CONTENT.en.experience.map(jobLine).join("\n");
export const milestoneLines = () =>
  T.en.about.milestones.map((m) => line(`${m.year}: ${m.desc}`)).join("\n");
/** Throws when the CV has no such line: silently, the chat would stop knowing which languages he speaks. */
export function languageLine(lines: Labeled[] = CV_CONTENT.en.languages): string {
  const found = lines.find((l) => l.label.startsWith("Languages"))?.body;
  if (!found)
    throw new Error('The English CV has no "Languages" line for the chat (src/data/cv.ts)');
  return found;
}

function postLine(p: Post, i: number, today: string): string {
  // every teaser says in three places that it is on another portal and in Polish; here once is enough
  const title = p.body.en.title.replace(/[.] My article on [^.]+[.]pl$/, "");
  const description = p.body.en.description.replace(
    / (The article|The video) is in Polish[.]$/,
    "",
  );
  const video = p.body.pl.blocks.find((b) => b.t === "youtube");
  // the chat knows the day, not the hour: on the day itself the sentence still holds
  const soon =
    video?.id === FREE_FILM_ID
      ? !isFreeFilmOut(Date.parse(today)) &&
        `Its film opens on ${premiereLabel("en")}; until then it is NOT public yet.`
      : video && p.date > today && `Its film is NOT public yet; it opens around ${p.date}.`;
  return line(
    `${SITE}/blog/${p.slug}: ${title}${p.external ? ` (on ${p.external.source}, in Polish)` : ""}.`,
    i < POSTS_IN_FULL && description,
    // the page can be read before its film is public; the chat once told people to go and watch it
    soon,
  );
}

export function postLines(today: string, posts?: readonly Post[]): string {
  const out = postsOut(today, posts);
  const newest = out.slice(0, MAX_POSTS);
  const older = out.length - newest.length;
  return [
    ...newest.map((p, i) => postLine(p, i, today)),
    ...(older ? [line(`${String(older)} older posts are listed at ${SITE}/blog.`)] : []),
  ].join("\n");
}

function courseLine(): string {
  return line(
    `${SITE}/kurs: Kamil's own course about Claude. What the page says about its state, price and date (in Polish): "${hero.status}" The button on the page: "${CTA}".`,
    `Planned: ${String(START_LESSONS)} lessons at the start, ${String(plannedLessons(levels, later))} in the whole plan.`,
    polishOnly.en.text.split(". ")[0] + ".",
    `Who speaks in it (in Polish): "${firstSentences(author.voice.text, 3)}"`,
    `It is a different thing from the free guide with a film on the blog (${SITE}/blog/claude-od-zera-darmowy-kurs).`,
  );
}

export function siteLines(today: string): string {
  const linked = new Set(PROJECTS.map((p) => p.caseStudy));
  const knowledge = KNOWLEDGE_ITEMS.en.filter((k) => k.to !== "/kurs");
  return [
    `Services (${SITE}/uslugi):`,
    ...SERVICES.en.map((s) =>
      line(`${s.navLabel} (/uslugi/${s.slug}): ${firstSentences(s.metaDescription, 1)}`),
    ),
    `Areas, the same work seen by department (${SITE}/obszary):`,
    ...AREAS.en.map((a) => line(`${a.navLabel} (/obszary/${a.slug})`)),
    "To learn from:",
    courseLine(),
    ...knowledge.map((k) => line(`${SITE}${k.to}: ${k.label}. ${k.hint}.`)),
    `Contact form: ${SITE}/kontakt.`,
    `About him: ${SITE}/o-mnie (who he is, ways to work together), ${SITE}/cv (CV), ${SITE}/claude (how he builds with AI agents). Profiles: ${bare(SOCIAL.linkedin)}, ${bare(SOCIAL.github)}, ${bare(SOCIAL.youtube)} (his channel, in Polish).`,
    `Case studies, ${String(CASE_STUDIES.en.length)} write-ups of real builds, each at ${SITE}/case-studies#name. Those not linked in SELECTED WORK:`,
    ...CASE_STUDIES.en
      .filter((c) => !linked.has(c.slug))
      .map((c) => line(`#${c.slug}: ${c.title}`)),
    `Blog (${SITE}/blog), ${String(postsOut(today).length)} posts so far, newest first:`,
    postLines(today),
  ].join("\n");
}

/** Who joins when a project is bigger, in the words of the homepage. */
export const partnerLine = () => line(T.en.hero.partner);

/** The one way to hand a visitor over; canonical answers end with it. */
export const REACH = `${CONTACT.email} or WhatsApp ${CONTACT.whatsapp}`;
export const LINKEDIN = bare(SOCIAL.linkedin);
export const CONTACT_LINE = `email ${CONTACT.email} or WhatsApp ${CONTACT.phone} (${CONTACT.whatsapp})`;
