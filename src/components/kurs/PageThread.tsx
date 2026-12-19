import { useEffect, useRef, useState, type RefObject } from "react";
import { trackProgress } from "../../lib/scrollProgress";
import { sectionAt } from "../../lib/threadBot";
import { bitePoint, nextDirection, stopState, type Direction } from "../../lib/threadEat";
import { createFlow } from "../../lib/threadFlow";
import { buildThreadPath, lengthAtY, pointAtLength, type ThreadPath } from "../../lib/threadPath";
import {
  onPage,
  routeThread,
  type Stop,
  type StopKind,
  type ThreadSource,
} from "../../lib/threadRoute";
import { pageOffset } from "../../lib/pageOffset";

/** Where the reading line sits: 80 % down the viewport. */
const ANCHOR = 0.8;
/** How far outside the content edge the lanes run. */
const LANE_GAP = 24;
/** How fast the drawn line flows towards the reading line, px per second. */
const FLOW_SPEED = 2600;
const SECTION = ":scope > .kurs-section";
const KINDS: readonly StopKind[] = ["cross", "pass", "tap", "end"];

interface Geometry {
  path: ThreadPath;
  width: number;
  height: number;
  /** the elements the line goes through, and the length at which it reaches each */
  stops: { el: HTMLElement; at: number }[];
  /** each section's top and the id of its heading (what the robot types about) */
  sectionTops: number[];
  sectionIds: (string | null)[];
}

/**
 * Where the line comes out of the source (the hero terminal): from inside it, at the prompt line
 * (data-thread-out), so it emerges from the terminal's side; down the gutter left of it.
 */
function measureSource(source: HTMLElement, host: HTMLElement, leftLane: number): ThreadSource {
  const h = pageOffset(host);
  const s = pageOffset(source);
  const out = source.querySelector<HTMLElement>("[data-thread-out]");
  const outTop = out
    ? pageOffset(out).top + out.offsetHeight / 2
    : s.top + source.offsetHeight - 24;
  const left = s.left - h.left;
  // the drawing under the terminal (data-thread-through, the stairs): the line goes down through it
  // not shown (a phone leaves the stairs out: display none, no offset parent) = not on the route
  const drawing = source.parentElement?.querySelector<HTMLElement>("[data-thread-through]");
  const through = drawing?.offsetParent ? drawing : null;
  return {
    x: left + Math.min(40, source.offsetWidth / 4),
    y: outTop - h.top,
    gutter: Math.max(leftLane, left - LANE_GAP),
    through: through ? pageOffset(through).top + through.offsetHeight + 16 - h.top : undefined,
  };
}

