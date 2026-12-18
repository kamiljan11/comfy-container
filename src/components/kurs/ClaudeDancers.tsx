import { useEffect, useRef, useState } from "react";
import { dancerMode, type DancerMode } from "../../lib/dancerTrip";
import { crabEyes, crabPixels } from "../../lib/pixelCrab";

/** A terminal cell is about twice as tall as wide, so is each quadrant of a block character. */
const CELL_H = 2;

/** The crab, split once: claws (the outer columns), legs (the bottom rows), the body in between. */
const CRAB = crabPixels();
const CRAB_EYES = crabEyes();
const CRAB_PARTS = {
  claws: CRAB.pixels.filter((p) => p.y < 4 && (p.x <= 1 || p.x >= CRAB.width - 2)),
  legs: CRAB.pixels.filter((p) => p.y >= 4),
  body: CRAB.pixels.filter((p) => p.y < 4 && p.x > 1 && p.x < CRAB.width - 2),
};

/**
 * The prize for catching every bug under the lens: four small pixel crabs (Claude Code's Clawd,
 * Anthropic's mascot, shown as a nod to the tool; the owner accepted that), each dancing its own style
 * (flamenco, hip-hop, disco, ballet; `styles` from content/kurs/pl.ts, kept as data-style, no
 * captions). They jump out of the lens like
 * out of a portal (`origin`: where the last bug was caught), then go along with the reader
 * (lib/dancerTrip): down the page at the bottom of the screen, a party with the robot at the signup
 * button, running back up ahead of the eating robot, home in the top of the page. Decorative: hidden
 * from screen readers. Reduced motion: they stand in their poses and move without the walk.
 */
export function ClaudeDancers({
  origin,
  styles,
}: {
  origin: { x: number; y: number } | null;
  styles: readonly string[];
}) {
  const wonAt = useRef(0);
  const [mode, setMode] = useState<DancerMode>("portal");
  const [at, setSpot] = useState<{ x: number; y: number } | null>(null);
  // re-render only when they move (it is checked often)
  const setAt = (next: { x: number; y: number }) =>
    setSpot((prev) =>
      prev && Math.round(prev.x) === Math.round(next.x) && Math.round(prev.y) === Math.round(next.y)
        ? prev
        : next,
    );

  useEffect(() => {
    if (!origin) return;
    wonAt.current = performance.now();
    setAt(origin);
    let frame = 0;
    const place = () => {
      frame = 0;
      const hero = document.querySelector(".kurs-hero")?.getBoundingClientRect();
      const end = document.querySelector('[data-thread="end"]');
      const next = dancerMode({
        sinceWin: performance.now() - wonAt.current,
        rewinding: document.querySelector(".kurs-thread[data-rewind]") !== null,
        endLit: end?.hasAttribute("data-lit") ?? false,
        heroInView: hero ? hero.bottom > window.innerHeight * 0.55 : false,
      });
      setMode(next);
      const w = window.innerWidth;
      const h = window.innerHeight;
      const phone = w <= 640;
      // where the group stands: (x, y) = its bottom centre on screen
      if (next === "portal") setAt(origin);
      else if (next === "party" && end) {
        const r = end.getBoundingClientRect();
        setAt({ x: r.left + r.width / 2, y: r.top - 12 });
      } else if (next === "flee") setAt({ x: w / 2, y: phone ? 190 : 230 });
      else if (next === "home" && hero) {
        setAt({
          x: hero.left + hero.width * (phone ? 0.5 : 0.62),
          y: Math.min(hero.bottom, h) - 24,
        });
      } else setAt({ x: w / 2, y: h - (phone ? 84 : 16) });
    };
    const soon = () => {
      if (document.hidden) return;
      if (!frame) frame = requestAnimationFrame(place);
    };
    // after the portal, and now and then (the thread and the robot change without a scroll)
    const tick = window.setInterval(soon, 400);
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
      cancelAnimationFrame(frame);
    };
  }, [origin]);

  if (!origin || !at) return null;
  return (
    <div
      className="kurs-dancers"
      aria-hidden="true"
      data-mode={mode}
      style={{ left: `${Math.round(at.x)}px`, top: `${Math.round(at.y)}px` }}
    >
      {styles.map((style, i) => (
        // scattered, not in a row: each crab has its own spot around the group's point (kurs.css)
        <span key={style} className={`kurs-claude is-${i}`} data-style={style}>
          <svg
            viewBox={`0 0 ${CRAB.width} ${CRAB.height * CELL_H}`}
            className="kurs-claude-body"
            shapeRendering="crispEdges"
          >
            {/* Claude Code's pixel crab, from its start-up art (lib/pixelCrab): claws, body, legs */}
            <g className="kurs-crab-claws">
              {CRAB_PARTS.claws.map((p) => (
                <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y * CELL_H} width="1" height={CELL_H} />
              ))}
            </g>
            <g className="kurs-crab-shell">
              {CRAB_PARTS.body.map((p) => (
                <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y * CELL_H} width="1" height={CELL_H} />
              ))}
              {CRAB_EYES.map((p) => (
                <rect
                  key={`e${p.x}-${p.y}`}
                  className="kurs-crab-eye"
                  x={p.x}
                  y={p.y * CELL_H}
                  width="1"
                  height={CELL_H}
                />
              ))}
            </g>
            <g className="kurs-claude-leg">
              {CRAB_PARTS.legs.map((p) => (
                <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y * CELL_H} width="1" height={CELL_H} />
              ))}
            </g>
          </svg>
        </span>
      ))}
    </div>
  );
}
