import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { ENTRIES, getEntry } from "../../content/slowniczek";
import { CATEGORY_IDS, type CategoryId } from "../../lib/slowniczek/entry";
import { useDict } from "./useDict";
import {
  buildGraph,
  countBySteps,
  isNamed,
  layout,
  MAP_SIZE,
  MAX_STEPS,
  nearestPoint,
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
 * Which entry is picked, and where the keyboard goes when that changes. A newly picked entry is
 * shown in the card under the map: the card comes into view and takes the focus, so a tap on a
 * phone is answered and a press on a neighbour does not lose the keyboard. A pick made by typing
 * leaves the keyboard in the search field; after a clear from the card or with Esc it returns there.
 */
function usePick(initial: string | undefined) {
  const [picked, setPicked] = useState<string | null>(initial && AT.has(initial) ? initial : null);
  const cardTitle = useRef<HTMLHeadingElement>(null);
  const findInput = useRef<HTMLInputElement>(null);
  const firstRender = useRef(true);
  const typing = useRef(false);
  const backToSearch = useRef(false);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (!picked) {
      // cleared from the card (its button, Esc): the card is gone with its buttons, so the
      // keyboard goes back to the search field. Cleared by hiding a category: it stays on the box.
      if (backToSearch.current) findInput.current?.focus({ preventScroll: true });
      backToSearch.current = false;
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

  const pickByTyping = (slug: string) => {
    typing.current = true;
    setPicked(slug);
  };
  const clear = () => {
    backToSearch.current = true;
    setPicked(null);
  };
  return { picked, setPicked, pickByTyping, clear, cardTitle, findInput };
}

type Shown = ReadonlySet<CategoryId>;

/**
 * The map itself. The drawing is for the eye and the pointer; the same choice is reachable from
 * the keyboard through the search field and the list of linked entries, so the 666 points are not
 * 666 tab stops.
 */
export function MapView({
  initial,
  entryLink,
  backLink,
}: {
  initial?: string;
  /** The link to an entry's own page, made by the route (router links need the router around them). */
  entryLink: (slug: string, label: string) => ReactNode;
  backLink: ReactNode;
}) {
  const d = useDict();
  const { mapa } = d.t;
  const { picked, setPicked, pickByTyping, clear, cardTitle, findInput } = usePick(initial);
  const [shown, setShown] = useState<Shown>(new Set(CATEGORY_IDS));
  const [zoom, setZoom] = useState(0);
  const [query, setQuery] = useState("");
  const near = useMemo(() => new Set(picked ? GRAPH.neighbours.get(picked) : []), [picked]);

  const toggle = (c: CategoryId) => {
    const next = new Set(shown);
    if (next.has(c)) next.delete(c);
    else next.add(c);
    setShown(next);
    // a picked entry of a category that is now hidden would be a card about an invisible point
    if (picked && !next.has(getEntry(picked)!.kategoria)) setPicked(null);
  };
  const onFind = (value: string) => {
    setQuery(value);
    const hit = d.entries.find((e) => e.haslo.toLowerCase() === value.trim().toLowerCase());
    if (!hit || hit.slug === picked) return;
    // a word asked for by name is shown even if its category was hidden
    if (!shown.has(hit.kategoria)) setShown(new Set([...shown, hit.kategoria]));
    pickByTyping(hit.slug);
  };

  return (
    <div
      className="slw-map"
      onKeyDown={(ev) => {
        if (ev.key === "Escape" && picked) clear();
      }}
    >
      <MapTools query={query} onFind={onFind} findInput={findInput} shown={shown} toggle={toggle} />
      <div className="slw-map-frame">
        <ZoomButtons zoom={zoom} setZoom={setZoom} />
        <div className="slw-map-scroll">
          <Drawing picked={picked} near={near} shown={shown} zoom={zoom} setPicked={setPicked} />
        </div>
      </div>
      {shown.size === 0 && (
        <p className="slw-hint" role="status">
          {mapa.noCategories}
        </p>
      )}
      <Legend />
      <Card
        picked={picked}
        near={near}
        setPicked={setPicked}
        clear={clear}
        cardTitle={cardTitle}
        entryLink={entryLink}
      />
      <Reach backLink={backLink} />
    </div>
  );
}

/** How far the dictionary reaches, and the rule for when to stop adding words. */
function Reach({ backLink }: { backLink: ReactNode }) {
  const { mapa } = useDict().t;
  return (
    <section className="slw-map-reach">
      <h2>{mapa.reachTitle}</h2>
      <p>{mapa.reach(ENTRIES.length, GRAPH.edges.length, REACH.unreached, REACH.beyond)}</p>
      <p>{mapa.reachRule(MAX_STEPS)}</p>
      <p>{backLink}</p>
    </section>
  );
}

/** The search field and the category boxes above the map. */
function MapTools(props: {
  query: string;
  onFind: (value: string) => void;
  findInput: RefObject<HTMLInputElement | null>;
  shown: Shown;
  toggle: (c: CategoryId) => void;
}) {
  const d = useDict();
  const { mapa } = d.t;
  const listId = useId();
  const wanted = props.query.trim().toLowerCase();
  const noSuchWord =
    wanted !== "" && !d.entries.some((e) => e.haslo.toLowerCase().includes(wanted));
  return (
    <div className="slw-map-tools">
      <div className="slw-map-find">
        <label htmlFor={`${listId}-find`}>{mapa.find}</label>
        <input
          id={`${listId}-find`}
          ref={props.findInput}
          type="search"
          list={listId}
          value={props.query}
          onChange={(e) => props.onFind(e.target.value)}
          aria-describedby={`${listId}-hint`}
        />
        <small id={`${listId}-hint`} className="slw-hint" role="status">
          {noSuchWord ? mapa.noSuchWord : mapa.findHint}
        </small>
        <datalist id={listId}>
          {d.entries.map((e) => (
            <option key={e.slug} value={e.haslo} />
          ))}
        </datalist>
      </div>
      <fieldset className="slw-draw">
        <legend>{mapa.categories}</legend>
        {CATEGORY_IDS.map((c) => (
          <label key={c} className="slw-chip">
            <input type="checkbox" checked={props.shown.has(c)} onChange={() => props.toggle(c)} />
            <span>{d.t.categories[c].label}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}

function ZoomButtons({ zoom, setZoom }: { zoom: number; setZoom: (z: number) => void }) {
  const { mapa } = useDict().t;
  return (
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
  );
}

type DrawingProps = {
  picked: string | null;
  near: ReadonlySet<string>;
  shown: Shown;
  zoom: number;
  setPicked: (slug: string | null) => void;
};

/** The picture: all links, the links of the picked entry, the points and their names. */
function Drawing({ picked, near, shown, zoom, setPicked }: DrawingProps) {
  const { mapa } = useDict().t;
  /** A click or tap anywhere on the drawing picks the nearest visible point, if one is close. */
  const onClick = (ev: MouseEvent<SVGSVGElement>) => {
    const box = ev.currentTarget.getBoundingClientRect();
    if (box.width === 0) return;
    const scale = MAP_SIZE / box.width;
    const x = (ev.clientX - box.left) * scale;
    const y = (ev.clientY - box.top) * scale;
    const best = nearestPoint(POINTS, x, y, TAP_REACH_PX * scale, (slug) =>
      shown.has(getEntry(slug)!.kategoria),
    );
    if (best) setPicked(best === picked ? null : best);
  };
  return (
    <svg
      className={`slw-map-svg zoom-${zoom}${picked ? " has-pick" : ""}`}
      viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
      style={{ width: `${ZOOMS[zoom] * 100}%` }}
      role="img"
      aria-label={mapa.svgLabel}
      onClick={onClick}
    >
      <path className="slw-map-lines" d={ALL_LINES} />
      {picked && (
        <path className="slw-map-lines-on" d={[...near].map((n) => line(picked, n)).join("")} />
      )}
      <Dots picked={picked} near={near} shown={shown} />
      <Names picked={picked} near={near} shown={shown} zoomed={zoom > 0} />
    </svg>
  );
}

function Dots({ picked, near, shown }: Pick<DrawingProps, "picked" | "near" | "shown">) {
  const d = useDict();
  return POINTS.map((p) => {
    const on = p.slug === picked;
    const e = d.get(p.slug)!;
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
  });
}

function Names(props: Pick<DrawingProps, "picked" | "near" | "shown"> & { zoomed: boolean }) {
  const d = useDict();
  const { picked, near, shown, zoomed } = props;
  return POINTS.map((p) => {
    const e = d.get(p.slug)!;
    const named = isNamed({
      isPicked: p.slug === picked,
      isNeighbour: near.has(p.slug),
      isHub: GRAPH.neighbours.get(p.slug)!.length >= HUB_LINKS,
      anyPicked: picked !== null,
      neighbourCount: near.size,
      maxNames: MAX_NAMES,
      zoomed,
    });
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
  });
}

function Legend() {
  const { mapa } = useDict().t;
  return (
    <ul className="slw-map-legend" aria-label={mapa.legend}>
      {COUNTS.map((n, d) => (
        <li key={d}>
          <i style={{ background: STEP_COLORS[d] }} />
          {mapa.steps(d)} ({n})
        </li>
      ))}
    </ul>
  );
}

/** The picked entry under the map: what it is, where it stands, and the entries it links with. */
function Card(props: {
  picked: string | null;
  near: ReadonlySet<string>;
  setPicked: (slug: string | null) => void;
  clear: () => void;
  cardTitle: RefObject<HTMLHeadingElement | null>;
  entryLink: (slug: string, label: string) => ReactNode;
}) {
  const d = useDict();
  const { mapa } = d.t;
  const entry = props.picked ? d.get(props.picked) : undefined;
  if (!entry) {
    return (
      <section className="slw-map-card">
        <p>{mapa.pick}</p>
      </section>
    );
  }
  return (
    <section className="slw-map-card">
      <h2 className="slw-head" ref={props.cardTitle} tabIndex={-1}>
        {entry.haslo}
      </h2>
      <p className="slw-map-meta">
        {d.t.categories[entry.kategoria].label} · {mapa.stepsOf(GRAPH.steps.get(entry.slug))}{" "}
        {mapa.links(props.near.size)}.
      </p>
      <p className="slw-short">{entry.krotko}</p>
      <div className="slw-actions">
        {props.entryLink(entry.slug, mapa.open)}
        <button type="button" className="slw-btn slw-btn-2" onClick={props.clear}>
          {mapa.clear}
        </button>
      </div>
      <h3 className="slw-map-sub">{mapa.linkedWith}</h3>
      <ul className="slw-map-near">
        {[...props.near].map((slug) => (
          <li key={slug}>
            <button type="button" className="slw-map-jump" onClick={() => props.setPicked(slug)}>
              {d.get(slug)!.haslo}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
