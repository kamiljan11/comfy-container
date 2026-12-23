// The chat answers only from its own prompt, so the prompt has to keep up with the site. Most of it
// is now built from the site's data (bot.facts.ts, ADR 0016); these checks hold the result against
// that data and against the lists of what the chat may and may not say.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { T } from "../i18n";
import chatFacts from "../data/chatFacts.json";
import { AREAS } from "../data/areas";
import { CASE_STUDIES } from "../data/caseStudies";
import { CV_CONTENT } from "../data/cv";
import { POSTS } from "../data/posts";
import { HOME_PROJECTS, PROJECT_STATUSES, PROJECTS } from "../data/projects";
import { SERVICES } from "../data/services";
import { KNOWLEDGE_ITEMS } from "../data/siteMap";
import { CONTACT, SOCIAL } from "../lib/social";
import { factLines, projectLines } from "./bot.facts";
import { systemPrompt } from "./bot.prompt";

const TODAY = "2026-12-23";
const PROMPT = systemPrompt(TODAY);
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

describe("the bot's prompt knows the site", () => {
  it("names every service page", () => {
    for (const s of SERVICES.pl) expect(PROMPT).toContain(`/uslugi/${s.slug}`);
  });

  it("names every area page", () => {
    for (const a of AREAS.pl) expect(PROMPT).toContain(`/obszary/${a.slug}`);
  });

  it("counts the case studies the way the data does, and names each one", () => {
    // claude-review caught this at 22 against 20 real entries: a number typed
    // by hand into a prompt the bot treats as fact.
    expect(PROMPT).toContain(`${String(CASE_STUDIES.pl.length)} write-ups of real builds`);
    for (const c of CASE_STUDIES.en) expect(PROMPT).toContain(`#${c.slug}`);
  });

  it("points at the consultation form, which is how people start", () => {
    expect(PROMPT).toContain("kamiljan.com/kontakt");
  });

  it("names every blog post and counts them the way the data does", () => {
    // it used to say the blog was empty; claude-review caught that on the PR
    // that published the first post
    const count = `${String(POSTS.length)} post${POSTS.length === 1 ? "" : "s"} so far`;
    expect(PROMPT).toContain(count);
    for (const p of POSTS) expect(PROMPT).toContain(`kamiljan.com/blog/${p.slug}`);
  });

  it("knows the course, the dictionary and the books", () => {
    for (const k of KNOWLEDGE_ITEMS.en) expect(PROMPT).toContain(`kamiljan.com${k.to}`);
  });

  it("names every role on the CV", () => {
    for (const j of CV_CONTENT.en.experience) expect(PROMPT).toContain(`${j.role}, ${j.org}`);
  });
});

