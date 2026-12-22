import { Link } from "@tanstack/react-router";
import { useEffect, useId, useMemo, useRef, useState, type MouseEvent } from "react";
import { ENTRIES, getEntry } from "../../content/slowniczek";
import { mapa, ui } from "../../content/slowniczek/pl";
import { CATEGORIES, CATEGORY_IDS, type CategoryId } from "../../lib/slowniczek/entry";
import {
  buildGraph,
  countBySteps,
  layout,
  MAP_SIZE,
  MAX_STEPS,
  reach,
  ringOf,
} from "../../lib/slowniczek/graph";

/**
 * Heat by steps from the core: hot in the middle, cool at the rim. Same order as the legend.
 * Contrast against the panel (#fbf6e8), measured: 7.8, 4.2, 3.6, 5.3, 6.6 (3:1 needed for a mark
 * that is not text). Colour is not the only carrier: the distance of a point from the middle of
 * the map (which of the five rings of points it stands on) says the same thing.
 */
const STEP_COLORS = ["#8e2a1e", "#c2571a", "#a8790a", "#4f7034", "#2f5d73"];
/** Entries with at least this many links keep their name on the map at all times. */
const HUB_LINKS = 20;
const ZOOMS = [1, 1.75, 2.75, 4];
/** A tap picks the nearest point within this many screen pixels: a point alone is too small for a finger. */
const TAP_REACH_PX = 24;
/** Up to this many neighbours are named on the map without zooming in. */
const MAX_NAMES = 12;

const GRAPH = buildGraph(ENTRIES);
const POINTS = layout(ENTRIES, GRAPH);
const AT = new Map(POINTS.map((p) => [p.slug, p]));
const COUNTS = countBySteps(GRAPH);
const REACH = reach(GRAPH);
const line = (a: string, b: string) =>
  `M${AT.get(a)!.x} ${AT.get(a)!.y}L${AT.get(b)!.x} ${AT.get(b)!.y}`;
const ALL_LINES = GRAPH.edges.map(([a, b]) => line(a, b)).join("");
const radius = (slug: string) => 3 + Math.min(4, GRAPH.neighbours.get(slug)!.length / 6);

/**
 * The map itself. The drawing is for the eye and the pointer; the same choice is reachable from
 * the keyboard through the search field and the list of linked entries, so the 666 points are not
 * 666 tab stops.
 */
