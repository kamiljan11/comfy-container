import { useEffect, useMemo, useRef, useState } from "react";
import { intro } from "../../content/kurs/pl";
import { frames, isTouchScreen, TOUCH_FRAME_MS } from "../../lib/atRest";
import { TIMING, introFrame, introPlan } from "../../lib/kursIntro";

/**
 * Full-screen session that "builds" /kurs: the prompt types itself, four agents tick through their
 * work, then the window flies into the hero terminal (`targetId`) and the page is shown. Pure
 * timeline in src/lib/kursIntro.ts; this only renders a frame per animation tick.
 * The skip button ends it (`onSkip`); keys, clicks and scrolling are handled by the page, which
 * also decides whether to mount it at all (reduced motion, a #hash link). Decorative: aria-hidden, the page underneath is
 * the content.
 */
export function KursIntro({
  targetId,
  onDone,
  onSkip,
}: {
  targetId: string;
  onDone: () => void;
  onSkip: () => void;
}) {
  const plan = useMemo(() => introPlan(intro), []);
  const [elapsedMs, setElapsedMs] = useState(0);
  const win = useRef<HTMLDivElement>(null);
  const docked = useRef(false);
  const frame = introFrame(intro, elapsedMs, plan);

  // clock
  useEffect(() => {
    const t0 = performance.now();
    const draw = (now: number) => {
      const elapsed = now - t0;
      setElapsedMs(elapsed);
      return elapsed < plan.endMs;
    };
    return frames(draw, isTouchScreen() ? TOUCH_FRAME_MS : 0);
  }, [plan.endMs]);

  // dock: fly the window onto the hero terminal, then hand over to the page
  useEffect(() => {
    if (frame.phase === "end") {
      onDone();
      return;
    }
    if (frame.phase !== "dock" || docked.current) return;
    docked.current = true;
    const from = win.current?.getBoundingClientRect();
    const to = document.getElementById(targetId)?.getBoundingClientRect();
    if (!win.current || !from || !to || !from.width || !from.height) return;
    // the target below the fold (a phone): fade out in place instead of flying off-screen
    if (to.top >= window.innerHeight || to.bottom <= 0) {
      win.current.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(0.96)" }], {
        duration: TIMING.dockMs,
        easing: "ease-in",
        fill: "forwards",
      });
      return;
    }
    win.current.animate(
      [
        { transform: "none", opacity: 1 },
        {
          transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width}, ${to.height / from.height})`,
          opacity: 0.9,
        },
      ],
      { duration: TIMING.dockMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" },
    );
  }, [frame.phase, onDone, targetId]);

  const busy = frame.phase === "agents";
  const allDone = frame.phase !== "type" && frame.phase !== "agents";
  return (
    <div className={`kurs-intro is-${frame.phase}`}>
      <div className="kurs-intro-stage" aria-hidden="true">
        <div className="kurs-intro-win" ref={win}>
          <div className="kurs-intro-bar">
            <span className="kurs-intro-dot" />
            {intro.bar}
          </div>
          <div className="kurs-intro-body">
            <div className="kurs-intro-welcome">
              <b>✻ {intro.welcome}</b>
              <span>cwd: {intro.cwd}</span>
            </div>
            <p className="kurs-intro-prompt">
              <span className="kurs-intro-gt">&gt;</span> {intro.prompt.slice(0, frame.typed)}
              {frame.phase === "type" && <span className="kurs-intro-caret" />}
            </p>
            {frame.showPlan && (
              <>
                <p className="kurs-intro-line">
                  <span className="kurs-intro-bullet" /> {intro.plan}
                </p>
                <ul className="kurs-intro-agents">
                  {intro.agents.map((a, i) => {
                    const st = frame.agents[i];
                    return (
                      <li key={a.name} className={st.done ? "is-done" : st.started ? "is-run" : ""}>
                        <span className="kurs-intro-tree">
                          {i === intro.agents.length - 1 ? "└─" : "├─"}
                        </span>
                        <b>{a.name}</b>
                        <span className="kurs-intro-note">{a.note}</span>
                        <span className="kurs-intro-count">
                          {st.done
                            ? intro.agentDone
                            : st.started
                              ? `${st.tools} ${intro.toolsUnit}`
                              : intro.agentWaiting}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {busy && (
                  <p className="kurs-intro-status">
                    <span className="kurs-intro-spin">✻</span> {frame.verb}… · {frame.seconds}s · ↓{" "}
                    {frame.tokens.toLocaleString(intro.locale)} {intro.tokensUnit}
                  </p>
                )}
                {frame.phase === "dock" && (
                  <p className="kurs-intro-status">
                    <span className="kurs-intro-spin">✻</span> {intro.docking}
                  </p>
                )}
                {allDone && (
                  <p className="kurs-intro-line is-done">
                    <span className="kurs-intro-bullet" /> {intro.agents.length} {intro.agentsDone}.{" "}
                    {intro.done}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <button type="button" className="kurs-intro-skip" onClick={onSkip}>
        <span className="kurs-intro-skip-star" aria-hidden="true">
          ✻
        </span>{" "}
        <span className="kurs-intro-skip-fine">
          {intro.skip} <kbd>esc</kbd>
        </span>
        <span className="kurs-intro-skip-touch">{intro.skipTouch}</span>
      </button>
    </div>
  );
}
