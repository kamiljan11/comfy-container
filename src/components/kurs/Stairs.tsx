import { useEffect, useRef, useState } from "react";
import type { LaterEdition, Level } from "../../content/kurs/pl";
import { activeAt, drawSchedule, progressAt, type DrawKind } from "../../lib/drawSchedule";
import { SketchGroup, type SketchName } from "./Sketches";

/**
 * Hero drawing: the course as hand-drawn stairs on a notebook page (Kamil in the free film:
 * "poziomy to schody"). Edition 1 levels are solid paper blocks with a number, a name and an icon;
 * later editions are dashed ghost steps. A stick figure stands at the foot with a "Ty" note.
 *
 * It is the answer to the hero terminal's last command ("narysuj drogę od zera"): a bar on top says
 * so, and the drawing is drawn live by a pencil, mark by mark, in the order a hand would (ground,
 * figure, "Ty", then each step: outline, tread, icon, badge, name). Marks carry data-draw (stroke,
 * text or reveal) and data-draw-order; lib/drawSchedule times them. `draw`: "hidden" before the
 * terminal gets there, "drawing" from then, "done" when skipped. Without JS or with reduced motion
 * the finished drawing is simply there. All text that matters is repeated in the figcaption.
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

const ICONS: SketchName[] = ["chat", "plug", "robot"];

// Slightly uneven rectangle, so the blocks look drawn by hand rather than by a ruler.
function wobbleRect(x: number, y: number, w: number, h: number, seed: number): string {
  const j = (k: number) => ((seed * 7 + k * 13) % 5) / 2 - 1; // -1..1, deterministic
  return (
    `M${x + j(1)} ${y + j(2)} ` +
    `C${x + w * 0.35} ${y - 1 + j(3)} ${x + w * 0.7} ${y + 1 + j(4)} ${x + w + j(5)} ${y + j(6)} ` +
    `L${x + w + j(7)} ${y + h} ` +
    `L${x + j(8)} ${y + h} Z`
  );
}

/** Splits a step name into at most two short lines so it fits inside a block. */
function twoLines(name: string): [string, string] {
  if (name.length <= 11) return [name, ""];
  const words = name.split(" ");
  return [words[0], words.slice(1).join(" ")];
}

