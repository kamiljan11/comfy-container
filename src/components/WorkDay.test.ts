import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import file from "../data/workday.json";
import { WORKDAY_COPY } from "../content/workday";
import { readWorkDay, readingAt } from "../lib/workday";
import { WorkDay, WorkDayTeaser } from "./WorkDay";

/** What the server sends: the whole chart has to be there before any script runs. */

const day = readWorkDay(file);
const plain = (html: string) => html.replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
const count = (html: string, part: string) => html.split(part).length - 1;

describe.each(["en", "pl"] as const)("the day as the server sends it (%s)", (lang) => {
  const html = plain(renderToStaticMarkup(createElement(WorkDay, { lang })));
  const t = WORKDAY_COPY[lang];

  it("draws every conversation and stop, and his messages only when the file has their hours", () => {
    for (const name of Object.values(t.lanes)) expect(html).toContain(`>${name}<`);
    expect(count(html, 'class="day-ridge"')).toBe(day.lanes.length);
    const marks = [...(day.owner ?? []), ...day.stopped].filter((n) => n > 0);
    expect(count(html, "<i ")).toBe(marks.length);
    expect(html.includes(`>${t.ownerRow}<`)).toBe(day.owner !== undefined);
    expect(html.includes("day-reading-owner")).toBe(day.owner !== undefined);
    expect(html).not.toContain("undefined");
  });

  it("opens at the busiest moment, with the clock and a screen reader saying the same", () => {
    expect(html).toContain('<span class="day-clock" aria-hidden="true">21:30</span>');
    const now = readingAt(day, day.totals.busiestStep);
    expect(html).toContain(`aria-valuetext="${t.sentence({ time: "21:30", ...now })}"`);
    expect(count(html, "day-lane is-at-work")).toBe(now.conversations);
    expect(html).toContain(t.play);
    expect(html).not.toContain(t.pause);
  });

  it("gives the figures of the whole day and the hour of every result", () => {
    for (const n of [day.totals.agents, day.totals.ownerMessages, day.totals.stopped])
      expect(html).toContain(`<b>${String(n)}</b>`);
    for (const time of ["00:27", "09:29", "19:54", "21:48"])
      expect(html).toContain(`<time>${time}</time>`);
  });

  it("keeps the reader's language in every link", () => {
    const links = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(links).toHaveLength(t.results.length + t.ways.length);
    for (const link of links) expect(link.split("?")).toEqual([expect.any(String), `lang=${lang}`]);
  });
});

it("the hero figure is the day's number of tasks and leads to the chart", () => {
  const html = renderToStaticMarkup(createElement(WorkDayTeaser, { text: "tasks" }));
  expect(html).toContain('href="#day"');
  expect(html).toContain(`>${String(day.totals.agents)}<`);
});
