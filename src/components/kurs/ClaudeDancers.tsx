import { useEffect, useState } from "react";

/**
 * The prize for catching every bug under the lens: a row of Claudes dancing, each in its own style
 * (flamenco, hip-hop, disco, ballet; `styles` from content/kurs/pl.ts). Shown for a while after the
 * win, then they bow out (kurs.css). Decorative: hidden from screen readers; the score line under
 * the lens says the same in words. Reduced motion: they stand still in their poses.
 */
/** How long they dance before they leave (also with reduced motion, where CSS does not fade them). */
const DANCE_MS = 12_600;

export function ClaudeDancers({ show, styles }: { show: boolean; styles: readonly string[] }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!show) return;
    const t = window.setTimeout(() => setGone(true), DANCE_MS);
    return () => window.clearTimeout(t);
  }, [show]);
  if (!show || gone) return null;
  return (
    <div className="kurs-dancers" aria-hidden="true">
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
