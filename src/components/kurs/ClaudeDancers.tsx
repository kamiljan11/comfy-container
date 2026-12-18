import { useEffect, useRef, useState } from "react";
import { dancerMode, type DancerMode } from "../../lib/dancerTrip";

/**
 * The prize for catching every bug under the lens: four Claudes, each dancing its own style
 * (flamenco, hip-hop, disco, ballet; `styles` from content/kurs/pl.ts). They jump out of the lens like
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
      } else if (phone) setAt({ x: 96, y: h - 84 });
      else setAt({ x: w / 2, y: h - 16 });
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
      {styles.map((label, i) => (
        <figure key={label} className={`kurs-claude is-${i}`}>
          <svg viewBox="0 0 80 110" className="kurs-claude-body">
            {/* a Claude-like spark with a face, arms and legs to dance with */}
            <g className="kurs-claude-spark">
              {[0, 30, 60, 90, 120, 150].map((a) => (
                <rect
                  key={a}
                  x="36"
                  y="4"
                  width="8"
                  height="60"
                  rx="4"
                  transform={`rotate(${a} 40 34)`}
                />
              ))}
              <circle cx="40" cy="34" r="15" />
              <circle className="kurs-claude-eye" cx="34" cy="31" r="2.5" />
              <circle className="kurs-claude-eye" cx="46" cy="31" r="2.5" />
              <path className="kurs-claude-smile" d="M34 39q6 5 12 0" />
            </g>
            <path className="kurs-claude-arm is-left" d="M27 44 12 30" />
            <path className="kurs-claude-arm is-right" d="M53 44 68 30" />
            <path className="kurs-claude-leg is-left" d="M34 62 28 92" />
            <path className="kurs-claude-leg is-right" d="M46 62 52 92" />
            {/* each style's prop: a rose, a cap, a disco ball, a tutu */}
            {i === 0 && <circle className="kurs-claude-rose" cx="40" cy="44" r="4" />}
            {i === 1 && <path className="kurs-claude-cap" d="M26 22q14-14 28 0h8" />}
            {i === 2 && <circle className="kurs-claude-ball" cx="68" cy="22" r="6" />}
            {i === 3 && <path className="kurs-claude-tutu" d="M24 64q16 8 32 0l4 6q-20 10-40 0z" />}
          </svg>
          <figcaption>{label}</figcaption>
        </figure>
      ))}
    </div>
  );
}
