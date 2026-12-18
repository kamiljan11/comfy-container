import type { LaterEdition, Level } from "../../content/kurs/pl";
import { SketchGroup, type SketchName } from "./Sketches";

/**
 * Hero drawing: the course as hand-drawn stairs on a notebook page (Kamil in the free film:
 * "poziomy to schody"). Edition 1 levels are solid paper blocks with a number, a name and an icon;
 * later editions are dashed ghost steps. A stick figure stands at the foot with a "Ty" note. Lines draw once on load in CSS; without JS or with reduced motion the
 * finished drawing is simply there. All text that matters is repeated in the figcaption.
 */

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

export function Stairs({ levels, later }: { levels: Level[]; later: LaterEdition[] }) {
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
    <figure className="kurs-stairs" aria-labelledby="kurs-stairs-cap">
      <svg viewBox="0 0 612 410" role="presentation" aria-hidden="true">
        {/* notebook margin line */}
        <path className="kurs-stairs-margin" d="M34 10v392" />
        {steps.map((s, i) => {
          const x = x0 + i * W;
          const y = top(i);
          const [l1, l2] = twoLines(s.name);
          const nameY = l2 ? y - 30 : y - 12; // first name line, above the tread
          const tagY = nameY - 30; // badge / edition label above the name
          return (
            <g
              key={s.key}
              className={s.later ? "kurs-step is-later" : "kurs-step"}
              style={{ animationDelay: `${0.35 + i * 0.22}s` }}
            >
              <path
                className="kurs-step-block"
                d={wobbleRect(x, y, W, g - y, i + 1)}
                pathLength={1}
              />
              {!s.later && <path className="kurs-step-tread" d={`M${x + 4} ${y + 1}h${W - 8}`} />}
              {s.num ? (
                <g className="kurs-step-badge">
                  <circle cx={x + 14} cy={tagY - 5} r="13" />
                  <text x={x + 14} y={tagY + 1} textAnchor="middle">
                    {s.num}
                  </text>
                </g>
              ) : (
                <text x={x + 4} y={tagY} className="kurs-step-label">
                  {s.label}
                </text>
              )}
              <text x={x + 4} y={nameY} className="kurs-step-name">
                {l1}
              </text>
              {l2 && (
                <text x={x + 4} y={nameY + 19} className="kurs-step-name">
                  {l2}
                </text>
              )}
              {s.icon && <SketchGroup name={s.icon} x={x + W / 2 - 18} y={y + 14} size={36} />}
            </g>
          );
        })}
        {/* ground */}
        <path className="kurs-stairs-ground" d={`M24 ${g}c140-2 380 2 556-1`} pathLength={1} />
        {/* the learner at the foot of the stairs */}
        <g className="kurs-stairs-figure" transform={`translate(${x0 - 48} ${g - 52})`}>
          <circle cx="12" cy="8" r="7" />
          <path d="M12 15v20M12 22l-9 7M12 22l11-6M12 35l-7 15M12 35l8 15" />
        </g>
        <g className="kurs-stairs-you">
          <text x={x0 - 58} y={g - 92}>
            Ty
          </text>
          <path d={`M${x0 - 44} ${g - 86}c-4 8-4 14 0 20`} />
          <path d={`M${x0 - 49} ${g - 71}l5 5 4-6`} />
        </g>
      </svg>
      <figcaption id="kurs-stairs-cap" className="sr-only">
        Ścieżka kursu jak schody: {levels.map((l) => `poziom ${l.step} ${l.name}`).join(", ")};
        dalej edycje 2 i 3.
      </figcaption>
    </figure>
  );
}
