import { useEffect, useState } from "react";
import { RobotFigure } from "./RobotFigure";
import { BOT_MS_PER_CHAR as MS_PER_CHAR, typedLength } from "../../lib/threadBot";

/** How long a typed line stays up before the bubble folds away (the robot stays). */
const LINGER_MS = 3200;

/** eater: red eyes and angry brows while it eats its way up; happy: blue eyes and a smile */
export type BotMood = "eater" | "happy" | null;

/**
 * Once the hero terminal is off screen, it "turns into" a small robot in the bottom-right corner
 * that types what the page thread is drawing (`line`, one per section). Scrolling back to the hero
 * hands over to the terminal again. Decorative and a repeat of the headings: hidden from screen
 * readers. Reduced motion: the line shows whole, no blinking.
 */
export function ThreadBot({
  line,
  terminalId,
  mood = null,
}: {
  line: string | null;
  terminalId: string;
  /** eater: red eyes and angry brows while it eats its way up; happy: blue eyes and a smile */
  mood?: BotMood;
}) {
  const [terminalGone, setTerminalGone] = useState(false);
  const [typed, setTyped] = useState(0);
  const [quiet, setQuiet] = useState(false);

  useEffect(() => {
    const term = document.getElementById(terminalId);
    if (!term || !("IntersectionObserver" in window)) return;
    // gone = scrolled away above the screen; on a phone the terminal sits below the hero copy, and
    // "not on screen yet" must not bring the robot over the top of the page
    const io = new IntersectionObserver(([e]) =>
      setTerminalGone(!e.isIntersecting && e.boundingClientRect.bottom < 0),
    );
    io.observe(term);
    return () => io.disconnect();
  }, [terminalId]);

  // type each new line from its start
  useEffect(() => {
    if (!line) return;
    const step = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : MS_PER_CHAR;
    const start = performance.now();
    let frame = 0;
    let linger = 0;
    setQuiet(false);
    const tick = () => {
      const n = typedLength(line, performance.now() - start, step);
      setTyped(n);
      if (n < line.length) frame = requestAnimationFrame(tick);
      // the bubble folds away a while after the line is typed: it should not sit over the page
      else linger = window.setTimeout(() => setQuiet(true), LINGER_MS);
    };
    tick();
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(linger);
    };
  }, [line]);

  const shown = terminalGone && line !== null;
  const text = line ?? "";
  return (
    <div
      className="kurs-bot"
      data-shown={shown ? "" : undefined}
      data-typing={shown && typed < text.length ? "" : undefined}
      data-quiet={quiet ? "" : undefined}
      data-mood={mood ?? undefined}
      aria-hidden="true"
    >
      <p className="kurs-bot-say">
        <span className="kurs-intro-gt">&gt;</span> {text.slice(0, typed)}
        <span className="kurs-intro-caret" />
      </p>
      <RobotFigure className="kurs-bot-body" />
    </div>
  );
}
