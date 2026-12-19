import type { LaterEdition, Level } from "../../content/kurs/pl";
import { useLiveDrawing, type StairsDraw } from "./useLiveDrawing";
import { SketchGroup, type SketchName } from "./Sketches";

/**
 * Hero drawing: the course as hand-drawn stairs on a notebook page (Kamil in the free film:
 * "poziomy to schody"). Edition 1 levels are solid paper blocks with a number, a name and an icon;
 * later editions are dashed ghost steps. The learner ("Ty") stands crowned on the last step.
 *
 * It is the answer to the hero terminal's last command ("narysuj drogę od zera"): a bar on top says
 * so, and the drawing is drawn live by a pencil, mark by mark, in the order a hand would (ground,
 * figure, "Ty", then each step: outline, tread, icon, badge, name). Marks carry data-draw (stroke,
 * text or reveal) and data-draw-order; lib/drawSchedule times them. `draw`: "hidden" before the
 * terminal gets there, "drawing" from then, "done" when skipped. Without JS or with reduced motion
 * the finished drawing is simply there. All text that matters is repeated in the figcaption.
 */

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

export type { StairsDraw };

const ICONS: SketchName[] = ["chat", "plug", "robot", "people"];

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
  const { svgRef, pencilRef, finished } = useLiveDrawing(draw);

  const x0 = 64; // left edge of the first step
  const g = 392; // ground line
  const count = levels.length + later.length;
  // the steps share the same width and height whatever their number: 5 steps were 104 x 64
  const W = Math.min(104, Math.floor(520 / count)); // step width
  const H = Math.min(64, Math.floor(320 / count)); // step rise
  const steps = [
    ...levels.map((l, i) => ({
      key: `l${l.step}`,
      num: String(l.step),
      label: `Część ${l.step}`,
      name: l.short,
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
  // the learner ends up on the last step, crowned (Kamil 2026-12-18); that step's labels go inside
  // its block so the figure has room on top
  const king = steps.length - 1;
  const kingX = x0 + king * W + W / 2;
  const kingY = top(king);

  return (
    <figure
      className="kurs-stairs"
      data-thread-through=""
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
          const inside = i === king;
          // first name line above the tread (inside the block for the crowned step)
          const nameY = inside ? y + 52 : l2 ? y - 30 : y - 12;
          const tagY = inside ? y + 28 : nameY - 30; // badge / edition label above the name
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
        {/* the learner, crowned on the last step: drawn last, after the stairs it climbed */}
        <g className="kurs-stairs-figure" transform={`translate(${kingX - 20} ${kingY - 66})`}>
          {/* crown */}
          <path
            className="kurs-stairs-crown"
            d="M11 9l2-8 5 5 2-6 2 6 5-5 2 8z"
            data-draw="stroke"
            data-draw-order={10 + king + 1}
          />
          {/* head with a face */}
          <circle cx="20" cy="16" r="7" data-draw="stroke" data-draw-order={10 + king + 1} />
          <path
            d="M17.5 15h.01M22.5 15h.01M17.5 18.5q2.5 2 5 0"
            data-draw="stroke"
            data-draw-order={10 + king + 1}
          />
          {/* cape, body, arms up in triumph, legs and feet */}
          <path
            className="kurs-stairs-cape"
            d="M15 25q-9 16-6 36h22q3-20-6-36"
            data-draw="stroke"
            data-draw-order={10 + king + 1}
          />
          <path
            d="M20 23v20M20 28l-9-11M20 28l9-11M20 43l-6 21M20 43l6 21M14 64h-4M26 64h4"
            data-draw="stroke"
            data-draw-order={10 + king + 1}
          />
        </g>
        <g className="kurs-stairs-you">
          <text x={kingX - 78} y={kingY - 36} data-draw="text" data-draw-order={10 + king + 2}>
            Ty
          </text>
          <path
            d={`M${kingX - 54} ${kingY - 44}q14-10 26-2`}
            data-draw="stroke"
            data-draw-order={10 + king + 2}
          />
          <path
            d={`M${kingX - 32} ${kingY - 50}l4 8-8 1`}
            data-draw="stroke"
            data-draw-order={10 + king + 2}
          />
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
        Ścieżka kursu jak schody: {levels.map((l) => `część ${l.step} ${l.name}`).join(", ")}; dalej
        edycje 2 i 3.
      </figcaption>
    </figure>
  );
}
