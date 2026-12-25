// The promises of the four AI services: complete in both languages, no money, no deadline, a proof
// that can be checked and a list of cases where he advises against it (Kamil, 2026-12-25).
import { describe, expect, it } from "vitest";
import { CASE_STUDIES } from "./caseStudies";
import chatFacts from "./chatFacts.json";
import { DEADLINE, MONEY } from "./moneyWords";
import { POSTS } from "./posts";
import { PROJECTS } from "./projects";
import { SERVICE_FORMS } from "./serviceForms";
import { SERVICE_GROUPS, type Service } from "./services";
import { CHAT_TEXTS } from "../lib/chatTexts";
import { existsSync } from "node:fs";

const ai = { pl: SERVICE_GROUPS.pl[1].list, en: SERVICE_GROUPS.en[1].list };
const PAGES = (["pl", "en"] as const).flatMap((lang) =>
  ai[lang].map((s) => [`${s.slug} (${lang})`, s, lang] as const),
);

/** Every string in a value, however deep. */
function strings(v: unknown): string[] {
  if (typeof v === "string") return [v];
  if (typeof v !== "object" || v === null) return [];
  return Object.values(v).flatMap(strings);
}
/** The shape of a page: how many entries each part has, without the words. */
const shape = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(shape)
    : typeof v === "object" && v !== null
      ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]))
      : typeof v;

describe("the pages of the AI services", () => {
  it("are the four of the order, each with its own form", () => {
    const slugs = [
      "szkolenia-ai-dla-firm",
      "system-ai-na-miare",
      "wlasny-model-ai",
      "silniki-tresci",
    ];
    expect(ai.pl.map((s) => s.slug)).toEqual(slugs);
    expect(SERVICE_FORMS.map((f) => f.slug)).toEqual(slugs);
  });

  it("say the same things in both languages", () => {
    expect(shape(ai.en)).toEqual(shape(ai.pl));
  });

  it.each(PAGES)("%s is complete", (_, s: Service) => {
    expect(strings(s).filter((x) => !x.trim())).toEqual([]);
    expect(s.problems.length).toBeGreaterThanOrEqual(3);
    expect(s.notFor?.items.length).toBeGreaterThanOrEqual(3);
    expect(s.proof?.links.length).toBeGreaterThanOrEqual(2);
    expect(s.collab?.steps).toHaveLength(4);
    expect(s.metaTitle).toMatch(/ \| Kamil Jan$/);
    expect(s.metaDescription.length).toBeLessThanOrEqual(185);
  });

  it.each(PAGES)("%s names no money, no deadline and has no long dash", (_, s: Service) => {
    for (const text of strings(s)) {
      expect(text).not.toMatch(MONEY);
      expect(text).not.toMatch(DEADLINE);
      expect(text).not.toMatch(/[\u2013\u2014]|!/);
    }
  });

  it.each(PAGES)("%s answers the question about cost with the form", (_, s: Service, lang) => {
    const cost = s.faq.filter((f) => (lang === "pl" ? /^Ile kosztuje/ : /cost\?$/).test(f.q));
    expect(cost).toHaveLength(1);
    expect(cost[0]?.a).toMatch(lang === "pl" ? /formularz/i : /\bform\b/i);
  });

  it("link only to pages, projects and entries that exist", () => {
    const outside = PROJECTS.map((p) => p.writeUp);
    for (const { href } of [...ai.pl, ...ai.en].flatMap((s) => s.proof?.links ?? [])) {
      const [path = "", hash] = href.split("#");
      const known =
        outside.includes(href) ||
        ["/claude", "/slowniczek"].includes(href) ||
        (path === "/case-studies" && CASE_STUDIES.pl.some((c) => c.slug === hash)) ||
        POSTS.some((p) => path === `/blog/${p.slug}`) ||
        existsSync(`src/content/slowniczek/hasla/${path.replace("/slowniczek/", "")}.json`);
      expect(known, href).toBe(true);
    }
  });
});

describe("the words these tests look for", () => {
  it.each([
    "5000 zł",
    "od 99",
    "from 20 people",
    "99 €",
    "$10",
    "1200 PLN",
    "nasz cennik",
    "widełki",
    "taniej",
    "cheaper",
    "20%",
  ])("money: %s", (text) => {
    expect(text).toMatch(MONEY);
  });
  it.each(["złożony", "złamać zasadę", "Europa", "stanie", "from your data", "od wzoru"])(
    "not money: %s",
    (text) => {
      expect(text).not.toMatch(MONEY);
    },
  );
  it.each(["w 3 dni", "w ciągu jednego dnia", "within a few weeks", "in 2 days", "po tygodniu"])(
    "deadline: %s",
    (text) => {
      expect(text).toMatch(DEADLINE);
    },
  );
});

describe("what the chat says about them", () => {
  it("has a fact that names his own work and no client", () => {
    const fact = chatFacts.facts.find((f) => f.id === "ai-services");
    expect(fact?.text).toContain("107 minutes of his own recordings");
    expect(fact?.text).toContain("no client example");
    expect(fact?.text).not.toMatch(MONEY);
  });

  it("points at the training form in the ready answer about training", () => {
    for (const lang of ["pl", "en"] as const) {
      const row = CHAT_TEXTS[lang].wizard[3];
      expect(row?.reply).toContain("kamiljan.com/uslugi/szkolenia-ai-dla-firm");
      expect(row?.reply).not.toMatch(MONEY);
    }
  });
});
