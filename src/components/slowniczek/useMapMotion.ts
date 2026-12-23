import { useEffect, useRef, useState, type RefObject } from "react";
import {
  createMotion,
  hold,
  linesPath,
  nearestIndex,
  release,
  settle,
  tenth,
  wake,
  xOf,
  yOf,
  type Motion,
} from "../../lib/slowniczek/motion";
import { createLoop, type Loop } from "../../lib/slowniczek/motionLoop";

/** Speed of the first breath of the map and of the pull of a picked entry, map units per second. */
const WAKE_SPEED = 70;
const PULL_SPEED = 110;
/** The pointer has to travel this far with the button down before a press becomes a drag. */
const DRAG_START_PX = 4;

type Options = {
  points: readonly { x: number; y: number }[];
  links: readonly (readonly number[])[];
  edges: readonly (readonly [number, number])[];
  /** side of the drawing in map units */
  size: number;
  /** index of the picked point, or -1 */
  picked: number;
  allowed: (i: number) => boolean;
  /** how near (screen pixels) the pointer has to be to a point to mean it */
  reachPx: number;
};
type Graph = Pick<Options, "links" | "edges">;
/** The index of the point meant by a place on the screen, as the points are drawn now; -1 = none. */
type PointAt = (clientX: number, clientY: number) => number;

/**
 * Writes the places of the motion into the SVG, outside React: 666 points at 60 frames a second
 * are too many renders. A frame writes only the points that moved since the last one. At rest the
 * picture is again exactly what React rendered. Returns `null` when the picture does not have one
 * point per entry (then nothing may be moved).
 */
function createPainter(el: SVGSVGElement, motion: Motion, graph: Graph) {
  const dots = [...el.querySelectorAll<SVGCircleElement>("circle[data-i]")];
  if (dots.length !== motion.n) return null;
  const allLines = el.querySelector(".slw-map-lines");
  const restLines = allLines?.getAttribute("d") ?? "";
  const shown = Float64Array.from(motion.rest);
  let linesAtRest = true;

  const drawDots = () => {
    for (let i = 0; i < motion.n; i++) {
      const x = tenth(xOf(motion, i));
      const y = tenth(yOf(motion, i));
      if (x !== shown[i * 2]) {
        dots[i].setAttribute("cx", String(x));
        shown[i * 2] = x;
      }
      if (y !== shown[i * 2 + 1]) {
        dots[i].setAttribute("cy", String(y));
        shown[i * 2 + 1] = y;
      }
    }
  };
  /** The names and the links of the point in focus: React may have just added them, so they are looked up. */
  const drawFocus = () => {
    for (const name of el.querySelectorAll<SVGTextElement>("text[data-i]")) {
      const i = Number(name.dataset.i);
      name.setAttribute("x", String(tenth(xOf(motion, i))));
      name.setAttribute("y", String(tenth(yOf(motion, i) - Number(name.dataset.lift))));
    }
    const on = el.querySelector<SVGPathElement>(".slw-map-lines-on");
    if (!on) return;
    const i = Number(on.dataset.i);
    const own = graph.links[i].map((j) => [i, j] as const);
    on.setAttribute("d", linesPath(motion, own));
  };
  return (resting: boolean, light: boolean) => {
    drawDots();
    drawFocus();
    if (resting) {
      if (!linesAtRest) allLines?.setAttribute("d", restLines);
      linesAtRest = true;
    } else if (!light) {
      allLines?.setAttribute("d", linesPath(motion, graph.edges));
      linesAtRest = false;
    }
  };
}

/**
 * The mouse on the map: which point it rests on, and dragging a point. A finger scrolls and taps,
 * so touch is left alone; a pen hovers but does not drag (not tried on a device). Returns the
 * function that removes the listeners.
 */
