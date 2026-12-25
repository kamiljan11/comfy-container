import { existsSync, readdirSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HOME_WORK } from "../content/homeWork";
import { CASE_STUDIES } from "../data/caseStudies";
import { HOME_SYSTEMS, HOME_TOOLS, PROJECTS, systemsOf } from "../data/projects";
import { T } from "../i18n";
import { STATIONS, stationAt } from "../lib/homeAxis";
import { localHref, repoName, toolLinks } from "../lib/homeLinks";
import { langHref } from "../lib/langHref";
import { HomeWork } from "./HomeWork";

describe.each(["en", "pl"] as const)("the projects as the server sends them (%s)", (lang) => {
  const html = renderToStaticMarkup(createElement(HomeWork, { lang })).replace(/&#x27;/g, "'");
  const t = HOME_WORK[lang];
  const links = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));

  it("shows four systems and four tools, each with its text", () => {
    expect(html.split('class="work-row').length - 1).toBe(4);
    expect(html.split('class="tool"').length - 1).toBe(4);
    for (const p of [...HOME_SYSTEMS, ...HOME_TOOLS]) {
      expect(html).toContain(`>${t.names[p.id] ?? p.name}<`);
      expect(html).toContain(T[lang].projects[p.id].outcome);
    }
    expect(html).not.toContain("undefined");
  });

  it("leads from every system to its case study in the reader's language", () => {
    for (const p of HOME_SYSTEMS)
      expect(links).toContain(`/case-studies?lang=${lang}#${p.caseStudy ?? "missing"}`);
  });

  it("gives every tool a picture that exists, taken in the language of the page", () => {
    for (const { src, alt } of Object.values(t.shots)) {
      expect(src.endsWith(`-${lang}.webp`), src).toBe(true);
      expect(existsSync(new URL(`../../public${src}`, import.meta.url)), src).toBe(true);
      expect(alt.length).toBeGreaterThan(30);
    }
  });

  it("names more public code, each with an address, and none that has a card", () => {
    const ids = Object.keys(t.more.items);
    expect(ids).toEqual(Object.keys(HOME_WORK.en.more.items));
    for (const id of ids) {
      const p = PROJECTS.find((x) => x.id === id);
      expect(p?.home, id).toBeNull();
      expect(links).toContain(p?.writeUp);
      // the name a visitor finds on GitHub, not our id
      expect(html).toContain(`<b>${repoName(p?.writeUp ?? "")}</b>`);
    }
  });

  it("says the numbers the data holds", () => {
    expect(t.systems.all).toContain(String(CASE_STUDIES[lang].length));
    const words = readdirSync(new URL("../content/slowniczek/hasla", import.meta.url)).length;
    expect(T[lang].projects["ai-dictionary"].outcome).toContain(String(words));
  });
});

it("stops at a system without a logo instead of leaving it out", () => {
  const system = { ...HOME_SYSTEMS[0], id: "new-one", logo: undefined };
  expect(() => systemsOf([system])).toThrow(/"new-one" has no logo/);
  expect(systemsOf(PROJECTS)).toEqual(HOME_SYSTEMS);
});

describe("where a tool leads", () => {
  it("keeps the language in the address, before the part of the page", () => {
    expect(langHref("/cv", "pl")).toBe("/cv?lang=pl");
    expect(langHref("/case-studies", "en", "study")).toBe("/case-studies?lang=en#study");
  });

  it("names a repository as GitHub does", () => {
    expect(repoName("https://github.com/kamiljan11/worktime-open")).toBe("worktime-open");
  });

  it("opens pages of this site in the reader's language and leaves other addresses alone", () => {
    expect(localHref("https://kamiljan.com/claude", "pl")).toEqual({
      href: "/claude?lang=pl",
      external: false,
    });
    const other = "https://github.com/kamiljan11/waiting-for-you";
    expect(localHref(other, "pl")).toEqual({ href: other, external: true });
    // a look-alike address is not this site
    expect(localHref("https://kamiljan.com.example/x", "en").external).toBe(true);
  });

  it("offers at most two links, the thing itself first", () => {
    const kinds = (site: string | null, writeUp: string | null, caseStudy: string | null) =>
      toolLinks({ site, writeUp, caseStudy }, "en").map((l) => l.kind);
    const [s, w] = ["https://kamiljan.com/x", "https://github.com/x"];
    expect(kinds(s, w, "study")).toEqual(["open", "code"]);
    expect(kinds(s, null, "study")).toEqual(["open", "caseStudy"]);
    expect(kinds(null, w, null)).toEqual(["code"]);
    for (const p of HOME_TOOLS) expect(toolLinks(p, "en").length).toBeGreaterThan(0);
  });
});

it("the needle starts where the section before left it and ends at the end of the line", () => {
  expect(stationAt("problems").from).toBe(0);
  expect(stationAt("contact").at).toBe(1);
  STATIONS.slice(1).forEach((s, i) => expect(stationAt(s).from).toBe(stationAt(STATIONS[i]).at));
});
