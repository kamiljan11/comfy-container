import { useEffect, useRef, useState } from "react";
import { activeAt, drawSchedule, progressAt, type DrawKind } from "../../lib/drawSchedule";

/**
 * Draws an SVG live, as a hand would: every element marked data-draw (stroke, text or reveal; order
 * by data-draw-order) is hidden, then revealed in its slot from lib/drawSchedule while a pencil
 * follows the mark in progress. "hidden": nothing yet; "drawing": go; "done" or reduced motion: the
 * whole drawing at once. Returns the refs for the <svg> and the pencil, and whether it is finished.
 */
export type StairsDraw = "hidden" | "drawing" | "done";

interface Mark {
  el: SVGGraphicsElement;
  kind: DrawKind;
  /** stroke: dash length in the element's own units (pathLength when set) */
  dash: number;
}

function hideMark(m: Mark) {
  const st = m.el.style;
  if (m.kind === "stroke") {
    st.strokeDasharray = `${m.dash}`;
    st.strokeDashoffset = `${m.dash}`;
  } else
    st.clipPath = m.kind === "text" ? "inset(-4px 100% -4px -4px)" : "inset(100% -4px -4px -4px)";
  st.opacity = "0";
}

function paintMark(m: Mark, p: number) {
  const st = m.el.style;
  st.opacity = p > 0 ? "1" : "0";
  if (m.kind === "stroke") st.strokeDashoffset = `${m.dash * (1 - p)}`;
  else if (m.kind === "text") st.clipPath = `inset(-4px ${(1 - p) * 100}% -4px -4px)`;
  else st.clipPath = `inset(${(1 - p) * 100}% -4px -4px -4px)`;
}

function clearMark(m: Mark) {
  const st = m.el.style;
  st.strokeDasharray = "";
  st.strokeDashoffset = "";
  st.clipPath = "";
  st.opacity = "";
}

/** Where the pencil is on a mark `p` of the way through it, in the drawing's own coordinates. */
function pencilAt(svg: SVGSVGElement, m: Mark, p: number): DOMPoint | null {
  const toSvg = svg
    .getScreenCTM()
    ?.inverse()
    .multiply(m.el.getScreenCTM() ?? new DOMMatrix());
  if (!toSvg) return null;
  let local: DOMPoint;
  if (m.kind === "stroke" && m.el instanceof SVGGeometryElement) {
    local = m.el.getPointAtLength(m.el.getTotalLength() * p);
  } else {
    const b = m.el.getBBox();
    local =
      m.kind === "text"
        ? new DOMPoint(b.x + b.width * p, b.y + b.height * 0.8)
        : new DOMPoint(b.x + b.width / 2, b.y + b.height * (1 - p));
  }
  return local.matrixTransform(toSvg);
}

// Slightly uneven rectangle, so the blocks look drawn by hand rather than by a ruler.

export function useLiveDrawing(draw: StairsDraw) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pencilRef = useRef<SVGGElement>(null);
  const [finished, setFinished] = useState(draw === "done");

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const marks: Mark[] = [...svg.querySelectorAll<SVGGraphicsElement>("[data-draw]")].map((el) => {
      const kind = (el.dataset.draw ?? "stroke") as DrawKind;
      const own = el.getAttribute("pathLength");
      const dash =
        kind === "stroke" && el instanceof SVGGeometryElement
          ? own
            ? Number(own)
            : el.getTotalLength()
          : 0;
      return { el, kind, dash };
    });
    const pencil = pencilRef.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (draw === "done" || still) {
      marks.forEach(clearMark);
      pencil?.removeAttribute("data-on");
      setFinished(true);
      return;
    }
    marks.forEach(hideMark);
    setFinished(false);
    if (draw === "hidden") return () => marks.forEach(clearMark);

    const { slots, total } = drawSchedule(
      marks.map((m) => ({
        kind: m.kind,
        size:
          m.kind === "stroke" && m.el instanceof SVGGeometryElement
            ? m.el.getTotalLength()
            : (m.el.textContent ?? "").length,
        order: Number(m.el.dataset.drawOrder ?? 0),
      })),
    );
    const start = performance.now();
    let frame = 0;
    const tick = () => {
      const t = performance.now() - start;
      marks.forEach((m, i) => paintMark(m, progressAt(slots[i], t)));
      const i = activeAt(slots, t);
      if (pencil && i >= 0) {
        const at = pencilAt(svg, marks[i], progressAt(slots[i], t));
        if (at)
          pencil.setAttribute("transform", `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`);
      }
      pencil?.toggleAttribute("data-on", t < total);
      if (t < total) frame = requestAnimationFrame(tick);
      else {
        marks.forEach(clearMark);
        setFinished(true);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      marks.forEach(clearMark);
      pencil?.removeAttribute("data-on");
    };
  }, [draw]);
  return { svgRef, pencilRef, finished };
}
