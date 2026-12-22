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

describe("MapView with nothing picked", () => {
  const html = render();

  it("draws one point per entry and one path with all the links", () => {
    expect(count(html, "<circle")).toBe(ENTRIES.length);
    expect(count(html, 'class="slw-map-dot"')).toBe(ENTRIES.length);
    expect(count(html, 'class="slw-map-lines"')).toBe(1);
    expect(html).not.toContain("slw-map-lines-on");
    // each link is one "M x y L x y" in the path
    const d = html.match(/class="slw-map-lines" d="([^"]+)"/)![1];
    expect(count(d, "M")).toBe(graph.edges.length);
  });

  it("names the hubs and nothing else", () => {
    const hubs = ENTRIES.filter((e) => graph.neighbours.get(e.slug)!.length >= 20);
    expect(hubs.length).toBeGreaterThan(5);
    expect(count(html, 'class="slw-map-name"')).toBe(hubs.length);
    expect(html).not.toContain("slw-map-name is-on");
  });

  it("shows the legend with the count of every ring", () => {
    const counts = countBySteps(graph);
    expect(count(html, "<li><i")).toBe(counts.length);
    for (const n of counts) expect(html).toContain(`(${n})</li>`);
    expect(html).toContain("#8e2a1e");
  });

  it("offers every category as a ticked box and every entry in the search list", () => {
    expect(count(html, 'type="checkbox" checked=""')).toBe(7);
    expect(count(html, "<option")).toBe(ENTRIES.length);
  });

  it("asks to pick a point and tells how far the dictionary reaches", () => {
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
    expect(html).toMatch(/aria-disabled="true" aria-label="Pomniejsz"/);
    expect(html).toMatch(/aria-disabled="false" aria-label="Powiększ"/);
  });
});

describe("MapView with an entry picked", () => {
  const html = render("rag");
  const near = graph.neighbours.get("rag")!;

  it("marks the point, draws its links and steps the others back", () => {
    expect(count(html, 'class="slw-map-dot is-on"')).toBe(1);
    expect(html).toMatch(/class="slw-map-dot is-on"[^>]*data-slug="rag"/);
    expect(count(html, 'class="slw-map-dot is-dim"')).toBe(ENTRIES.length - 1 - near.length);
    const d = html.match(/class="slw-map-lines-on" d="([^"]+)"/)![1];
    expect(count(d, "M")).toBe(near.length);
    expect(html).toContain('class="slw-map-svg zoom-0 has-pick"');
  });

  it("names the entry and its neighbours, and no hub that is not a neighbour", () => {
    expect(count(html, 'class="slw-map-name is-on"')).toBe(1);
    expect(count(html, 'class="slw-map-name"')).toBe(near.length);
  });

  it("shows the card: name, place, links, the way to the entry and its neighbours", () => {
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

describe("MapView with a hub picked", () => {
  it("leaves the neighbours unnamed until the map is zoomed in: they are too many to read", () => {
    const hub = ENTRIES.find((e) => graph.neighbours.get(e.slug)!.length > 12)!;
    const html = render(hub.slug);
    expect(count(html, 'class="slw-map-name is-on"')).toBe(1);
    expect(count(html, 'class="slw-map-name"')).toBe(0);
    expect(count(html, 'class="slw-map-jump"')).toBe(graph.neighbours.get(hub.slug)!.length);
  });
});

describe("MapView with an unknown entry asked for", () => {
  it("opens with nothing picked", () => {
    expect(render("nie-ma-takiego")).toContain("Kliknij punkt na mapie");
  });
});
