import { useEffect, useState } from "react";
import { typedLength } from "../../lib/threadBot";

/** Typing speed of the robot, ms per character. */
const MS_PER_CHAR = 32;
/** How long a typed line stays up before the bubble folds away (the robot stays). */
const LINGER_MS = 3200;

/**
 * Once the hero terminal is off screen, it "turns into" a small robot in the bottom-right corner
 * that types what the page thread is drawing (`line`, one per section). Scrolling back to the hero
 * hands over to the terminal again. Decorative and a repeat of the headings: hidden from screen
 * readers. Reduced motion: the line shows whole, no blinking.
 */
export function ThreadBot({ line, terminalId }: { line: string | null; terminalId: string }) {
  const [terminalGone, setTerminalGone] = useState(false);
  const [typed, setTyped] = useState(0);
  const [quiet, setQuiet] = useState(false);

  useEffect(() => {
    const term = document.getElementById(terminalId);
    if (!term || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setTerminalGone(!e.isIntersecting));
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
      aria-hidden="true"
    >
      <p className="kurs-bot-say">
        <span className="kurs-intro-gt">&gt;</span> {text.slice(0, typed)}
        <span className="kurs-intro-caret" />
      </p>
      <svg className="kurs-bot-body" viewBox="0 0 64 64" focusable="false">
        <line className="kurs-bot-antenna" x1="32" y1="4" x2="32" y2="13" />
        <circle className="kurs-bot-light" cx="32" cy="4" r="3.5" />
        <rect className="kurs-bot-head" x="7" y="13" width="50" height="40" rx="9" />
        <circle className="kurs-bot-dot" cx="15" cy="20" r="2" />
        <rect className="kurs-bot-screen" x="13" y="25" width="38" height="22" rx="5" />
        <g className="kurs-bot-eyes">
          <rect x="21" y="29" width="6" height="7" rx="2" />
          <rect x="37" y="29" width="6" height="7" rx="2" />
        </g>
        {/* the mouth: a line at rest, it opens and closes while the robot types */}
        <rect className="kurs-bot-mouth" x="26" y="39.5" width="12" height="3" rx="1.5" />
        <path className="kurs-bot-feet" d="M20 53v6M44 53v6" />
      </svg>
    </div>
  );
}
