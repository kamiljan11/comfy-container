import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ENTRIES, getEntry } from "../../content/slowniczek";
import { buildGraph, countBySteps } from "../../lib/slowniczek/graph";
import { nameBox } from "../../lib/slowniczek/mapNames";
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
    const named = [...html.matchAll(/data-name="([^"]+)"/g)].map((m) => m[1]);
    expect(named.length).toBeGreaterThan(8);
    expect(named.length).toBeLessThanOrEqual(20);
    const slugs = new Set(hubs.map((e) => e.slug));
    expect(named.filter((slug) => !slugs.has(slug))).toEqual([]);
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
    expect(html).toContain('class="slw-map-stage zoom-0"');
    expect(html).toContain('class="slw-map-svg"');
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
    expect(count(html, 'class="slw-map-mark is-on"')).toBe(1);
    expect(html).toMatch(/class="slw-map-mark is-on"[^>]*data-mark="rag"/);
    expect(count(html, 'class="slw-map-mark is-near"')).toBe(near.length);
    // the layer below keeps every point; it steps back as a whole
    expect(count(html, 'class="slw-map-dot"')).toBe(ENTRIES.length);
    const d = html.match(/class="slw-map-lines-on" d="([^"]+)"/)![1];
    expect(count(d, "M")).toBe(near.length);
    expect(html).toContain('class="slw-map-svg has-focus"');
  });

  it("names the entry and its neighbours, and no hub that is not a neighbour", () => {
    const html = page("rag");
    expect(count(html, 'class="slw-map-name is-on"')).toBe(1);
    const named = [...html.matchAll(/data-name="([^"]+)"/g)].map((m) => m[1]);
    expect(named[0]).toBe("rag");
    expect(named.length).toBeGreaterThan(near.length * 0.7);
    expect(named.slice(1).filter((slug) => !near.includes(slug))).toEqual([]);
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
    const r = (slug: string, attr = "data-slug") => {
      const end = html.indexOf(`${attr}="${slug}"`);
      const tag = html.slice(html.lastIndexOf("<circle", end), end);
      return Number(tag.match(/ r="([\d.]+)"/)![1]);
    };
    const links = (slug: string) => graph.neighbours.get(slug)!.length;
    const quiet = ENTRIES.find((e) => links(e.slug) === 6 && e.slug !== "rag")!;
    const hub = ENTRIES.find((e) => links(e.slug) >= 24 && e.slug !== "rag")!;
    expect(r(quiet.slug)).toBe(4);
    expect(r(hub.slug)).toBe(7);
    expect(r("rag", "data-mark")).toBeCloseTo(3 + Math.min(4, links("rag") / 6) + 3, 5);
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
    expect(html).toContain('style="width:min(100%, 80vh)"');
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

  it("names the picked point above it, not on it", () => {
    const html = page("rag");
    const at = html.match(/cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"[^>]*data-mark="rag"/)!;
    const name = html.match(/class="slw-map-name is-on" x="([\d.]+)" y="([\d.]+)"/)!;
    expect(Number(name[1])).toBe(Number(at[1]));
    expect(Number(name[2])).toBeLessThan(Number(at[2]) - Number(at[3]));
  });
});

describe("MapView with a hub picked", () => {
  it("names as many neighbours as are readable; the card lists them all", () => {
    const hub = ENTRIES.find((e) => graph.neighbours.get(e.slug)!.length > 20)!;
    const near = graph.neighbours.get(hub.slug)!;
    const html = page(hub.slug);
    expect(count(html, 'class="slw-map-name is-on"')).toBe(1);
    const others = count(html, 'class="slw-map-name"');
    expect(others).toBeGreaterThan(5);
    expect(others).toBeLessThan(20);
    expect(count(html, 'class="slw-map-jump"')).toBe(near.length);
  });
});

describe("MapView: names never cover each other", () => {
  it("whichever entry is picked", () => {
    for (const e of ENTRIES.filter((_, i) => i % 40 === 0)) {
      const boxes = [
        ...render(e.slug).matchAll(
          /<text[^>]* x="([-\d.]+)" y="([-\d.]+)" style="font-size:([\d.]+)px[^>]*>([^<]*)</g,
        ),
      ].map((m) => nameBox(m[4].replace(/&\w+;/g, "&"), Number(m[3]), Number(m[1]), Number(m[2])));
      expect(boxes.length).toBeGreaterThan(0);
      boxes.forEach((a, i) =>
        boxes.slice(i + 1).forEach((b) => {
          // half a map unit for the rounding of the written numbers
          const apart =
            a.x1 <= b.x0 + 0.5 || b.x1 <= a.x0 + 0.5 || a.y1 <= b.y0 + 0.5 || b.y1 <= a.y0 + 0.5;
          expect(apart, e.slug).toBe(true);
        }),
      );
    }
  });
});

describe("MapView with an unknown entry asked for", () => {
  it("opens with nothing picked", () => {
    expect(page("nie-ma-takiego")).toContain("Kliknij punkt na mapie");
  });
});

describe("MapView: what the motion of the map reads from the page", () => {
  it("gives every point its position in the list, and lays the canvas over the drawing", () => {
    const html = page();
    [...html.matchAll(/<circle[^>]*>/g)].forEach((m, i) => expect(m[0]).toContain(`data-i="${i}"`));
    expect(html).toMatch(/<\/svg><\/div><\/div><canvas class="slw-map-canvas" aria-hidden="true">/);
  });

  it("marks no point as under the mouse without a mouse", () => {
    expect(page("rag")).not.toContain("is-hover");
    expect(page()).not.toContain("has-focus");
  });
});
