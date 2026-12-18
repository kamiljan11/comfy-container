import { useEffect, useRef, useState, type RefObject } from "react";
import { lengthAtY, threadPathD, threadPoints, type Point } from "../../lib/pageThread";
import { trackProgress } from "../../lib/scrollProgress";

/** Where the thread's tip sits while reading: 80 % down the viewport. */
const ANCHOR = 0.8;
/** How far outside the content edge the thread runs. */
const LANE_GAP = 24;
const SECTION = ":scope > .kurs-section";

interface Geometry {
  d: string;
  knots: Point[];
  width: number;
  height: number;
}

/** `el`'s top inside `ancestor`, summed over offset parents (a heading may sit in a positioned box). */
function topWithin(el: HTMLElement, ancestor: HTMLElement): number {
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return y;
}

/** Measures the sections of `host` (offsets, so a section sliding in does not skew it). */
function measure(host: HTMLElement): Geometry {
  const sections = [...host.querySelectorAll<HTMLElement>(SECTION)];
  const wrap = sections[0]?.querySelector<HTMLElement>(".kurs-wrap");
  const width = host.offsetWidth;
  const height = host.offsetHeight;
  let left = 8;
  let right = width - 8;
  if (wrap) {
    const cs = getComputedStyle(wrap);
    const contentLeft = wrap.offsetLeft + parseFloat(cs.paddingLeft);
    const contentRight = wrap.offsetLeft + wrap.offsetWidth - parseFloat(cs.paddingRight);
    left = Math.max(8, contentLeft - LANE_GAP);
    right = Math.min(width - 8, contentRight + LANE_GAP);
  }
  const layout = {
    left,
    right,
    height,
    sections: sections.map((s) => {
      const h = s.querySelector<HTMLElement>("h2");
      const headingY = s.offsetTop + (h ? topWithin(h, s) + h.offsetHeight / 2 : 0);
      return { top: s.offsetTop, bottom: s.offsetTop + s.offsetHeight, headingY };
    }),
  };
  const { points, knots } = threadPoints(layout);
  return { d: threadPathD(points), knots, width, height };
}

/**
 * The thread down /kurs under the hero: an SVG line that ties a knot at each section heading and
 * swings from side to side between sections, drawn as far as the reader has got; each section rises
 * in when the tip reaches it (data-reached, CSS in kurs.css). Decorative: hidden from screen readers.
 * Reduced motion: drawn whole at once (trackProgress). No JS: no line, every section visible.
 */
export function PageThread({ host }: { host: RefObject<HTMLElement | null> }) {
  const [geo, setGeo] = useState<Geometry | null>(null);
  const fill = useRef<SVGPathElement>(null);
  const tip = useRef<SVGCircleElement>(null);
  const knotsRef = useRef<SVGGElement>(null);
  const progress = useRef(0);

  // draws the line up to the current progress; called on every scroll frame and after a re-measure
  const draw = useRef(() => {});
  draw.current = () => {
    const path = fill.current;
    const el = host.current;
    if (!path || !el || !geo) return;
    const total = path.getTotalLength();
    const y = progress.current * geo.height;
    const len = lengthAtY((l) => path.getPointAtLength(l), total, y);
    path.style.strokeDasharray = `${total}`;
    path.style.strokeDashoffset = `${total - len}`;
    const at = path.getPointAtLength(len);
    tip.current?.setAttribute("cx", at.x.toFixed(1));
    tip.current?.setAttribute("cy", at.y.toFixed(1));
    knotsRef.current?.querySelectorAll("circle").forEach((c, i) => {
      c.toggleAttribute("data-reached", (geo.knots[i]?.y ?? Infinity) <= y + 1);
    });
  };

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let frame = 0;
    const remeasure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setGeo(measure(el)));
    };
    remeasure();
    // opening a lesson, a font arriving or a narrower window all move the sections
    const ro = new ResizeObserver(remeasure);
    ro.observe(el);
    const stop = trackProgress(
      el,
      [...el.querySelectorAll<HTMLElement>(SECTION)],
      window,
      ANCHOR,
      (p) => {
        progress.current = p;
        draw.current();
      },
    );
    return () => {
      stop();
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [host]);

  useEffect(() => draw.current(), [geo]);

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
      <path className="kurs-thread-track" d={geo.d} />
      <path className="kurs-thread-fill" d={geo.d} ref={fill} />
      <g ref={knotsRef}>
        {geo.knots.map((k) => (
          <circle key={`${k.x}-${k.y}`} className="kurs-thread-knot" cx={k.x} cy={k.y} r={6} />
        ))}
      </g>
      <circle className="kurs-thread-tip" ref={tip} r={7} cx={geo.knots[0]?.x ?? 0} cy={0} />
    </svg>
  );
}
