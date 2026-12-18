import { useEffect, useState } from "react";
import { heroTerminalEndMs, heroTerminalFrame, type HeroLine } from "../../lib/kursIntro";

/**
 * The terminal the intro docks into. `running`: types its lines from the moment it turns true and
 * calls `onFinished` after the last output (the page then draws the stairs). Not running: every
 * line is already there (server render, reduced motion, skipped intro).
 */
export function HeroTerminal({
  id,
  title,
  lines,
  running,
  onFinished,
}: {
  id: string;
  title: string;
  lines: ReadonlyArray<HeroLine>;
  running: boolean;
  onFinished: () => void;
}) {
  const [t, setT] = useState<number | null>(null);

  useEffect(() => {
    if (!running) return;
    const end = heroTerminalEndMs(lines);
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const elapsed = now - t0;
      setT(elapsed);
      if (elapsed < end) raf = requestAnimationFrame(tick);
      else onFinished();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, lines, onFinished]);

  const frame =
    running && t !== null
      ? heroTerminalFrame(lines, t)
      : running
        ? { lines: [], typing: false }
        : { lines: lines.map((l) => ({ cmd: l.cmd, out: l.out })), typing: false };
  return (
    // decorative: the same facts are in the hero copy, so screen readers skip the typing
    <div className="kurs-term" id={id} aria-hidden="true">
      <div className="kurs-intro-bar">
        <span className="kurs-intro-dot" />
        {title}
      </div>
      <div className="kurs-term-body" aria-live="off">
        {frame.lines.map((l, i) => (
          <div key={lines[i].cmd}>
            <p className="kurs-term-cmd">
              <span className="kurs-intro-gt">&gt;</span> {l.cmd}
              {frame.typing && i === frame.lines.length - 1 && (
                <span className="kurs-intro-caret" />
              )}
            </p>
            {l.out !== null && <p className="kurs-term-out">{l.out}</p>}
          </div>
        ))}
        {!frame.typing && (
          <p className="kurs-term-cmd">
            <span className="kurs-intro-gt">&gt;</span> <span className="kurs-intro-caret" />
          </p>
        )}
      </div>
    </div>
  );
}
