import { useEffect, useState, type Ref } from "react";
import { frames, isTouchScreen, TOUCH_FRAME_MS } from "../../lib/atRest";
import { heroTerminalEndMs, heroTerminalFrame, type HeroLine } from "../../lib/kursIntro";

/**
 * The terminal the intro docks into. `running`: types its lines from the moment it turns true and
 * reports how many have printed their output (`onProgress`), so the page builds each line's part
 * of the hero as it prints. Not running: every line is already there (server render, reduced
 * motion, skipped intro).
 */
export function HeroTerminal({
  id,
  ref,
  title,
  lines,
  running,
  onProgress,
}: {
  id: string;
  /** the page thread comes out of this terminal (PageThread measures it) */
  ref?: Ref<HTMLDivElement>;
  title: string;
  lines: ReadonlyArray<HeroLine>;
  running: boolean;
  onProgress: (finished: number) => void;
}) {
  const [t, setT] = useState<number | null>(null);

  useEffect(() => {
    if (!running) return;
    const end = heroTerminalEndMs(lines);
    const t0 = performance.now();
    const draw = (now: number) => {
      const elapsed = now - t0;
      setT(elapsed);
      return elapsed < end;
    };
    return frames(draw, isTouchScreen() ? TOUCH_FRAME_MS : 0);
  }, [running, lines]);

  const live = running && t !== null ? heroTerminalFrame(lines, t) : null;
  const frame =
    live ??
    (running
      ? { lines: [], typing: false }
      : { lines: lines.map((l) => ({ cmd: l.cmd, out: l.out })), typing: false });
  const finished = live?.finished ?? 0;
  useEffect(() => {
    if (running) onProgress(finished);
  }, [running, finished, onProgress]);
  return (
    // decorative: the same facts are in the hero copy, so screen readers skip the typing
    <div className="kurs-term" id={id} ref={ref} aria-hidden="true">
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
          <p className="kurs-term-cmd" data-thread-out="">
            <span className="kurs-intro-gt">&gt;</span> <span className="kurs-intro-caret" />
          </p>
        )}
      </div>
    </div>
  );
}
