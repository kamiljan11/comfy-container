import { useEffect, useRef, useState, type RefObject } from "react";
import {
  createMotion,
  hold,
  nearestIndex,
  release,
  settle,
  wake,
  type Motion,
} from "../../lib/slowniczek/motion";
import { createLoop, type Loop } from "../../lib/slowniczek/motionLoop";
import { paintMap, type Scene } from "../../lib/slowniczek/mapPaint";
import { isTouchScreen } from "../../lib/atRest";

/** Speed of the first breath of the map and of the pull of a picked entry, map units per second. */
const WAKE_SPEED = 70;
const PULL_SPEED = 110;
/** The pointer has to travel this far with the button down before a press becomes a drag. */
const DRAG_START_PX = 4;

type Refs = {
  /** the part of the page that holds both drawings; gets `is-moving` while the canvas shows */
  stage: RefObject<HTMLDivElement | null>;
  svg: RefObject<SVGSVGElement | null>;
  /** the scrolled frame around the stage, and the canvas laid over it */
  scroll: RefObject<HTMLDivElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
};
type Options = {
  points: readonly { x: number; y: number }[];
  links: readonly (readonly number[])[];
  /** side of the drawing in map units */
  size: number;
  /** index of the picked point, or -1 */
  picked: number;
  allowed: (i: number) => boolean;
  /** how near (screen pixels) the pointer has to be to a point to mean it */
  reachPx: number;
  /** what the map shows, for the point under the mouse (-1 = none): the canvas draws the same */
  scene: (hovered: number) => Scene;
};
/** The index of the point meant by a place on the screen, as the points are drawn now; -1 = none. */
type PointAt = (clientX: number, clientY: number) => number;

/** More pixels than this per CSS pixel are not worth their cost while the map moves. */
const MAX_DENSITY = 2;

/**
 * Shows the motion on a canvas laid over the visible part of the map. The SVG under it turns
 * invisible (it still gets the mouse) and comes back, untouched, when everything is at rest.
 */
function createPainter(
  parts: { stage: HTMLElement; scroll: HTMLElement; canvas: HTMLCanvasElement; size: number },
  motion: Motion,
  scene: () => Scene,
) {
  const { stage, scroll, canvas } = parts;
  const pen = canvas.getContext("2d");
  if (!pen) {
    console.warn("[slowniczek] no 2D canvas: the word map stays still");
    return null;
  }
  const css = getComputedStyle(stage);
  const ink = {
    ink: css.getPropertyValue("--s-ink").trim(),
    red: css.getPropertyValue("--s-red").trim(),
    panel: css.getPropertyValue("--s-panel").trim(),
    font: css.getPropertyValue("--font-body").trim() || "sans-serif",
  };
  return (resting: boolean, withWeb: boolean) => {
    for (const el of [stage, canvas]) el.classList.toggle("is-moving", !resting);
    if (resting) return;
    const width = scroll.clientWidth;
    const height = scroll.clientHeight;
    const density = Math.min(window.devicePixelRatio || 1, MAX_DENSITY);
    const w = Math.round(width * density);
    const h = Math.round(height * density);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }
    pen.setTransform(density, 0, 0, density, 0, 0);
    const view = {
      width,
      height,
      scale: stage.offsetWidth / parts.size,
      left: scroll.scrollLeft - stage.offsetLeft,
      top: scroll.scrollTop - stage.offsetTop,
    };
    paintMap(pen, motion, scene(), view, ink, withWeb);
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
  mayDrag: () => boolean;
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
    if (!o.mayDrag() || ev.pointerType !== "mouse" || ev.button !== 0) return;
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

/** Calls `start` once, when the element first reaches the middle half of the window. */
function whenInView(el: Element, start: () => void): () => void {
  const seen = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      start();
    },
    { rootMargin: "-25% 0px -25% 0px" },
  );
  seen.observe(el);
  return () => seen.disconnect();
}

/**
 * Wires the motion of the word map (`lib/slowniczek/motion`, `motionLoop`, `mapPaint`) to the page:
 * the first breath when the reader reaches the map, the pull of a picked entry, dragging a point
 * with the mouse, and which point the mouse rests on. With "reduce motion" switched on nothing
 * moves, and nothing on a touch screen: there nobody can take a point by the mouse, and the first breath,
 * hundreds of points and their links drawn anew sixty times a second, came just as the finger scrolled to the map. On a slow device the web of links goes first, then the map's own motion (`createLoop`).
 * The point under the mouse is reported either way. See ADR 0015 and 0017.
 */
export function useMapMotion({ stage, svg, scroll, canvas }: Refs, options: Options) {
  const [hovered, setHovered] = useState(-1);
  const latest = useRef({ options, hovered });
  const live = useRef<{ loop: Loop; pointAt: PointAt } | null>(null);
  const dragged = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    latest.current = { options, hovered };
  });

  useEffect(() => {
    const el = svg.current;
    if (!el || !stage.current || !scroll.current || !canvas.current) return;
    const { points, links, size } = latest.current.options;
    const motion = createMotion(points, links);
    const calm = isTouchScreen() || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paint = calm
      ? null
      : createPainter(
          { stage: stage.current, scroll: scroll.current, canvas: canvas.current, size },
          motion,
          () => latest.current.options.scene(latest.current.hovered),
        );
    let broken = false;
    const loop = createLoop({
      motion,
      draw: (resting, pace) => {
        if (!paint) return;
        // nothing shows the motion any more, so the points stay where the reader sees them
        if (broken) return settle(motion);
        try {
          paint(resting, pace === "full");
        } catch (err) {
          // never an empty map: the drawing under the canvas comes back and stays
          broken = true;
          settle(motion);
          paint(true, false);
          console.warn("[slowniczek] the word map could not be drawn in motion", err);
        }
      },
      still: paint === null,
      // visible in the page for support and for the browser tests: what this device was given
      onSlower: (pace) => {
        el.dataset.motion = pace;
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
      const { allowed, reachPx } = latest.current.options;
      return nearestIndex(motion, at.x, at.y, reachPx * at.scale, allowed);
    };
    live.current = { loop, pointAt };
    const detach = attachMouse({
      el,
      motion,
      loop,
      pointAt,
      toMap,
      mayDrag: () => paint !== null && !broken,
      setHovered,
      onDragEnd: () => {
        // the click that ends a drag must not pick the point; the flag outlives that click only
        dragged.current = true;
        setTimeout(() => {
          dragged.current = false;
        }, 0);
      },
    });
    const forget = whenInView(el, () => {
      wake(motion, WAKE_SPEED, size / 2, size / 2);
      loop.run();
    });

    return () => {
      forget();
      detach();
      loop.stop();
      live.current = null;
      settle(motion);
      paint?.(true, false);
    };
  }, [stage, svg, scroll, canvas]);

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
