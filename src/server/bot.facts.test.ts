// Whole lines, as the model reads them: the words around the data matter as much as the data. The
// expected values come from the data files, so new content does not turn these red; a changed or
// lost sentence does.
import { describe, expect, it } from "vitest";
import chatFacts from "../data/chatFacts.json";
import { T } from "../i18n";
import { CTA, hero, plannedLessons, START_LESSONS } from "../content/kurs/pl";
import { AREAS } from "../data/areas";
import { CASE_STUDIES } from "../data/caseStudies";
import { CV_CONTENT } from "../data/cv";
import { POSTS, type Post } from "../data/posts";
import { PROJECTS } from "../data/projects";
import { SERVICES } from "../data/services";
import { postsOut } from "./blog.server";
import {
  CONTACT_LINE,
  experienceLines,
  factLines,
  factText,
  languageLine,
  LINKEDIN,
  MAX_POSTS,
  milestoneLines,
  openToRoles,
  partnerLine,
  postLines,
  projectLines,
  REACH,
  siteLines,
} from "./bot.facts";

const project = (id: string) => {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) throw new Error(id);
  return p;
};
// called inside each test: a mutation run (CI) credits a test only with the code it runs itself
const lines = () => projectLines().split("\n");
const lineOf = (id: string) => lines().find((l) => l.startsWith(`- ${project(id).name} (`));

describe("projectLines", () => {
  it("has one line per project, in the order of the data", () => {
    expect(lines()).toHaveLength(PROJECTS.length);
    lines().forEach((l, i) => expect(l.startsWith(`- ${PROJECTS[i].name} (`)).toBe(true));
  });

  it("puts name, years, status, note, the homepage text and the links in one line", () => {
    const p = project("flyt");
    expect(lineOf("flyt")).toBe(
      `- Flyt (${p.year}). PAUSED. ${p.note} ${T.en.projects.flyt.outcome} Address: flyt.is. ` +
        `Write-up: github.com/kamiljan11/flyt-marketplace. Case study: #${p.caseStudy ?? ""}.`,
    );
  });

  it("leaves out a link the project does not have", () => {
    const p = project("sleipnir");
    expect(lineOf("sleipnir")).toBe(
      `- ${p.name} (${p.year}). PAST WORK. ${p.note} ${T.en.projects.sleipnir.outcome} Case study: #${p.caseStudy ?? ""}.`,
    );
  });

  it("says every status in words", () => {
    expect(lineOf("reykjawwwik")).toContain("). ACTIVE. ");
    expect(lineOf("ekomoc")).toContain("). DELIVERED TO A CLIENT. ");
    expect(lineOf("mas-group")).toContain("). BUILT AND HANDED OVER TO THE TEAM. ");
  });

  it("describes a project from the CV by its first bullet, without markdown or its link list", () => {
    const p = project("claude-autoshutdown");
    const cv = CV_CONTENT.en.projects.find((j) => j.role === p.cvProject);
    const [text] = (cv?.bullets[0] ?? "").split(" [Code on GitHub]");
    expect(text.length).toBeGreaterThan(50);
    expect(lineOf("claude-autoshutdown")).toBe(
      `- ${p.name} (${p.year}). ACTIVE. ${p.note} ${text} Address: kamiljan.com/blog/claude-autoshutdown. ` +
        "Write-up: github.com/kamiljan11/claude-autoshutdown.",
    );
  });

  it("takes the CV before the homepage text, which points at a chart only the page shows", () => {
    const cv = CV_CONTENT.en.projects.find((j) => j.role === project("higher-mind").cvProject);
    expect(lineOf("higher-mind")).toContain(cv?.bullets[0]);
    expect(T.en.projects["higher-mind"].outcome).toContain("chart below");
    expect(projectLines()).not.toContain("chart below");
  });

  it("describes the others by the first two sentences of their case study", () => {
    const p = project("recording-studio");
    const study = CASE_STUDIES.en.find((c) => c.slug === p.caseStudy);
    const line = lineOf("recording-studio") ?? "";
    const text = line.slice(line.indexOf(p.note) + p.note.length + 1, line.indexOf(" Write-up:"));
    expect(study?.resultsPreview.startsWith(text)).toBe(true);
    expect(text.match(/[.!?](?= [A-Z]|$)/g)).toHaveLength(2);
  });
});