export function Stairs({
  levels,
  later,
  draw = "done",
  bar,
}: {
  levels: Level[];
  later: LaterEdition[];
  draw?: StairsDraw;
  /** the command this drawing answers, and the status while and after it is drawn */
  bar: { cmd: string; drawing: string; done: string };
}) {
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

  const W = 104; // step width
  const H = 64; // step rise
  const x0 = 64; // left edge of the first step
  const g = 392; // ground line
  const steps = [
    ...levels.map((l, i) => ({
      key: `l${l.step}`,
      num: String(l.step),
      label: `Poziom ${l.step}`,
      name: l.name,
      icon: ICONS[i] ?? null,
      later: false,
    })),
    ...later.map((e, i) => ({
      key: `e${i + 2}`,
      num: "",
      label: `Edycja ${i + 2}`,
      name: e.short,
      icon: null,
      later: true,
    })),
  ];
  const solid = levels.length;
  const top = (i: number) => g - (i + 1) * H;

  return (
    <figure
      className="kurs-stairs"
      aria-labelledby="kurs-stairs-cap"
      data-draw-state={finished ? "done" : draw}
    >
      <div className="kurs-stairs-bar" aria-hidden="true">
        <span className="kurs-intro-gt">&gt;</span>
        <span className="kurs-stairs-cmd">{bar.cmd}</span>
        <span className="kurs-stairs-status">{finished ? bar.done : bar.drawing}</span>
      </div>
      <svg viewBox="0 0 612 410" role="presentation" aria-hidden="true" ref={svgRef}>
        {/* notebook margin line */}
        <path className="kurs-stairs-margin" d="M34 10v392" />
        {steps.map((s, i) => {
          const x = x0 + i * W;
          const y = top(i);
          const [l1, l2] = twoLines(s.name);
          const nameY = l2 ? y - 30 : y - 12; // first name line, above the tread
          const tagY = nameY - 30; // badge / edition label above the name
          return (
            <g key={s.key} className={s.later ? "kurs-step is-later" : "kurs-step"}>
              <path
                className="kurs-step-block"
                d={wobbleRect(x, y, W, g - y, i + 1)}
                pathLength={1}
                data-draw={s.later ? "reveal" : "stroke"}
                data-draw-order={10 + i}
              />
              {!s.later && (
                <path
                  className="kurs-step-tread"
                  d={`M${x + 4} ${y + 1}h${W - 8}`}
                  data-draw="stroke"
                  data-draw-order={10 + i}
                />
              )}
              {s.icon && (
                <SketchGroup
                  name={s.icon}
                  x={x + W / 2 - 18}
                  y={y + 14}
                  size={36}
                  drawOrder={10 + i}
                />
              )}
              {s.num ? (
                <g className="kurs-step-badge">
                  <circle
                    cx={x + 14}
                    cy={tagY - 5}
                    r="13"
                    data-draw="stroke"
                    data-draw-order={10 + i}
                  />
                  <text
                    x={x + 14}
                    y={tagY + 1}
                    textAnchor="middle"
                    data-draw="text"
                    data-draw-order={10 + i}
                  >
                    {s.num}
                  </text>
                </g>
              ) : (
                <text
                  x={x + 4}
                  y={tagY}
                  className="kurs-step-label"
                  data-draw="text"
                  data-draw-order={10 + i}
                >
                  {s.label}
                </text>
              )}
              <text
                x={x + 4}
                y={nameY}
                className="kurs-step-name"
                data-draw="text"
                data-draw-order={10 + i}
              >
                {l1}
              </text>
              {l2 && (
                <text
                  x={x + 4}
                  y={nameY + 19}
                  className="kurs-step-name"
                  data-draw="text"
                  data-draw-order={10 + i}
                >
                  {l2}
                </text>
              )}
            </g>
          );
        })}
        {/* ground */}
        <path
          className="kurs-stairs-ground"
          d={`M24 ${g}c140-2 380 2 556-1`}
          pathLength={1}
          data-draw="stroke"
          data-draw-order={0}
        />
        {/* the learner at the foot of the stairs */}
        <g className="kurs-stairs-figure" transform={`translate(${x0 - 48} ${g - 52})`}>
          <circle cx="12" cy="8" r="7" data-draw="stroke" data-draw-order={1} />
          <path
            d="M12 15v20M12 22l-9 7M12 22l11-6M12 35l-7 15M12 35l8 15"
            data-draw="stroke"
            data-draw-order={1}
          />
        </g>
        <g className="kurs-stairs-you">
          <text x={x0 - 58} y={g - 92} data-draw="text" data-draw-order={2}>
            Ty
          </text>
          <path d={`M${x0 - 44} ${g - 86}c-4 8-4 14 0 20`} data-draw="stroke" data-draw-order={2} />
          <path d={`M${x0 - 49} ${g - 71}l5 5 4-6`} data-draw="stroke" data-draw-order={2} />
        </g>
        {/* the pencil that draws it all; shown only while drawing */}
        <g className="kurs-stairs-pencil" ref={pencilRef}>
          <g transform="rotate(-38)">
            <path className="kurs-pencil-body" d="M0 0l5-9h46v18H5z" />
            <path className="kurs-pencil-tip" d="M0 0l5-9v18z" />
            <path className="kurs-pencil-end" d="M44-9h7v18h-7z" />
          </g>
        </g>
      </svg>
      <figcaption id="kurs-stairs-cap" className="sr-only">
        Ścieżka kursu jak schody: {levels.map((l) => `poziom ${l.step} ${l.name}`).join(", ")};
        dalej edycje 2 i 3.
      </figcaption>
    </figure>
  );
}
