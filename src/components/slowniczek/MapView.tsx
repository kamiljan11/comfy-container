import {
  memo,
  useCallback,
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
import { useMapMotion } from "./useMapMotion";
import { useMapZoom } from "./useMapZoom";
import { hoveredSlug, indexGraph } from "../../lib/slowniczek/motion";
import { GROWS, type Scene } from "../../lib/slowniczek/mapPaint";
import { placeNames, type NameWish, type PlacedName } from "../../lib/slowniczek/mapNames";
import {
  buildGraph,
  countBySteps,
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
/** Names on the map before zooming in: more than this is a cloud of words, even when they fit. */
const MAX_NAMES = 20;
/** Size of a name on the screen, whatever the zoom and the width of the window. */
const NAME_PX = 12.5;
const NAME_ON_PX = 16;
/** Width of the drawing assumed until it is measured (and in the page as the server sends it). */
const USUAL_WIDTH = 700;

const GRAPH = buildGraph(ENTRIES);
const POINTS = layout(ENTRIES, GRAPH);
const AT = new Map(POINTS.map((p) => [p.slug, p]));
/** The same graph by position in POINTS, for the motion of the map. */
const INDEX_OF = new Map(POINTS.map((p, i) => [p.slug, i]));
const SLUGS = POINTS.map((p) => p.slug);
const BY_INDEX = indexGraph(SLUGS, GRAPH.neighbours);
const COUNTS = countBySteps(GRAPH);
const REACH = reach(GRAPH);
const line = (a: string, b: string) =>
  `M${AT.get(a)!.x} ${AT.get(a)!.y}L${AT.get(b)!.x} ${AT.get(b)!.y}`;
const ALL_LINES = GRAPH.edges.map(([a, b]) => line(a, b)).join("");
const DEGREE = POINTS.map((p) => GRAPH.neighbours.get(p.slug)!.length);
/** Most linked first: the order in which names get their place. */
const BY_DEGREE = POINTS.map((_, i) => i).sort((a, b) => DEGREE[b] - DEGREE[a]);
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
        <Drawing
          picked={picked}
          shown={shown}
          zoom={zoom}
          setZoom={setZoom}
          setPicked={setPicked}
        />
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
        <div className="slw-chips">
          {CATEGORY_IDS.map((c) => (
            <label key={c} className="slw-chip">
              <input
                type="checkbox"
                checked={props.shown.has(c)}
                onChange={() => props.toggle(c)}
              />
              <span>{d.t.categories[c].label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

const zoomTo = (z: number) => Math.min(ZOOMS.length - 1, Math.max(0, z));

function ZoomButtons({ zoom, setZoom }: { zoom: number; setZoom: (z: number) => void }) {
  const { mapa } = useDict().t;
  return (
    <div className="slw-map-zoom" role="group" aria-label={mapa.zoom}>
      {/* aria-disabled, not disabled: a disabled button drops the keyboard focus to the page */}
      <button
        type="button"
        className="slw-btn slw-btn-2"
        onClick={() => setZoom(zoomTo(zoom - 1))}
        aria-disabled={zoom === 0}
        aria-label={mapa.zoomOut}
      >
        −
      </button>
      <button
        type="button"
        className="slw-btn slw-btn-2"
        onClick={() => setZoom(zoomTo(zoom + 1))}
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
  shown: Shown;
  zoom: number;
  setZoom: (z: number) => void;
  setPicked: (slug: string | null) => void;
};

/** Which names the map tries to show, the important ones first (they get the best places). */
function nameWishes(o: {
  focus: number;
  shown: (i: number) => boolean;
  zoomed: boolean;
  nameOf: (i: number) => string;
  /** map units per screen pixel */
  unit: number;
}): NameWish[] {
  const wish = (i: number, must = false): NameWish => ({
    i,
    x: POINTS[i].x,
    y: POINTS[i].y,
    r: radius(SLUGS[i]) + (must ? GROWS.on : 0),
    text: o.nameOf(i),
    size: (must ? NAME_ON_PX : NAME_PX) * o.unit,
    must,
  });
  if (o.focus >= 0) {
    const near = new Set(BY_INDEX.links[o.focus]);
    const linked = BY_DEGREE.filter((i) => near.has(i) && o.shown(i));
    return [wish(o.focus, true), ...linked.map((i) => wish(i))];
  }
  // nothing in focus: the hubs, and once zoomed in every entry there is room for
  return BY_DEGREE.filter((i) => o.shown(i) && (o.zoomed || DEGREE[i] >= HUB_LINKS)).map((i) =>
    wish(i),
  );
}

/** Width of an element on the screen, kept up to date; `null` until it is measured. */
function useWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setWidth(Math.round(el.offsetWidth) || null));
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref]);
  return width;
}

/** What the map shows for the point under the mouse (-1 = none), drawn the same by SVG and canvas. */
function useScene(o: {
  isShown: (slug: string) => boolean;
  pickedAt: number;
  zoomed: boolean;
  width: number;
}) {
  const d = useDict();
  const { isShown, pickedAt, zoomed, width } = o;
  return useMemo(() => {
    const dots = SLUGS.map((slug) => ({
      r: radius(slug),
      fill: STEP_COLORS[ringOf(GRAPH, slug)],
      hidden: !isShown(slug),
    }));
    let last: { hovered: number; scene: Scene } | null = null;
    // asked for on every frame of the motion: worked out again only when the focus changes
    return (hovered: number): Scene => {
      if (last?.hovered === hovered) return last.scene;
      const focus = hoveredSlug(SLUGS, hovered, isShown) === null ? pickedAt : hovered;
      const wishes = nameWishes({
        focus,
        shown: (i) => isShown(SLUGS[i]),
        zoomed,
        nameOf: (i) => d.get(SLUGS[i])!.haslo,
        unit: MAP_SIZE / width,
      });
      const scene: Scene = {
        dots,
        edges: BY_INDEX.edges,
        focus:
          focus < 0 ? null : { i: focus, picked: focus === pickedAt, near: BY_INDEX.links[focus] },
        names: placeNames(wishes, MAP_SIZE, zoomed ? Infinity : MAX_NAMES),
      };
      last = { hovered, scene };
      return scene;
    };
  }, [isShown, pickedAt, zoomed, width, d]);
}

/**
 * The picture, in two layers: all links and points below, and on top the point in focus with its
 * links and the names. The focus is the point the mouse rests on, or else the picked entry; the
 * card under the map always shows the picked one. A new focus changes only the small top layer and
 * the opacity of the lower one, so moving the mouse stays cheap. While the points move a canvas
 * shows them (`useMapMotion`); their places here are the places at rest.
 */
function Drawing({ picked, shown, zoom, setZoom, setPicked }: DrawingProps) {
  const d = useDict();
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const width = useWidth(stage);
  useMapZoom({ scroll, stage }, zoom, (by) => setZoom(zoomTo(zoom + by)));
  const isShown = useCallback((slug: string) => shown.has(getEntry(slug)!.kategoria), [shown]);
  const pickedAt = picked ? INDEX_OF.get(picked)! : -1;

  const sceneFor = useScene({
    isShown,
    pickedAt,
    zoomed: zoom > 0,
    width: width ?? USUAL_WIDTH * ZOOMS[zoom],
  });

  const motion = useMapMotion(
    { stage, svg, scroll, canvas },
    {
      points: POINTS,
      links: BY_INDEX.links,
      size: MAP_SIZE,
      picked: pickedAt,
      allowed: (i) => isShown(SLUGS[i]),
      reachPx: TAP_REACH_PX,
      scene: sceneFor,
    },
  );
  const scene = sceneFor(motion.hovered);
  /** A click or tap anywhere on the drawing picks the nearest visible point, if one is close. */
  const onClick = (ev: MouseEvent<SVGSVGElement>) => {
    // the click that ends a drag is the end of the drag, not a choice
    if (motion.wasDrag()) return;
    // the point as it is drawn now (the map may still be swinging); the same answer as the hover
    const i = motion.pointAt(ev.clientX, ev.clientY);
    const best = i === null ? restPointAt(ev, isShown) : (SLUGS[i] ?? null);
    if (best) setPicked(best === picked ? null : best);
  };
  return (
    <>
      <div className="slw-map-scroll" ref={scroll}>
        <div
          className={`slw-map-stage zoom-${zoom}${width ? " is-measured" : ""}`}
          ref={stage}
          style={stageWidth(zoom)}
        >
          <svg
            ref={svg}
            className={`slw-map-svg${scene.focus ? " has-focus" : ""}`}
            viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
            role="img"
            aria-label={d.t.mapa.svgLabel}
            onClick={onClick}
          >
            <path className="slw-map-lines" d={ALL_LINES} />
            <Dots shown={shown} />
          </svg>
          <Focus scene={scene} />
        </div>
      </div>
      <canvas className="slw-map-canvas" ref={canvas} aria-hidden="true" />
    </>
  );
}

/** At the first step the whole map fits the window; after that it is wider than its frame. */
const stageWidth = (zoom: number) =>
  zoom === 0 ? { width: "min(100%, 80vh)" } : { width: `${ZOOMS[zoom] * 100}%` };

/** The point meant by a click, by the places at rest: used until the motion has taken over. */
function restPointAt(ev: MouseEvent<SVGSVGElement>, isShown: (slug: string) => boolean) {
  const box = ev.currentTarget.getBoundingClientRect();
  if (box.width === 0) return null;
  const scale = MAP_SIZE / box.width;
  const x = (ev.clientX - box.left) * scale;
  const y = (ev.clientY - box.top) * scale;
  return nearestPoint(POINTS, x, y, TAP_REACH_PX * scale, isShown);
}

/** Every point, at its place at rest. Does not depend on the focus, so the mouse never redraws it. */
const Dots = memo(function Dots({ shown }: { shown: Shown }) {
  const d = useDict();
  return POINTS.map((p, i) => {
    const e = d.get(p.slug)!;
    return (
      <circle
        key={p.slug}
        className={shown.has(e.kategoria) ? "slw-map-dot" : "slw-map-dot is-dim"}
        cx={p.x}
        cy={p.y}
        r={radius(p.slug)}
        fill={STEP_COLORS[ringOf(GRAPH, p.slug)]}
        data-slug={p.slug}
        data-i={i}
      >
        <title>{e.haslo}</title>
      </circle>
    );
  });
});

/** The top layer: the point in focus, its links and linked points, and the names. */
function Focus({ scene }: { scene: Scene }) {
  const { focus, dots, names } = scene;
  const mark = (i: number, state: "on" | "hover" | "near") => (
    <circle
      key={SLUGS[i]}
      className={`slw-map-mark is-${state}`}
      cx={POINTS[i].x}
      cy={POINTS[i].y}
      r={dots[i].r + (state === "near" ? 0 : GROWS[state])}
      fill={dots[i].fill}
      data-mark={SLUGS[i]}
    />
  );
  return (
    // keyed: a new focus is a new element, so it fades in each time
    <svg
      key={focus ? SLUGS[focus.i] : ""}
      className="slw-map-focus"
      viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
      aria-hidden="true"
    >
      {focus && (
        <>
          <path
            className="slw-map-lines-on"
            d={focus.near.map((j) => line(SLUGS[focus.i], SLUGS[j])).join("")}
          />
          {focus.near.filter((j) => !dots[j].hidden).map((j) => mark(j, "near"))}
          {mark(focus.i, focus.picked ? "on" : "hover")}
        </>
      )}
      {names.map((n) => (
        <Name key={SLUGS[n.i]} name={n} />
      ))}
    </svg>
  );
}

function Name({ name: n }: { name: PlacedName }) {
  return (
    <text
      className={n.must ? "slw-map-name is-on" : "slw-map-name"}
      x={round(POINTS[n.i].x + n.dx)}
      y={round(POINTS[n.i].y + n.dy)}
      style={{ fontSize: `${round(n.size)}px`, strokeWidth: `${round(n.size * 0.3)}px` }}
      data-name={SLUGS[n.i]}
    >
      {n.text}
    </text>
  );
}
const round = (v: number) => Math.round(v * 10) / 10;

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
