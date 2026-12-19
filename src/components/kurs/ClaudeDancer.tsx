import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import {
  danceSpot,
  dancerMode,
  fanfare,
  FANFARE_FLIGHT_MS,
  PORTAL_MS,
  type DancerMode,
} from "../../lib/dancerTrip";
import { CRAB_OUTFIT, crabEyes, crabPixels, type Pixel } from "../../lib/pixelCrab";

/** A terminal cell is about twice as tall as wide, so is each quadrant of a block character. */
const CELL_H = 2;
/** Rows above the shell: as many as the outfit's highest pixel needs (the hat). */
const HAT_ROWS = -Math.min(0, ...Object.values(CRAB_OUTFIT).flatMap((px) => px.map((p) => p.y)));

const CRAB = crabPixels();
/** The two party poppers it fires as it pops out of the portal (kurs.css .kurs-fanfare). */
const FANFARE = fanfare(24);
const CRAB_EYES = crabEyes();
const CRAB_PARTS = {
  claws: CRAB.pixels.filter((p) => p.y < 4 && (p.x <= 1 || p.x >= CRAB.width - 2)),
  legs: CRAB.pixels.filter((p) => p.y >= 4),
  body: CRAB.pixels.filter((p) => p.y < 4 && p.x > 1 && p.x < CRAB.width - 2),
};

function Pixels({ of, className }: { of: readonly Pixel[]; className?: string }) {
  return (
    <>
      {of.map((p) => (
        <rect
          key={`${className ?? ""}${p.x}-${p.y}`}
          className={className}
          x={p.x}
          y={p.y * CELL_H}
          width="1"
          height={CELL_H}
        />
      ))}
    </>
  );
}

/**
 * The prize for catching every bug under the lens: one pixel crab (Claude Code's Clawd, Anthropic's
 * mascot, shown as a nod to the tool; the owner accepted that) in a top hat, sunglasses and a bow
 * tie, dancing a smooth routine (kurs.css: bounce, side steps, raise the roof, a spin, a slide). It
 * jumps out of the lens like out of a portal (`origin`, on screen) and dances on top of the x-ray
 * badge, the box that set the task (Kamil 2026-12-19: one dancer, in one place, on that box).
 * It lives inside the hero, so the page scrolls it with no script at all. Decorative: hidden from
 * screen readers. As it pops out it fires a party popper from each claw (`fanfare`; Kamil
 * 2026-12-19), over before it reaches its spot. Reduced motion: it stands in its outfit, no confetti.
 */
export function ClaudeDancer({ origin }: { origin: { x: number; y: number } | null }) {
  const [hero, setHero] = useState<HTMLElement | null>(null);
  const [mode, setMode] = useState<DancerMode>("portal");
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!origin) return;
    const el = document.querySelector<HTMLElement>(".kurs-hero");
    if (!el) return;
    setHero(el);
    const box = el.getBoundingClientRect();
    setMode(dancerMode(0));
    setAt({ x: origin.x - box.left, y: origin.y - box.top });
    let settled = false;
    const home = () => {
      // a resize during the portal jump waits for it: the spot is taken only once it has landed
      if (!settled) return;
      const r = el.getBoundingClientRect();
      // the real badge, not its blueprint copy under the lens
      const badge = el.querySelector<HTMLElement>(":scope > .kurs-hero-grid .kurs-xray-hint");
      const b = badge?.getBoundingClientRect();
      const hint = b ? { left: b.left - r.left, top: b.top - r.top, width: b.width } : null;
      setAt(danceSpot({ width: r.width, height: r.height }, window.innerWidth <= 640, hint));
    };
    const settle = window.setTimeout(() => {
      settled = true;
      setMode(dancerMode(PORTAL_MS));
      home();
    }, PORTAL_MS);
    window.addEventListener("resize", home);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("resize", home);
    };
  }, [origin]);

  if (!origin || !hero || !at) return null;
  return createPortal(
    <div
      className="kurs-dancer-crab"
      aria-hidden="true"
      data-mode={mode}
      style={{ transform: `translate(${Math.round(at.x)}px, ${Math.round(at.y)}px)` }}
    >
      {mode === "portal" && (
        <div
          className="kurs-fanfare"
          style={{ "--flight": `${FANFARE_FLIGHT_MS}ms` } as CSSProperties}
        >
          {FANFARE.map((s, i) => (
            <i
              key={i}
              data-tone={s.tone}
              style={
                {
                  "--side": s.side,
                  "--x": `${s.x}px`,
                  "--y": `${s.y}px`,
                  "--turn": `${s.turn}deg`,
                  "--delay": `${s.delay}ms`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
      <div className="kurs-claude">
        <svg
          viewBox={`0 ${-HAT_ROWS * CELL_H} ${CRAB.width} ${(CRAB.height + HAT_ROWS) * CELL_H}`}
          className="kurs-claude-body"
          shapeRendering="crispEdges"
        >
          <g className="kurs-crab-claws">
            <Pixels of={CRAB_PARTS.claws} />
          </g>
          <g className="kurs-crab-shell">
            <Pixels of={CRAB_PARTS.body} />
            <Pixels of={CRAB_EYES} className="kurs-crab-eye" />
            <Pixels of={CRAB_OUTFIT.glasses} className="kurs-crab-glasses" />
            <Pixels of={CRAB_OUTFIT.shine} className="kurs-crab-shine" />
            <Pixels of={CRAB_OUTFIT.tie} className="kurs-crab-tie" />
            <Pixels of={CRAB_OUTFIT.knot} className="kurs-crab-knot" />
            <g className="kurs-crab-hat">
              <Pixels of={CRAB_OUTFIT.hat} />
              <Pixels of={CRAB_OUTFIT.band} className="kurs-crab-band" />
            </g>
          </g>
          <g className="kurs-claude-leg">
            <Pixels of={CRAB_PARTS.legs} />
          </g>
        </svg>
      </div>
    </div>,
    hero,
  );
}
