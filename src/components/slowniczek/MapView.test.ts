import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ENTRIES, getEntry } from "../../content/slowniczek";
import { buildGraph, countBySteps } from "../../lib/slowniczek/graph";
import { MapView } from "./MapView";

const graph = buildGraph(ENTRIES);
const render = (initial?: string) =>
  renderToStaticMarkup(
    createElement(MapView, {
      initial,
      entryLink: (slug: string, label: string) =>
        createElement("a", { href: `/slowniczek/${slug}`, className: "slw-btn" }, label),
      backLink: createElement("a", { href: "/slowniczek" }, "wstecz"),
    }),
  );
const count = (html: string, needle: string) => html.split(needle).length - 1;
/**
 * Rendered on first use and kept. The first use is always inside a test: the mutation runner
 * links a mutant to the tests that ran its code, and code run while the file is only being
 * collected belongs to no test.
 */
const cache = new Map<string, string>();
const page = (initial?: string) => {
  const key = initial ?? "";
  if (!cache.has(key)) cache.set(key, render(initial));
  return cache.get(key)!;
};

describe("MapView with nothing picked", () => {
  it("draws one point per entry and one path with all the links", () => {
    const html = page();
    expect(count(html, "<circle")).toBe(ENTRIES.length);
    expect(count(html, 'class="slw-map-dot"')).toBe(ENTRIES.length);
    expect(count(html, 'class="slw-map-lines"')).toBe(1);
    expect(html).not.toContain("slw-map-lines-on");
    // each link is one "M x y L x y" in the path
    const d = html.match(/class="slw-map-lines" d="([^"]+)"/)![1];
    expect(count(d, "M")).toBe(graph.edges.length);
  });

  it("names the hubs and nothing else", () => {
    const html = page();
    const hubs = ENTRIES.filter((e) => graph.neighbours.get(e.slug)!.length >= 20);
    expect(hubs.length).toBeGreaterThan(5);
    expect(count(html, 'class="slw-map-name"')).toBe(hubs.length);
    expect(html).not.toContain("slw-map-name is-on");
  });

  it("shows the legend with the count of every ring", () => {
    const html = page();
    const counts = countBySteps(graph);
    expect(count(html, "<li><i")).toBe(counts.length);
    for (const n of counts) expect(html).toContain(`(${n})</li>`);
    expect(html).toContain("#8e2a1e");
  });

  it("offers every category as a ticked box and every entry in the search list", () => {
    const html = page();
    expect(count(html, 'type="checkbox" checked=""')).toBe(7);
    expect(count(html, "<option")).toBe(ENTRIES.length);
  });

  it("asks to pick a point and tells how far the dictionary reaches", () => {
    const html = page();
    expect(html).toContain("Kliknij punkt na mapie");
    expect(html).toContain(
      `Na mapie jest ${ENTRIES.length} haseł i ${graph.edges.length} powiązań.`,
    );
    expect(html).toContain("Wszystkie łączą się w jedną sieć");
    expect(html).toContain("4 kroki od środka");
    expect(html).toContain('href="/slowniczek">wstecz</a>');
    expect(html).toContain("Powiększenie 1 z 4");
    expect(html).toContain('class="slw-map-svg zoom-0"');
  });

  it("starts with zooming out switched off and zooming in on", () => {
    const html = page();
    expect(html).toMatch(/aria-disabled="true" aria-label="Pomniejsz"/);
    expect(html).toMatch(/aria-disabled="false" aria-label="Powiększ"/);
  });
});

describe("MapView with an entry picked", () => {
  const near = graph.neighbours.get("rag")!;

  it("marks the point, draws its links and steps the others back", () => {
    const html = page("rag");
    expect(count(html, 'class="slw-map-dot is-on"')).toBe(1);
    expect(html).toMatch(/class="slw-map-dot is-on"[^>]*data-slug="rag"/);
    expect(count(html, 'class="slw-map-dot is-dim"')).toBe(ENTRIES.length - 1 - near.length);
    const d = html.match(/class="slw-map-lines-on" d="([^"]+)"/)![1];
    expect(count(d, "M")).toBe(near.length);
    expect(html).toContain('class="slw-map-svg zoom-0 has-pick"');
  });

  it("names the entry and its neighbours, and no hub that is not a neighbour", () => {
    const html = page("rag");
    expect(count(html, 'class="slw-map-name is-on"')).toBe(1);
    expect(count(html, 'class="slw-map-name"')).toBe(near.length);
  });

  it("shows the card: name, place, links, the way to the entry and its neighbours", () => {
    const html = page("rag");
    const e = getEntry("rag")!;
    expect(html).toContain(`tabindex="-1">${e.haslo}</h2>`);
    expect(html).toContain(`${near.length} powiąza`);
    expect(html).toContain("od środka mapy.");
    expect(html).toContain('<a href="/slowniczek/rag" class="slw-btn">Otwórz hasło</a>');
    expect(count(html, 'class="slw-map-jump"')).toBe(near.length);
    expect(html).toContain(">Odznacz</button>");
    expect(html).not.toContain("Kliknij punkt na mapie");
  });
});