export function MapView({ initial }: { initial?: string }) {
  const [picked, setPicked] = useState<string | null>(initial && AT.has(initial) ? initial : null);
  const [shown, setShown] = useState<ReadonlySet<CategoryId>>(new Set(CATEGORY_IDS));
  const [zoom, setZoom] = useState(0);
  const [query, setQuery] = useState("");
  const listId = useId();
  const cardTitle = useRef<HTMLHeadingElement>(null);
  const findInput = useRef<HTMLInputElement>(null);
  const firstRender = useRef(true);
  /** Set while a pick comes from typing in the search field: the keyboard has to stay there. */
  const typing = useRef(false);

  // A newly picked entry is shown in the card under the map: bring it into view and put the
  // keyboard there, so a tap on a phone is answered and a press on a neighbour does not lose focus.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (!picked) {
      // the card is gone with its buttons: the keyboard goes back to the search field
      findInput.current?.focus({ preventScroll: true });
      return;
    }
    if (typing.current) {
      typing.current = false;
      return;
    }
    cardTitle.current?.focus({ preventScroll: true });
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cardTitle.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  }, [picked]);

  const entry = picked ? getEntry(picked) : undefined;
  const near = useMemo(() => new Set(picked ? GRAPH.neighbours.get(picked) : []), [picked]);
  const pickedLines = picked ? [...near].map((n) => line(picked, n)).join("") : "";

  const toggle = (c: CategoryId) => {
    const next = new Set(shown);
    if (next.has(c)) next.delete(c);
    else next.add(c);
    setShown(next);
    // a picked entry of a category that is now hidden would be a card about an invisible point
    if (entry && !next.has(entry.kategoria)) setPicked(null);
  };
  const wanted = query.trim().toLowerCase();
  const noSuchWord = wanted !== "" && !ENTRIES.some((e) => e.haslo.toLowerCase().includes(wanted));
  const onFind = (value: string) => {
    setQuery(value);
    const hit = ENTRIES.find((e) => e.haslo.toLowerCase() === value.trim().toLowerCase());
    if (hit && hit.slug !== picked) {
      typing.current = true;
      // a word asked for by name is shown even if its category was hidden
      if (!shown.has(hit.kategoria)) setShown(new Set([...shown, hit.kategoria]));
      setPicked(hit.slug);
    }
  };
  /** A click or tap anywhere on the drawing picks the nearest visible point, if one is close. */
  const onMapClick = (ev: MouseEvent<SVGSVGElement>) => {
    const box = ev.currentTarget.getBoundingClientRect();
    if (box.width === 0) return;
    const scale = MAP_SIZE / box.width;
    const x = (ev.clientX - box.left) * scale;
    const y = (ev.clientY - box.top) * scale;
    let best: string | null = null;
    let bestDistance = TAP_REACH_PX * scale;
    for (const p of POINTS) {
      if (!shown.has(getEntry(p.slug)!.kategoria)) continue;
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestDistance) {
        bestDistance = d;
        best = p.slug;
      }
    }
    if (best) setPicked(best === picked ? null : best);
  };

  return (
    <div
      className="slw-map"
      onKeyDown={(ev) => {
        if (ev.key === "Escape" && picked) setPicked(null);
      }}
    >
      <div className="slw-map-tools">
        <div className="slw-map-find">
          <label htmlFor={`${listId}-find`}>{mapa.find}</label>
          <input
            id={`${listId}-find`}
            ref={findInput}
            type="search"
            list={listId}
            value={query}
            onChange={(e) => onFind(e.target.value)}
            aria-describedby={`${listId}-hint`}
          />
          <small id={`${listId}-hint`} className="slw-hint" role="status">
            {noSuchWord ? mapa.noSuchWord : mapa.findHint}
          </small>
          <datalist id={listId}>
            {ENTRIES.map((e) => (
              <option key={e.slug} value={e.haslo} />
            ))}
          </datalist>
        </div>
        <fieldset className="slw-draw">
          <legend>{mapa.categories}</legend>
          {CATEGORY_IDS.map((c) => (
            <label key={c} className="slw-chip">
              <input type="checkbox" checked={shown.has(c)} onChange={() => toggle(c)} />
              <span>{CATEGORIES[c].label}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="slw-map-frame">
        <div className="slw-map-zoom" role="group" aria-label={mapa.zoom}>
          {/* aria-disabled, not disabled: a disabled button drops the keyboard focus to the page */}
          <button
            type="button"
            className="slw-btn slw-btn-2"
            onClick={() => setZoom(Math.max(0, zoom - 1))}
            aria-disabled={zoom === 0}
            aria-label={mapa.zoomOut}
          >
            −
          </button>
          <button
            type="button"
            className="slw-btn slw-btn-2"
            onClick={() => setZoom(Math.min(ZOOMS.length - 1, zoom + 1))}
            aria-disabled={zoom === ZOOMS.length - 1}
            aria-label={mapa.zoomIn}
          >
            +
          </button>
          <span className="slw-map-zoom-n" role="status">
            {mapa.zoomStep(zoom + 1, ZOOMS.length)}
          </span>
        </div>
        <div className="slw-map-scroll">
          <svg
            className={`slw-map-svg zoom-${zoom}${picked ? " has-pick" : ""}`}
            viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
            style={{ width: `${ZOOMS[zoom] * 100}%` }}
            role="img"
            aria-label={mapa.svgLabel}
            onClick={onMapClick}
          >
            <path className="slw-map-lines" d={ALL_LINES} />
            {picked && <path className="slw-map-lines-on" d={pickedLines} />}
            {POINTS.map((p) => {
              const e = getEntry(p.slug)!;
              const on = p.slug === picked;
              const dim = !shown.has(e.kategoria) || (picked !== null && !on && !near.has(p.slug));
              return (
                <circle
                  key={p.slug}
                  className={on ? "slw-map-dot is-on" : dim ? "slw-map-dot is-dim" : "slw-map-dot"}
                  cx={p.x}
                  cy={p.y}
                  r={on ? radius(p.slug) + 3 : radius(p.slug)}
                  fill={STEP_COLORS[ringOf(GRAPH, p.slug)]}
                  data-slug={p.slug}
                >
                  <title>{e.haslo}</title>
                </circle>
              );
            })}
            {POINTS.map((p) => {
              const e = getEntry(p.slug)!;
              const hub = GRAPH.neighbours.get(p.slug)!.length >= HUB_LINKS;
              // a hub has too many neighbours to name them all at this size: zoom in for that,
              // the full list is under the map either way
              const nearNamed = near.has(p.slug) && (near.size <= MAX_NAMES || zoom > 0);
              const named = p.slug === picked || nearNamed || (picked === null && hub);
              if (!named || !shown.has(e.kategoria)) return null;
              return (
                <text
                  key={p.slug}
                  className={p.slug === picked ? "slw-map-name is-on" : "slw-map-name"}
                  x={p.x}
                  y={p.y - radius(p.slug) - 5}
                >
                  {e.haslo}
                </text>
              );
            })}
          </svg>
        </div>
      </div>

      {shown.size === 0 && (
        <p className="slw-hint" role="status">
          {mapa.noCategories}
        </p>
      )}
      <ul className="slw-map-legend" aria-label={mapa.legend}>
        {COUNTS.map((n, d) => (
          <li key={d}>
            <i style={{ background: STEP_COLORS[d] }} />
            {mapa.steps(d)} ({n})
          </li>
        ))}
      </ul>

      <section className="slw-map-card">
        {entry ? (
          <>
            <h2 className="slw-head" ref={cardTitle} tabIndex={-1}>
              {entry.haslo}
            </h2>
            <p className="slw-map-meta">
              {CATEGORIES[entry.kategoria].label} · {mapa.stepsOf(GRAPH.steps.get(entry.slug))}{" "}
              {mapa.links(near.size)}.
            </p>
            <p className="slw-short">{entry.krotko}</p>
            <div className="slw-actions">
              <Link className="slw-btn" to="/slowniczek/$slug" params={{ slug: entry.slug }}>
                {mapa.open}
              </Link>
              <button type="button" className="slw-btn slw-btn-2" onClick={() => setPicked(null)}>
                {mapa.clear}
              </button>
            </div>
            <h3 className="slw-map-sub">{mapa.linkedWith}</h3>
            <ul className="slw-map-near">
              {[...near].map((slug) => (
                <li key={slug}>
                  <button type="button" className="slw-map-jump" onClick={() => setPicked(slug)}>
                    {getEntry(slug)!.haslo}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>{mapa.pick}</p>
        )}
      </section>

      <section className="slw-map-reach">
        <h2>{mapa.reachTitle}</h2>
        <p>{mapa.reach(ENTRIES.length, GRAPH.edges.length, REACH.unreached, REACH.beyond)}</p>
        <p>{mapa.reachRule(MAX_STEPS)}</p>
        <p>
          <Link to="/slowniczek">← {ui.back}</Link>
        </p>
      </section>
    </div>
  );
}
