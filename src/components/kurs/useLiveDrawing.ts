import { useEffect, useRef, useState } from "react";
import {
  clearMark,
  hideMark,
  markDash,
  markKind,
  paintMark,
  type MarkLike,
} from "../../lib/drawMarks";
import { activeAt, drawSchedule, progressAt } from "../../lib/drawSchedule";

export type StairsDraw = "hidden" | "drawing" | "done";

interface Mark extends MarkLike {
  el: SVGGraphicsElement;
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

/**
 * Draws an SVG live, as a hand would: every element marked data-draw (stroke, text or reveal; order
 * by data-draw-order) is hidden, then revealed in its slot from lib/drawSchedule while a pencil
 * follows the mark in progress. "hidden": nothing yet; "drawing": go; "done" or reduced motion: the
 * whole drawing at once. Returns the refs for the <svg> and the pencil, and whether it is finished.
 */
export function useLiveDrawing(draw: StairsDraw) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pencilRef = useRef<SVGGElement>(null);
  const [finished, setFinished] = useState(draw === "done");

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const marks: Mark[] = [...svg.querySelectorAll<SVGGraphicsElement>("[data-draw]")].map((el) => {
      const kind = markKind(el.dataset.draw);
      const length =
        kind === "stroke" && el instanceof SVGGeometryElement ? el.getTotalLength() : 0;
      const dash = markDash(kind, el.getAttribute("pathLength"), length);
      return { el, style: el.style, kind, dash };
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