function attachMouse(o: {
  el: SVGSVGElement;
  motion: Motion;
  loop: Loop;
  pointAt: PointAt;
  toMap: (clientX: number, clientY: number) => { x: number; y: number };
  mayDrag: boolean;
  setHovered: (i: number) => void;
  onDragEnd: () => void;
}) {
  const { el, motion } = o;
  let press: { i: number; x: number; y: number; dragging: boolean } | null = null;
  const noSelect = (ev: Event) => ev.preventDefault();

  const onMove = (ev: PointerEvent) => {
    if (ev.pointerType !== "touch" && press === null)
      o.setHovered(o.pointAt(ev.clientX, ev.clientY));
  };
  const onLeave = () => {
    if (press === null) o.setHovered(-1);
  };
  const onDrag = (ev: PointerEvent) => {
    if (!press) return;
    // the button is no longer down but no pointerup came (a context menu, another window): let go
    if ((ev.buttons & 1) === 0) {
      onUp(ev);
      return;
    }
    if (!press.dragging) {
      if (Math.hypot(ev.clientX - press.x, ev.clientY - press.y) < DRAG_START_PX) return;
      press.dragging = true;
      el.classList.add("is-dragging");
    }
    const at = o.toMap(ev.clientX, ev.clientY);
    hold(motion, press.i, at.x, at.y);
    o.loop.run();
  };
  const onUp = (ev?: PointerEvent) => {
    window.removeEventListener("pointermove", onDrag);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    document.removeEventListener("selectstart", noSelect);
    if (press?.dragging) {
      release(motion);
      el.classList.remove("is-dragging");
      o.onDragEnd();
    }
    const wasPressed = press !== null;
    press = null;
    // let go outside the map: no pointerleave will come any more, so the hover ends here
    if (wasPressed && ev && !el.contains(ev.target as Node)) o.setHovered(-1);
  };
  const onDown = (ev: PointerEvent) => {
    if (!o.mayDrag || ev.pointerType !== "mouse" || ev.button !== 0) return;
    const i = o.pointAt(ev.clientX, ev.clientY);
    if (i < 0) return;
    press = { i, x: ev.clientX, y: ev.clientY, dragging: false };
    window.addEventListener("pointermove", onDrag);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    // a drag that leaves the map must not select the text of the page on its way
    document.addEventListener("selectstart", noSelect);
  };

  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("pointerdown", onDown);
  return () => {
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerleave", onLeave);
    el.removeEventListener("pointerdown", onDown);
    onUp();
  };
}

/**
 * Wires the motion of the word map (`lib/slowniczek/motion`, `motionLoop`) to the drawing: the
 * first breath when the page takes over, the pull of a picked entry, dragging a point with the
 * mouse, and which point the mouse rests on. With "reduce motion" switched on nothing moves. On a
 * device that does not keep up the map stops moving by itself and a dragged point moves without
 * the web of all links being redrawn (`createLoop`). The point under the mouse is reported either
 * way. See ADR 0015.
 */
export function useMapMotion(svg: RefObject<SVGSVGElement | null>, options: Options) {
  const [hovered, setHovered] = useState(-1);
  const latest = useRef(options);
  const live = useRef<{ loop: Loop; pointAt: PointAt } | null>(null);
  const dragged = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const { points, links, edges, size } = latest.current;
    const motion = createMotion(points, links);
    const draw = createPainter(el, motion, { links, edges });
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = createLoop({
      motion,
      draw: draw ?? (() => undefined),
      still: calm || draw === null,
      // visible in the page for support and for the browser tests: this device gets the light motion
      onWeak: () => {
        el.dataset.motion = "light";
      },
      now: () => performance.now(),
      requestFrame: (frame) => requestAnimationFrame(frame),
      cancelFrame: (id) => cancelAnimationFrame(id),
    });
    const toMap = (clientX: number, clientY: number) => {
      const box = el.getBoundingClientRect();
      const scale = box.width ? size / box.width : 0;
      return { x: (clientX - box.left) * scale, y: (clientY - box.top) * scale, scale };
    };
    const pointAt: PointAt = (clientX, clientY) => {
      const at = toMap(clientX, clientY);
      const { allowed, reachPx } = latest.current;
      return nearestIndex(motion, at.x, at.y, reachPx * at.scale, allowed);
    };
    live.current = { loop, pointAt };
    const detach = attachMouse({
      el,
      motion,
      loop,
      pointAt,
      toMap,
      mayDrag: !calm && draw !== null,
      setHovered,
      onDragEnd: () => {
        // the click that ends a drag must not pick the point; the flag outlives that click only
        dragged.current = true;
        setTimeout(() => {
          dragged.current = false;
        }, 0);
      },
    });
    wake(motion, WAKE_SPEED, size / 2, size / 2);
    loop.run();

    return () => {
      detach();
      loop.stop();
      live.current = null;
      settle(motion);
      draw?.(true, true);
    };
  }, [svg]);

  const { picked } = options;
  useEffect(() => {
    // not for the entry the page opened with: the first breath is its greeting
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (picked < 0) return;
    // a pick made without the mouse (the search field, a neighbour in the card) must show its own
    // links even while the mouse still rests on another point; the next mouse move hovers again
    setHovered(-1);
    live.current?.loop.pullTowards(picked, PULL_SPEED);
  }, [picked]);

  return {
    hovered,
    wasDrag: () => dragged.current,
    /** The point a click at this place means, as drawn now; `null` before the page has taken over. */
    pointAt: (clientX: number, clientY: number) => live.current?.pointAt(clientX, clientY) ?? null,
  };
}