describe("MapView drawing details", () => {
  it("sizes a point by its number of links, between 3 and 7, and enlarges the picked one", () => {
    const html = page("rag");
    // the <circle> of an entry, found by plain text search (no pattern built from a name)
    const r = (slug: string) => {
      const end = html.indexOf(`data-slug="${slug}"`);
      const tag = html.slice(html.lastIndexOf("<circle", end), end);
      return Number(tag.match(/ r="([\d.]+)"/)![1]);
    };
    const links = (slug: string) => graph.neighbours.get(slug)!.length;
    const quiet = ENTRIES.find((e) => links(e.slug) === 6 && e.slug !== "rag")!;
    const hub = ENTRIES.find((e) => links(e.slug) >= 24 && e.slug !== "rag")!;
    expect(r(quiet.slug)).toBe(4);
    expect(r(hub.slug)).toBe(7);
    expect(r("rag")).toBeCloseTo(3 + Math.min(4, links("rag") / 6) + 3, 5);
  });

  it("draws the links of the picked entry from its own point", () => {
    const html = page("rag");
    const at = html.match(/cx="([\d.]+)" cy="([\d.]+)"[^>]*data-slug="rag"/)!;
    const d = html.match(/class="slw-map-lines-on" d="([^"]+)"/)![1];
    expect(d.startsWith(`M${at[1]} ${at[2]}L`)).toBe(true);
  });

  it("is a square picture that fills the frame at the first zoom step", () => {
    const html = page();
    expect(html).toContain('viewBox="0 0 1000 1000"');
    expect(html).toContain('style="width:100%"');
    expect(html).toContain('role="img"');
  });

  it("ties the search field to its label and its hint", () => {
    const html = page();
    const id = html.match(/<label for="([^"]+)">Znajdź hasło na mapie<\/label>/)![1];
    expect(id).not.toBe("");
    expect(html).toContain(`<input id="${id}"`);
    const hint = html.match(/aria-describedby="([^"]+)"/)![1];
    expect(hint).not.toBe("");
    expect(hint).not.toBe(id);
    expect(html).toContain(
      `<small id="${hint}" class="slw-hint" role="status">Wpisz początek słowa`,
    );
    expect(html).not.toContain("Nie ma takiego hasła");
    expect(html).not.toContain("Wszystkie działy są ukryte");
  });

  it("names a point above it, not on it", () => {
    const html = page("rag");
    const at = html.match(/cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"[^>]*data-slug="rag"/)!;
    const name = html.match(/class="slw-map-name is-on" x="([\d.]+)" y="([\d.]+)"/)!;
    expect(Number(name[1])).toBe(Number(at[1]));
    // the picked point is drawn 3 larger than the radius its name is placed by
    expect(Number(name[2])).toBeCloseTo(Number(at[2]) - (Number(at[3]) - 3) - 5, 5);
  });
});

describe("MapView with a hub picked", () => {
  it("names only the hubs among its neighbours until the map is zoomed in: all are too many to read", () => {
    const hub = ENTRIES.find((e) => graph.neighbours.get(e.slug)!.length > 12)!;
    const near = graph.neighbours.get(hub.slug)!;
    const nearHubs = near.filter((slug) => graph.neighbours.get(slug)!.length >= 20);
    const html = page(hub.slug);
    expect(count(html, 'class="slw-map-name is-on"')).toBe(1);
    expect(count(html, 'class="slw-map-name"')).toBe(nearHubs.length);
    expect(nearHubs.length).toBeLessThan(near.length);
    expect(count(html, 'class="slw-map-jump"')).toBe(near.length);
  });
});

describe("MapView with an unknown entry asked for", () => {
  it("opens with nothing picked", () => {
    expect(page("nie-ma-takiego")).toContain("Kliknij punkt na mapie");
  });
});

describe("MapView: what the motion of the map reads from the drawing", () => {
  it("gives every point its position in the list and its place at rest", () => {
    const html = page();
    expect(count(html, " data-rest=")).toBe(ENTRIES.length);
    const tags = [...html.matchAll(/<circle[^>]*>/g)].map((m) => m[0]);
    tags.forEach((tag, i) => {
      expect(tag).toContain(`data-i="${i}"`);
      const [, cx, cy] = tag.match(/cx="([\d.]+)" cy="([\d.]+)"/)!;
      expect(tag).toContain(`data-rest="${cx} ${cy}"`);
    });
  });

  it("ties a name and the links of the picked entry to the point they belong to", () => {
    const html = page("rag");
    const i = html.match(/<circle[^>]*data-slug="rag" data-i="(\d+)"/)![1];
    expect(html).toMatch(new RegExp(`class="slw-map-lines-on" d="[^"]+" data-i="${i}"`));
    const dot = html.match(/cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"[^>]*data-slug="rag"/)!;
    const name = html.match(
      /class="slw-map-name is-on" x="([\d.]+)" y="([\d.]+)" data-i="(\d+)" data-lift="([\d.]+)"/,
    )!;
    expect(name[3]).toBe(i);
    // the name stands this far above its point; the picked point is drawn 3 larger than it counts
    expect(Number(name[4])).toBeCloseTo(Number(dot[3]) - 3 + 5, 5);
    expect(Number(name[2])).toBeCloseTo(Number(dot[2]) - Number(name[4]), 5);
  });

  it("marks no point as hovered or far without a mouse", () => {
    const html = page("rag");
    expect(html).not.toContain("is-hover");
    expect(html).not.toContain("is-far");
    expect(html).not.toContain("has-hover");
  });
});