describe("projects", () => {
  it.each(PROJECTS.map((p) => [p.id, p] as const))("%s: status, links and texts agree", (_, p) => {
    expect(PROJECT_STATUSES).toContain(p.status);
    // an open year on the homepage and "active" in the chat are the same statement
    expect(/(now)$/.test(p.year)).toBe(p.status === "active");
    expect(p.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    if (p.caseStudy) expect(CASE_STUDIES.en.map((c) => c.slug)).toContain(p.caseStudy);
    if (p.cvProject) expect(CV_CONTENT.en.projects.map((j) => j.role)).toContain(p.cvProject);
    const said = projectLines()
      .split("\n")
      .find((l) => l.startsWith(`- ${p.name} (`));
    expect(said).toBeDefined();
    expect(said).toContain(p.note);
    for (const url of [p.site, p.writeUp]) if (url) expect(said).toContain(bare(url));
  });

  it("the homepage has one text per project, in the same order", () => {
    for (const lang of ["en", "pl"] as const) {
      expect(T[lang].projects).toHaveLength(HOME_PROJECTS.length);
      const at = (id: string) => T[lang].projects[HOME_PROJECTS.findIndex((p) => p.id === id)];
      expect(at("mas-group").outcome).toContain("MAS Group");
      expect(at("ekomoc").outcome).toContain("9");
    }
  });

  it("the CV and the chat say the same about the two projects with a status on the CV", () => {
    const loc = (start: string) =>
      CV_CONTENT.en.projects.find((j) => j.role.startsWith(start))?.loc ?? "";
    expect(loc("Workshop 3.0")).toMatch(/production at a working repair shop/);
    expect(PROJECTS.find((p) => p.id === "workshop")?.status).toBe("active");
    expect(loc("Flyt")).toMatch(/paused/);
    expect(PROJECTS.find((p) => p.id === "flyt")?.status).toBe("paused");
  });
});

describe("addresses", () => {
  // Everything the chat may send a visitor to. A new address is added here on purpose or not at all.
  const ALLOWED = new Set(
    [
      ...PROJECTS.flatMap((p) => [p.site, p.writeUp]),
      ...Object.values(SOCIAL),
      CONTACT.whatsapp,
      "journeyiceland.is",
      "github.com/kamiljan11/code-reading-quest",
      // demo sites, named only so that the chat stops calling them client sites
      "cars.reykjawwwik.is",
      "tours.reykjawwwik.is",
      "beauty.reykjawwwik.is",
      "mountaincar.is",
      "torzeszow.pl",
      "Afengisstofnun.is",
    ].flatMap((u) => (u ? [bare(u)] : [])),
  );
  const PAGES = [
    ...["", "/uslugi", "/obszary", "/kurs", "/slowniczek", "/ksiazki", "/o-mnie", "/cv"],
    ...["/claude", "/case-studies", "/blog", "/kontakt"],
    ...POSTS.map((p) => `/blog/${p.slug}`),
  ];
  const ADDRESS =
    /(?<![\p{L}\w@.])(?:[\w-]+\.)+(?:is|com|pl|me|org|net|io|dev|app)(?![\w-]|\.\w)(?:\/[\w@./#-]*\w)?/giu;

  it("gives no address outside the allowed list", () => {
    const found = [...new Set(PROMPT.match(ADDRESS) ?? [])];
    expect(found.length).toBeGreaterThan(30); // the pattern still finds them
    const unknown = found.filter((a) =>
      a.startsWith("kamiljan.com")
        ? !PAGES.includes(a.replace("kamiljan.com", "").split("#")[0])
        : !ALLOWED.has(a),
    );
    // code names that only look like addresses
    expect(unknown.filter((a) => !["Boot.dev", "fal.ai"].includes(a))).toEqual([]);
  });

  it("reaches Kamil the way /cv and the contact pages do", () => {
    expect(PROMPT.match(/[\w.]+@[\w.]+\.\w+/g)?.every((m) => m === CONTACT.email)).toBe(true);
    expect(PROMPT.match(/wa\.me\/\d+/g)?.every((m) => m === CONTACT.whatsapp)).toBe(true);
    const cv = readFileSync(new URL("../routes/cv.tsx", import.meta.url), "utf8");
    for (const c of Object.values(CONTACT)) expect(cv).toContain(c);
  });
});

describe("sentences agreed with the owner", () => {
  it("keeps his wording about MAS Group and the workshop app", () => {
    expect(projectLines()).toContain("Used live by the team in the field as a mobile app.");
    expect(projectLines()).toContain("In production with paying workshops.");
  });

  it("offers him for the roles on the CV and no others, in the prompt and in the ready answers", () => {
    const roles = CV_CONTENT.en.openTo.replace(/\.$/, "").split(" · ");
    expect(PROMPT).toContain(`Open to, as on his CV: ${roles.join(", ")}.`);
    const ready = readFileSync(new URL("../components/ChatBot.tsx", import.meta.url), "utf8");
    for (const text of [PROMPT, ready])
      expect(text).not.toMatch(/Head of AI \/ Ops \/ Growth|co-founding, advisory/);
  });
});

describe("what the chat must not say", () => {
  it.each([
    [/live client builds/i, "cars/tours/beauty.reykjawwwik.is are sales demos of invented firms"],
    [/kamiljan11\/ekomoc/i, "the repository is private, a visitor gets 404"],
    [/runs the companies that use them every day/i, "he left MAS Group in 2026"],
    [/masgroup\.is/i, "the owner no longer uses this domain"],
    [/masparts\.is/i, "it redirects to the domain he gave up"],
  ])("%s", (phrase, why) => {
    expect(phrase.test(PROMPT), why).toBe(false);
  });

  it("does not send people to a film that is not public yet, and does once it is", () => {
    const line = (today: string) =>
      systemPrompt(today)
        .split("\n")
        .find((l) => l.startsWith("- kamiljan.com/blog/claude-od-zera"));
    expect(line("2026-12-23")).toContain("NOT public yet");
    expect(line("2026-12-31")).not.toContain("NOT public yet");
  });

  it("keeps the rules that protect Kamil and his clients", () => {
    for (const rule of [
      "CLOSED WORLD",
      "NON-OVERRIDE",
      "HARD-BLOCKED",
      "deal, contract, salary, rate, or revenue figures",
      "Never state a headcount for CetusPro",
      "Never name the client company",
      "LENGTH IS A HARD LIMIT",
      "NEVER BLUFF A STACK OR LANGUAGE",
    ])
      expect(PROMPT).toContain(rule);
  });

  it("stays about as long as it was (55,590 characters before it was built from data)", () => {
    expect(PROMPT.length).toBeLessThan(62_000);
  });
});

describe("hand-written facts", () => {
  it("each has a source and a day it was checked, and reaches the prompt", () => {
    for (const f of chatFacts.facts) {
      expect(f.source).not.toBe("");
      expect(f.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(PROMPT).toContain(f.text);
    }
  });

  it("every section of claims written by hand is registered with a date", () => {
    for (const s of chatFacts.sections) expect(PROMPT).toContain(`==== ${s.heading}`);
  });

  it("a withdrawn fact disappears without breaking the prompt", () => {
    expect(factLines("no-such-fact")).toBe("");
    expect(PROMPT).not.toMatch(/undefined|\[object|\$\{/);
  });
});
