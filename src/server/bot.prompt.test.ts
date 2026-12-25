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
import { PROJECT_STATUSES, PROJECTS } from "../data/projects";
import { MONEY } from "../data/moneyWords";
import { SERVICE_FORMS } from "../data/serviceForms";
import { SERVICES } from "../data/services";
import { KNOWLEDGE_ITEMS } from "../data/siteMap";
import { CONTACT, SOCIAL } from "../lib/social";
import { postsOut } from "./blog.server";
import {
  factLines,
  languageLine,
  MAX_POSTS,
  postLines,
  projectLines,
  projectLink,
} from "./bot.facts";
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

  it("sends people with one of the four AI services to the form on its page", () => {
    expect(PROMPT).toContain("OWN FORMS: AI training");
    expect(SERVICE_FORMS).toHaveLength(4);
    const answer = PROMPT.split("Q: How much is AI training")[1]?.split("\nQ:")[0] ?? "";
    expect(answer).toContain("/uslugi/szkolenia-ai-dla-firm");
    expect(answer).not.toMatch(MONEY);
  });

  it("points at the consultation form, which is how people start", () => {
    expect(PROMPT).toContain("kamiljan.com/kontakt");
  });

  it("names the newest blog posts and counts all of them the way the data does", () => {
    // it used to say the blog was empty; claude-review caught that on the PR
    // that published the first post
    const out = postsOut(TODAY);
    expect(PROMPT).toContain(`${String(out.length)} posts so far`);
    for (const p of out.slice(0, MAX_POSTS))
      expect(PROMPT).toContain(`kamiljan.com/blog/${p.slug}`);
  });

  it("has not heard of a post whose day has not come", () => {
    const waiting = POSTS.filter((p) => !postsOut(TODAY).includes(p));
    for (const p of waiting) {
      expect(PROMPT).not.toContain(p.slug);
      expect(PROMPT).not.toContain(p.body.en.title);
      expect(systemPrompt(p.date)).toContain(`kamiljan.com/blog/${p.slug}: ${p.body.en.title}`);
    }
  });

  it("does not grow with every post: older ones become one line with the address of the blog", () => {
    const at = (n: number) =>
      postLines(
        TODAY,
        Array.from({ length: n }, (_, i) => ({
          ...POSTS[0],
          slug: `post-${String(i)}`,
          date: new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10),
        })),
      ).split("\n");
    expect(at(MAX_POSTS)).toHaveLength(MAX_POSTS);
    expect(at(MAX_POSTS).join()).not.toContain("older posts");
    const many = at(MAX_POSTS + 30);
    expect(many).toHaveLength(MAX_POSTS + 1);
    expect(many[0]).toContain(`/blog/post-${String(MAX_POSTS + 29)}:`);
    expect(many.at(-1)).toBe("- 30 older posts are listed at kamiljan.com/blog.");
  });

  it("knows his languages, and fails loudly when the CV loses that line", () => {
    expect(PROMPT).toContain("Languages: Polish (native); English (C1).");
    expect(() => languageLine([{ label: "Citizenship:", body: "Polish" }])).toThrow(/Languages/);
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

  it("every project with a homepage text has its own one, in both languages", () => {
    // a word only that project's text can contain
    const MARK: Record<keyof typeof T.en.projects, RegExp> = {
      "mas-group": /13/,
      workshop: /workshop|warsztat/i,
      ekomoc: /DOCX/,
      "site-chat": /corner|rogu/,
      "higher-mind": /bars|słupki/,
      "ai-dictionary": /666/,
      "waiting-for-you": /cards|kartach/,
      "claude-autoshutdown": /Linux|Linuksie/,
      flyt: /import/i,
      quickfix: /EN \/ PL \/ IS/,
      sleipnir: /lodow|glacier/i,
      reykjawwwik: /agency|agencj/i,
    };
    const known = PROJECTS.map((p) => p.id);
    for (const lang of ["en", "pl"] as const) {
      const texts = Object.entries(T[lang].projects);
      expect(texts.map(([id]) => id).sort()).toEqual(Object.keys(MARK).sort());
      for (const [id, { outcome }] of texts) {
        expect(known).toContain(id);
        expect(outcome).toMatch(MARK[id as keyof typeof MARK]);
      }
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

describe("sentences written by hand in bot.prompt.ts", () => {
  const SOURCE = readFileSync(new URL("./bot.prompt.ts", import.meta.url), "utf8");

  // The canonical answers describe these projects in the state given here. After a change in
  // projects.json: read the answers that name the project, correct them, then change this list.
  it.each([
    ["mas-group", "handed-over", "used it in the field"],
    ["workshop", "active", "In production"],
    ["reykjawwwik", "active", "journeyiceland.is"],
    ["higher-mind", "active", "Open source"],
  ])("%s is still %s, as the canonical answers say", (id, status, said) => {
    const p = PROJECTS.find((x) => x.id === id);
    expect(p?.status).toBe(status);
    expect(p?.note).toContain(said);
  });

  it("repeats the numbers of the homepage", () => {
    const all = (re: RegExp) => [...new Set([...SOURCE.matchAll(re)].map((m) => m[1]))];
    const home = (id: "mas-group" | "reykjawwwik" | "sleipnir", re: RegExp) =>
      re.exec(T.en.projects[id].outcome)?.[1];
    expect(all(/(\d+)-stage/g)).toEqual([home("mas-group", /(\d+)-stage/)]);
    expect(all(/(\d+)(?:-country| markets)/g)).toEqual([home("reykjawwwik", /(\d+) countries/)]);
    expect(all(/([\d,]+) five-star/g)).toEqual([home("sleipnir", /([\d,]+) five-star/)]);
  });

  it("types no address of a project or a profile, it takes them from the data", () => {
    const typed = [...PROJECTS.flatMap((p) => [p.site, p.writeUp]), SOCIAL.linkedin]
      .flatMap((u) => (u ? [bare(u)] : []))
      // pages of this site are written out, the test of the addresses below checks them
      .filter((u) => !u.startsWith("kamiljan.com") && SOURCE.includes(u));
    expect(typed).toEqual([]);
  });

  it("falls back to the case studies when a project has lost its address", () => {
    expect(projectLink("ekomoc", "writeUp")).toBe("kamiljan.com/case-studies");
    expect(projectLink("mas-group", "writeUp")).toBe("github.com/kamiljan11/mas-group");
    expect(() => projectLink("no-such-project", "site")).toThrow(/no-such-project/);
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
    expect(unknown.filter((a) => a !== "fal.ai")).toEqual([]);
  });

  it("reaches Kamil the way /cv and the contact pages do", () => {
    expect(PROMPT.match(/[\w.]+@[\w.]+\.\w+/g)?.every((m) => m === CONTACT.email)).toBe(true);
    expect(PROMPT.match(/wa\.me\/\d+/g)?.every((m) => m === CONTACT.whatsapp)).toBe(true);
    const cv = readFileSync(new URL("../routes/cv.tsx", import.meta.url), "utf8");
    for (const c of Object.values(CONTACT)) expect(cv).toContain(c);
    // /kontakt: the form gives the address, the footer under it the address and the number
    const component = (name: string) =>
      readFileSync(new URL(`../components/${name}.tsx`, import.meta.url), "utf8");
    expect(component("LeadFormParts")).toContain(`mailto:${CONTACT.email}`);
    expect(component("SiteFooter")).toContain(`mailto:${CONTACT.email}`);
    expect(component("SiteFooter")).toContain(`https://${CONTACT.whatsapp}`);
  });
});

describe("sentences agreed with the owner", () => {
  it("keeps his wording about MAS Group and the workshop app", () => {
    expect(projectLines()).toContain("The sales team used it in the field as a mobile app.");
    expect(projectLines()).toContain("In production with paying workshops.");
  });

  it("offers him for the roles on the CV and no others", () => {
    const roles = CV_CONTENT.en.openTo.replace(/\.$/, "").split(" · ");
    expect(PROMPT).toContain(`Open to, as on his CV: ${roles.join(", ")}.`);
    expect(PROMPT).not.toMatch(/Head of AI|Founding operator|co-founding|full-time or contract/i);
  });

  it("does not say that he practises reading code (withdrawn by Kamil on 2026-12-23)", () => {
    expect(PROMPT).not.toMatch(/code[- ]reading|Boot\.dev|predict-then-verify/i);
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
      "never name the client company",
      "never call it a client site",
      "never state a current star rating",
      "self-employed AI engineering work: describe the work, never name them",
      "Never claim Icelandic fluency",
      "LENGTH IS A HARD LIMIT",
      "NEVER BLUFF A STACK OR LANGUAGE",
      "there is no price list. Give no figure, no range",
    ])
      expect(PROMPT).toContain(rule);
  });

  it("stays about as long as it was (55,590 characters before it was built from data)", () => {
    expect(PROMPT.length).toBeLessThan(62_000);
  });
});

describe("hand-written facts", () => {
  it("names Arkadiusz Dworak on /kontakt, in the posts and in the chat, for some projects only", () => {
    const kontakt = readFileSync(new URL("../routes/kontakt.tsx", import.meta.url), "utf8");
    expect(kontakt).toContain(
      "W części wdrożeń pracuję z Arkadiuszem Dworakiem (Cetus Automation)",
    );
    expect(kontakt).toContain("On some projects I work with Arkadiusz Dworak (Cetus Automation)");
    expect(PROMPT).toContain("On some projects he works with Arkadiusz Dworak (Cetus Automation)");
    const posts = JSON.stringify(POSTS);
    expect(posts).toContain("Część wdrożeń robię z Arkadiuszem Dworakiem");
    expect(posts).toContain("I do some rollouts with Arkadiusz Dworak");
  });

  it("the copy about the consultation follows /kontakt and its form", () => {
    const page = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
    // a filter, not a lookup: deleting a fact nobody can confirm must not turn the tests red
    for (const { text } of chatFacts.facts.filter((f) => f.id === "consultation"))
      expect(text).toMatch(/free consultation takes thirty minutes.*within one working day/);
    expect(page("../routes/kontakt.tsx")).toContain("FREE CONSULTATION · 30 MIN");
    expect(page("../components/ConsultForm.tsx")).toContain("within one working day");
  });

  it("each has a source and a day it was checked, and reaches the prompt", () => {
    for (const f of chatFacts.facts) {
      expect(f.source).not.toBe("");
      expect(f.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(PROMPT).toContain(f.text);
    }
  });

  it("carry no rule: a fact can be withdrawn, a rule must stay (it belongs in bot.prompt.ts)", () => {
    for (const text of [...chatFacts.facts.map((f) => f.text), ...PROJECTS.map((p) => p.note)])
      expect(text).not.toMatch(/\b(never|do not|must not)\b/i);
  });

  // Without exceptions: rules and sections made of data also have hand-written words around them.
  it("every section of the prompt is registered with the day somebody read it", () => {
    const headings = [...PROMPT.matchAll(/^==== (.+?)(?: \(.*\))? ====$/gm)].map((m) => m[1]);
    // an entry with a `file` is about hand-written texts outside the prompt
    const dated = chatFacts.sections.filter((s) => !s.file).map((s) => s.heading);
    expect(headings).toEqual(dated);
  });

  it("the ready answers of the chat window are registered with a date too", () => {
    expect(chatFacts.sections.map((s) => s.file)).toContain("src/lib/chatTexts.ts");
  });

  it("a withdrawn fact disappears without breaking the prompt", () => {
    expect(factLines("no-such-fact")).toBe("");
    expect(PROMPT).not.toMatch(/undefined|\[object|\$\{/);
  });
});
