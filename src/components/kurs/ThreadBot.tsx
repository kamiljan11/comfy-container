import { useEffect, useRef, useState } from "react";
import { RobotFigure } from "./RobotFigure";
import { pageOffset } from "../../lib/pageOffset";
import { BOT_MS_PER_CHAR as MS_PER_CHAR, botOut, typedLength } from "../../lib/threadBot";
import { PHONE_MAX_WIDTH } from "../../lib/kursIntro";

/** An element's box on screen from layout (pageOffset), so a CSS transform on it does not count. */
function layoutBox(el: HTMLElement) {
  const { left, top } = pageOffset(el);
  const y = top - window.scrollY;
  return {
    top: y,
    left: left - window.scrollX,
    width: el.offsetWidth,
    height: el.offsetHeight,
    bottom: y + el.offsetHeight,
  };
}

/** How long a typed line stays up before the bubble folds away (the robot stays). */
const LINGER_MS = 3200;

/** eater: red eyes and angry brows while it eats its way up; happy: blue eyes and a smile */
export type BotMood = "eater" | "happy" | null;

/**
 * Once the hero terminal is off screen, it "turns into" a small robot in the bottom-right corner
 * that types what the page thread is drawing (`line`, one per section). On a phone the terminal is
 * below the copy, out of sight, so the robot is out from the first screen and types the commands
 * that build the hero (Kamil 2026-12-19). Scrolling back to the hero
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

  // Out of the terminal and back (lib/threadBot botOut): checked on scroll and now and then (the
  // thread runs back without a scroll). The robot jumps from where the terminal is (--jump-x/-y:
  // the terminal's centre relative to the robot's corner), so the terminal "turns into" it.
  const bot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const term = document.getElementById(terminalId);
    if (!term) return;
    let frame = 0;
    let out = false;
    const phone = window.matchMedia(`(max-width: ${PHONE_MAX_WIDTH}px)`);
    const check = () => {
      frame = 0;
      // the terminal's layout box, not getBoundingClientRect: folding away moves and shrinks it with
      // a transform, and measuring that made it unfold again at the edge, in a loop
      const r = layoutBox(term);
      const thread = document.querySelector<HTMLElement>(".kurs-thread");
      // PageThread sets the tip on the page, which holds both the thread and this robot
      const page = document.querySelector<HTMLElement>(".kurs-page");
      const tip = parseFloat(page?.style.getPropertyValue("--tip-y") ?? "");
      out = botOut({
        termBottom: r.bottom,
        termTop: r.top,
        phone: phone.matches,
        viewHeight: window.innerHeight,
        rewinding: thread?.hasAttribute("data-rewind") ?? false,
        tipY: Number.isFinite(tip) ? tip : null,
        wasOut: out,
      });
      // the terminal folds away as the robot comes out of it (kurs.css), and back
      term.toggleAttribute("data-bot-out", out);
      setTerminalGone(out);
      const el = bot.current;
      if (el) {
        const cx = r.left + r.width / 2;
        const cy = Math.min(Math.max(r.top + r.height / 2, -40), window.innerHeight);
        el.style.setProperty("--jump-x", `${Math.round(cx - (window.innerWidth - 52))}px`);
        el.style.setProperty("--jump-y", `${Math.round(cy - (window.innerHeight - 52))}px`);
      }
    };
    const soon = () => {
      if (document.hidden) return;
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    const tick = window.setInterval(soon, 300);
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
      cancelAnimationFrame(frame);
    };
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
      ref={bot}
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