describe("lines from the CV and the About page", () => {
  it("quotes a role with its place and every bullet, links as plain words", () => {
    const [first] = CV_CONTENT.en.experience;
    const all = experienceLines().split("\n");
    expect(all).toHaveLength(CV_CONTENT.en.experience.length);
    expect(all[0]).toBe(
      `- ${first.role}, ${first.org} (${first.dates}; ${first.loc ?? ""}): ${first.bullets.join(" ")}`,
    );
    expect(experienceLines()).not.toMatch(/\]\(|undefined/);
    expect(experienceLines()).toContain("rebuilt the mountaincar.is front end");
  });

  it("lists milestones, roles and languages", () => {
    expect(milestoneLines()).toBe(
      T.en.about.milestones.map((m) => `- ${m.year}: ${m.desc}`).join("\n"),
    );
    expect(openToRoles()).toMatch(/^AI engineer, .*[^.]$/);
    expect(`${openToRoles().replaceAll(", ", " · ")}.`).toBe(CV_CONTENT.en.openTo);
    expect(languageLine()).toBe(
      CV_CONTENT.en.languages.find((l) => l.label === "Languages:")?.body,
    );
  });
});

describe("postLines", () => {
  const post = (slug: string, date: string, more: Partial<Post> = {}): Post => ({
    slug,
    date,
    related: [],
    cover: POSTS[0].cover,
    body: {
      en: { title: `Title ${slug}`, description: `About ${slug}.`, lead: "", blocks: [] },
      pl: { title: "", description: "", lead: "", blocks: [] },
    },
    ...more,
  });
  const film: Post["body"] = {
    ...post("film", "").body,
    pl: {
      title: "",
      description: "",
      lead: "",
      blocks: [
        { t: "p", text: "x" },
        { t: "youtube", id: "x", title: "x", poster: "x" },
      ],
    },
  };

  it("sorts by date, newest first, and describes only the first three", () => {
    const out = postLines("2027-01-01", [
      post("c", "2026-03-01"),
      post("e", "2026-05-01"),
      post("a", "2026-01-01"),
      post("d", "2026-04-01"),
    ]);
    expect(out).toBe(
      [
        "- kamiljan.com/blog/e: Title e. About e.",
        "- kamiljan.com/blog/d: Title d. About d.",
        "- kamiljan.com/blog/c: Title c. About c.",
        "- kamiljan.com/blog/a: Title a.",
      ].join("\n"),
    );
  });

  it("says once that an article is elsewhere and in Polish", () => {
    const teaser = post("t", "2026-01-01", {
      external: { url: "https://x", source: "toRzeszów.pl" },
    });
    teaser.body.en = {
      ...teaser.body.en,
      title: "Fines are postponed. My article on toRzeszów.pl",
      description: "Who it covers. The article is in Polish.",
    };
    expect(postLines("2027-01-01", [teaser])).toBe(
      "- kamiljan.com/blog/t: Fines are postponed (on toRzeszów.pl, in Polish). Who it covers.",
    );
  });

  it("does not know a post before its day, and counts it from that day on", () => {
    const posts = [post("out", "2026-12-01"), post("waits", "2027-01-14")];
    expect(postLines("2027-01-13", posts)).toBe("- kamiljan.com/blog/out: Title out. About out.");
    expect(postLines("2027-01-14", posts).split("\n")).toEqual([
      "- kamiljan.com/blog/waits: Title waits. About waits.",
      "- kamiljan.com/blog/out: Title out. About out.",
    ]);
    // the line about older posts must not give the waiting one away by a number
    const many = Array.from({ length: MAX_POSTS + 2 }, (_, i) =>
      post(`p${String(i)}`, `2026-01-${String(i + 1).padStart(2, "0")}`),
    );
    expect(postLines("2027-01-13", [...many, post("waits", "2027-01-14")])).toContain(
      "- 2 older posts are listed at kamiljan.com/blog.",
    );
  });

  it("warns about the film of a post that is out early, until its day", () => {
    const at = (today: string, body = film) =>
      postLines(today, [post("f", "2026-12-30", { body, early: true })]);
    const warning = "Its film is NOT public yet; it opens around 2026-12-30.";
    expect(at("2026-12-29")).toBe(`- kamiljan.com/blog/f: Title film. About film. ${warning}`);
    expect(at("2026-12-30")).toBe("- kamiljan.com/blog/f: Title film. About film.");
    expect(at("2026-12-29", post("f", "").body)).not.toContain("film is NOT");
  });

  it("gives the free course film its real premiere, not the date of its post", () => {
    const line = (today: string) =>
      postLines(today)
        .split("\n")
        .find((l) => l.includes("claude-od-zera"));
    const soon =
      "Its film opens on 29 December at 11:00 Polish time; until then it is NOT public yet.";
    expect(line("2026-12-24")).toContain(soon);
    expect(line("2026-12-29")).toContain(soon); // the chat knows the day, not the hour
    expect(line("2026-12-30")).not.toContain("NOT public");
  });
});