/** `el`'s box inside `host`, summed over offset parents: a sliding (transformed) section does not skew it. */
function boxWithin(el: HTMLElement, host: HTMLElement) {
  let left = 0;
  let top = 0;
  let node: HTMLElement | null = el;
  while (node && node !== host) {
    left += node.offsetLeft;
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  // a card in a row the reader swipes (data-swipe, a phone) is where the row has scrolled it to
  left -= el.closest<HTMLElement>("[data-swipe]")?.scrollLeft ?? 0;
  return { left, top, width: el.offsetWidth, height: el.offsetHeight };
}

function measure(host: HTMLElement, source: HTMLElement | null): Geometry {
  const sections = [...host.querySelectorAll<HTMLElement>(SECTION)];
  const width = host.offsetWidth;
  const height = host.offsetHeight;
  const wrap = sections[0]?.querySelector<HTMLElement>(".kurs-wrap");
  let left = 8;
  let right = width - 8;
  if (wrap) {
    const cs = getComputedStyle(wrap);
    const box = boxWithin(wrap, host);
    left = Math.max(8, box.left + parseFloat(cs.paddingLeft) - LANE_GAP);
    right = Math.min(width - 8, box.left + box.width - parseFloat(cs.paddingRight) + LANE_GAP);
  }
  const els = [...host.querySelectorAll<HTMLElement>("[data-thread]")].filter(
    // displayed, and on the page across (not a card waiting off screen in a swiped row)
    (el) => el.offsetParent !== null && onPage(boxWithin(el, host), width),
  );
  const stops: Stop[] = els.map((el) => {
    const kind = el.dataset.thread as StopKind;
    const column = el.closest<HTMLElement>("[data-thread-column]");
    const colBox = column ? boxWithin(column, host) : null;
    return {
      ...boxWithin(el, host),
      kind: KINDS.includes(kind) ? kind : "tap",
      section: sections.findIndex((s) => s.contains(el)),
      columnBottom: colBox ? colBox.top + colBox.height : undefined,
    };
  });
  const route = routeThread({
    left,
    right,
    height,
    sectionTops: sections.map((s) => s.offsetTop),
    stops,
    source: source ? measureSource(source, host, left) : undefined,
  });
  const path = buildThreadPath(route.points);
  // each element is bitten where the thread meets it (kurs.css [data-eaten] reads these)
  els.forEach((el, i) => {
    const bite = bitePoint(route.points[route.arrivals[i]] ?? { x: 0, y: 0 }, stops[i]);
    el.style.setProperty("--bite-x", `${bite.x}%`);
    el.style.setProperty("--bite-y", `${bite.y}%`);
  });
  return {
    path,
    width,
    height,
    stops: els.map((el, i) => ({ el, at: path.vertexLengths[route.arrivals[i]] ?? 0 })),
    sectionTops: sections.map((s) => s.offsetTop),
    sectionIds: sections.map((s) => s.getAttribute("aria-labelledby")),
  };
}

/**
 * The thread down /kurs under the hero: one line that goes through the page's elements (routed by
 * lib/threadRoute from data-thread marks in the markup) and lights each up (data-lit) as the current
 * reaches it. It flows at a steady speed towards the reading line, so it visibly runs into a card,
 * through a row, into the photo and back. Sections rise in as the reading line reaches them
 * (data-reached, kurs.css). Scrolling back up it runs back in orange (data-rewind on the host) and
 * takes a bite out of each element it leaves (data-eaten, lib/threadEat); going down restores them.
 * Decorative: hidden from screen readers. Reduced motion: drawn whole at
 * once. No JS: no line, everything visible.
 */
export function PageThread({
  host,
  source,
  ready = true,
  onSection,
  onRewind,
  onLight,
}: {
  host: RefObject<HTMLElement | null>;
  /** where the line comes out (the hero terminal); it runs from there */
  source?: RefObject<HTMLElement | null>;
  /** false while the hero is still being built: the line waits in the source */
  ready?: boolean;
  /** the heading id of the section the line's tip is drawing now (null: still in the hero) */
  onSection?: (headingId: string | null) => void;
  /** the thread turned back up (true) or down again (false) */
  onRewind?: (rewinding: boolean) => void;
  /** an element the line just reached going down (a level, a myth): the robot may say its data-say */
  onLight?: (el: HTMLElement) => void;
}) {
  const [geo, setGeo] = useState<Geometry | null>(null);
  const fill = useRef<SVGPathElement>(null);
  const tip = useRef<SVGCircleElement>(null);
  const geoRef = useRef<Geometry | null>(null);
  /** set up by the effect below: re-aim after a new shape */
  const reshape = useRef<(() => void) | null>(null);
  const readyRef = useRef(ready);
  const onSectionRef = useRef(onSection);
  const onRewindRef = useRef(onRewind);
  const onLightRef = useRef(onLight);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let drawing: string | null = null;
    let dir: Direction = { rewinding: false, extreme: 0 };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rewinding = false;
    const paint = (len: number) => {
      const g = geoRef.current;
      if (!g) return;
      if (fill.current) fill.current.style.strokeDashoffset = `${g.path.total - len}`;
      const at = pointAtLength(g.path, len);
      tip.current?.setAttribute("transform", `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`);
      // where the tip is on screen: running back up, the robot rides it (kurs.css, .kurs-bot). Set
      // on the page, not the thread: the robot is the thread's sibling, so a value on the thread never
      // reached it and it ate its way up off screen (Kamil 2026-12-19, "not visible on a phone")
      const box = el.getBoundingClientRect();
      const page = el.closest<HTMLElement>(".kurs-page") ?? el;
      page.style.setProperty("--tip-x", `${Math.round(box.left + at.x)}px`);
      page.style.setProperty("--tip-y", `${Math.round(box.top + at.y)}px`);
      // reduced motion draws the whole line, then sets it at the reader: that is no turn back
      dir = still ? { rewinding: false, extreme: len } : nextDirection(dir, len);
      const back = dir.rewinding;
      if (back !== rewinding) {
        rewinding = back;
        el.toggleAttribute("data-rewind", back);
        onRewindRef.current?.(back);
      }
      for (const s of g.stops) {
        const prev = { lit: s.el.hasAttribute("data-lit"), eaten: s.el.hasAttribute("data-eaten") };
        // a nudge back (under REWIND_PX) keeps what was reached lit; only a real turn eats
        const next = stopState(prev, s.at, rewinding ? len : dir.extreme, rewinding);
        if (prev.lit !== next.lit) s.el.toggleAttribute("data-lit", next.lit);
        // reached going down for real, not rebuilt after the robot ate it on the way up
        if (next.lit && !prev.lit && !prev.eaten && !rewinding) onLightRef.current?.(s.el);
        if (prev.eaten !== next.eaten) s.el.toggleAttribute("data-eaten", next.eaten);
      }
      const i = sectionAt(g.sectionTops, at.y);
      const id = len > 0 && i >= 0 ? g.sectionIds[i] : null;
      if (id !== drawing) {
        drawing = id;
        onSectionRef.current?.(id);
      }
    };
    const flow = createFlow(
      {
        requestAnimationFrame: (cb) => window.requestAnimationFrame(cb),
        cancelAnimationFrame: (id) => window.cancelAnimationFrame(id),
        now: () => performance.now(),
      },
      paint,
      {
        speed: FLOW_SPEED,
        instant: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        // far behind (a fast scroll) it catches up quickly, so the reader is not left waiting
        catchUp: 8,
      },
    );
    let progress = 0;
    const aim = () => {
      const g = geoRef.current;
      if (g) flow.aim(readyRef.current ? lengthAtY(g.path, progress * g.height) : 0);
    };
    reshape.current = () => {
      const g = geoRef.current;
      if (!g) return;
      flow.reset(Math.min(flow.drawn(), g.path.total));
      aim();
    };
    let measureFrame = 0;
    const remeasure = () => {
      cancelAnimationFrame(measureFrame);
      measureFrame = requestAnimationFrame(() => setGeo(measure(el, source?.current ?? null)));
    };
    remeasure();
    // opening a lesson, a font arriving or a narrower window all move the elements
    const ro = new ResizeObserver(remeasure);
    ro.observe(el);
    // the terminal grows as it types: its prompt line moves
    if (source?.current) ro.observe(source.current);
    // a swiped row brings another card on the page: the thread goes through that one
    const rows = [...el.querySelectorAll<HTMLElement>("[data-swipe]")];
    rows.forEach((row) => row.addEventListener("scrollend", remeasure));
    const stop = trackProgress(
      el,
      [...el.querySelectorAll<HTMLElement>(SECTION)],
      window,
      ANCHOR,
      (p) => {
        progress = p;
        aim();
      },
    );
    // a tap (or click) on a bitten element gives it back: on a touch screen there is no hover
    const unbite = (e: MouseEvent) => {
      (e.target as Element | null)?.closest("[data-eaten]")?.removeAttribute("data-eaten");
    };
    el.addEventListener("click", unbite);
    return () => {
      el.removeEventListener("click", unbite);
      stop();
      ro.disconnect();
      rows.forEach((row) => row.removeEventListener("scrollend", remeasure));
      flow.stop();
      cancelAnimationFrame(measureFrame);
      reshape.current = null;
    };
  }, [host, source]);

  useEffect(() => {
    onSectionRef.current = onSection;
    onRewindRef.current = onRewind;
    onLightRef.current = onLight;
  }, [onSection, onRewind, onLight]);

  useEffect(() => {
    readyRef.current = ready;
    reshape.current?.();
  }, [ready]);

  useEffect(() => {
    geoRef.current = geo;
    // the program's own path gives way only once this line is there (kurs.css)
    host.current?.toggleAttribute("data-drawn", geo !== null);
    reshape.current?.();
  }, [geo, host]);

  if (!geo) return null;
  return (
    <svg
      className="kurs-thread-svg"
      aria-hidden="true"
      focusable="false"
      width={geo.width}
      height={geo.height}
      viewBox={`0 0 ${geo.width} ${geo.height}`}
    >
      <path className="kurs-thread-track" d={geo.path.d} />
      <path
        className="kurs-thread-fill"
        d={geo.path.d}
        ref={fill}
        style={{ strokeDasharray: `${geo.path.total}`, strokeDashoffset: `${geo.path.total}` }}
      />
      <circle className="kurs-thread-tip" ref={tip} r={6} />
    </svg>
  );
}