describe("siteLines", () => {
  const all = () => siteLines("2026-12-23").split("\n");

  it("goes through the site in a fixed order under its headings", () => {
    const at = (start: string) => all().findIndex((l) => l.startsWith(start));
    const headings = [
      "Services (kamiljan.com/uslugi):",
      "Areas, the same work seen by department (kamiljan.com/obszary):",
      "To learn from:",
      "Contact form: kamiljan.com/kontakt.",
      "About him: kamiljan.com/o-mnie (who he is, ways to work together), kamiljan.com/cv (CV), kamiljan.com/claude (how he builds with AI agents). Profiles: linkedin.com/in/kamiljan11, github.com/kamiljan11, youtube.com/@kamiljan11 (his channel, in Polish).",
      `Case studies, ${String(CASE_STUDIES.en.length)} write-ups of real builds, each at kamiljan.com/case-studies#name. Those not linked in SELECTED WORK:`,
      `Blog (kamiljan.com/blog), ${String(postsOut("2026-12-23").length)} posts so far, newest first:`,
    ];
    const places = headings.map(at);
    expect(places).not.toContain(-1);
    expect(places).toEqual([...places].sort((a, b) => a - b));
    for (const h of headings) expect(all()).toContain(h);
  });

  it("gives a service its first sentence and an area its name", () => {
    const [s] = SERVICES.en;
    expect(all()[1]).toBe(
      `- ${s.navLabel} (/uslugi/${s.slug}): ${s.metaDescription.split(". ")[0]}.`,
    );
    expect(all()).toContain(`- ${AREAS.en[0].navLabel} (/obszary/${AREAS.en[0].slug})`);
  });

  it("quotes the state of the course from its page, and tells it from the free guide", () => {
    expect(all()).toContain(
      `- kamiljan.com/kurs: Kamil's own course about Claude. What the page says about its state, price and date (in Polish): "${hero.status}" The button on the page: "${CTA}". ` +
        `Planned: ${String(START_LESSONS)} lessons at the start, ${String(plannedLessons())} in the whole plan. ` +
        "Every lesson and video is in Polish. " +
        'Who speaks in it (in Polish): "Lekcje, od pierwszej, prowadzi mój cyfrowy klon: głos i twarz zrobiła sztuczna inteligencja z moich nagrań. Za to, co mówi, odpowiadam ja. Darmowy film nagrałem sam." ' +
        "It is a different thing from the free guide with a film on the blog (kamiljan.com/blog/claude-od-zera-darmowy-kurs).",
    );
    expect(all().filter((l) => l.startsWith("- kamiljan.com/kurs"))).toHaveLength(1);
    expect(all()).toContain(
      "- kamiljan.com/slowniczek: AI dictionary. Hard AI words explained simply.",
    );
  });

  it("lists only the case studies no project links to", () => {
    const linked = new Set(PROJECTS.map((p) => p.caseStudy));
    expect(all().filter((l) => l.startsWith("- #"))).toEqual(
      CASE_STUDIES.en.filter((c) => !linked.has(c.slug)).map((c) => `- #${c.slug}: ${c.title}`),
    );
  });
});

describe("the small ones", () => {
  it("writes contact details the way the chat shows them", () => {
    expect(REACH).toBe("hello@kamiljan.com or WhatsApp wa.me/3548888901");
    expect(CONTACT_LINE).toBe(
      "email hello@kamiljan.com or WhatsApp +354 8888901 (wa.me/3548888901)",
    );
    expect(LINKEDIN).toBe("linkedin.com/in/kamiljan11");
  });

  it("names the partner in the words of the homepage", () => {
    expect(partnerLine()).toBe(`- ${T.en.hero.partner}`);
    expect(partnerLine()).toContain("CetusPro");
  });

  it("gives only the facts asked for, one line each", () => {
    const [first, second] = chatFacts.facts; // whichever they are: any fact may be deleted one day
    expect(factLines(first.id)).toBe(`- ${first.text}`);
    expect(factLines(first.id, second.id)).toBe(`- ${first.text}\n- ${second.text}`);
    expect(factText(first.id)).toBe(first.text);
    expect(factText("no-such-fact")).toBe("");
  });
});
