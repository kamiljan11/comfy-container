import { useEffect, useRef, useState } from "react";
import { RobotFigure } from "./RobotFigure";
import { pageOffset } from "../../lib/pageOffset";
import {
  BOT_MS_PER_CHAR as MS_PER_CHAR,
  botOut,
  bubbleOnLeft,
  followStep,
  typedLength,
} from "../../lib/threadBot";
import { PHONE_MAX_WIDTH } from "../../lib/kursIntro";
import { frames, isTouchScreen, TOUCH_FRAME_MS, whileSeen } from "../../lib/atRest";

/** So many frames with nothing to follow, and the robot stops asking for more. */
const IDLE_FRAMES = 20;

/**
 * Calls `look` when the page's thread turns, and each time the tip of the line moves while it runs back up: after a
 * scroll it still moves for a while by itself. PageThread writes the tip on the robot (--tip-x/-y), so a line that
 * stands still asks for nothing.
 */
function whileRewinding(look: () => void): () => void {
  const thread = document.querySelector(".kurs-thread");
  const tips = new MutationObserver(look);
  const turn = () => {
    tips.disconnect();
    const robot = document.querySelector(".kurs-bot");
    if (robot && thread?.hasAttribute("data-rewind"))
      tips.observe(robot, { attributes: true, attributeFilter: ["style"] });
    look();
  };
  const turns = new MutationObserver(turn);
  if (thread) turns.observe(thread, { attributes: true, attributeFilter: ["data-rewind"] });
  turn();
  return () => {
    turns.disconnect();
    tips.disconnect();
  };
}

/** Writes a CSS variable only when it changes: each write works out the style of the robot anew. */
function setVar(el: HTMLElement, name: string, value: string) {
  if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value);
}

/** An element's box on the page from layout (pageOffset), so a CSS transform on it does not count. */
const pageBox = (el: HTMLElement) => ({
  ...pageOffset(el),
  width: el.offsetWidth,
  height: el.offsetHeight,
});

/**
 * How long a typed line stays up before the bubble folds away (the robot stays). On a phone the bubble
 * lies across the text being read, so it goes sooner: a line has at most ten words.
 */
const LINGER_MS = 3200;
const LINGER_PHONE_MS = 1600;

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
  /** 0, 1, 0, … a new line: its caret blinks anew (kurs.css) */
  const [beat, setBeat] = useState(0);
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
    // measured when something grows, not at every step of a scroll
    let box = pageBox(term);
    const phone = window.matchMedia(`(max-width: ${PHONE_MAX_WIDTH}px)`);
    const check = () => {
      frame = 0;
      // the terminal's layout box, not getBoundingClientRect: folding away moves and shrinks it with
      // a transform, and measuring that made it unfold again at the edge, in a loop
      const { left, width, height } = box;
      const top = box.top - window.scrollY;
      const thread = document.querySelector<HTMLElement>(".kurs-thread");
      // PageThread sets the line's tip on this robot (it rides it running back up)
      const tip = parseFloat(bot.current?.style.getPropertyValue("--tip-y") ?? "");
      out = botOut({
        termBottom: top + height,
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
        const cx = left + width / 2;
        const cy = Math.min(Math.max(top + height / 2, -40), window.innerHeight);
        setVar(el, "--jump-x", `${Math.round(cx - (window.innerWidth - 52))}px`);
        setVar(el, "--jump-y", `${Math.round(cy - (window.innerHeight - 52))}px`);
      }
    };
    const soon = () => {
      if (document.hidden) return;
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    const forget = whileRewinding(soon);
    // the terminal grows line by line, and what stands above it grows too
    const measure = () => {
      box = pageBox(term);
      soon();
    };
    const grown = new ResizeObserver(measure);
    for (const part of [term, term.closest("section")]) if (part) grown.observe(part);
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      forget();
      grown.disconnect();
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(frame);
    };
  }, [terminalId]);

  // Off its corner and back, the robot moves (translate) eased and never faster than a top speed
  // (lib/threadBot followStep): running back up it rides the line's tip near the screen's bottom
  // (--tip-x/-y, set by PageThread), wherever the line turns. It used to be placed there by CSS and
  // jumped across the screen in one frame (Kamil 2026-12-20). Reduced motion: it stays in its corner.
  useEffect(() => {
    const el = bot.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let cur = { x: 0, y: 0 };
    let sayLeft = false;
    let idle = 0;
    const step = (now: number) => {
      frame = 0;
      const dt = last ? now - last : 16;
      last = now;
      const thread = document.querySelector(".kurs-thread");
      const eating =
        !still.matches &&
        el.hasAttribute("data-shown") &&
        thread?.hasAttribute("data-rewind") === true;
      // its corner: layout (offsetLeft/Top of a fixed box), so the translate and jumps do not count
      const half = el.offsetWidth / 2;
      const cx = el.offsetLeft + half;
      const cy = el.offsetTop + el.offsetHeight / 2;
      const viewW = document.documentElement.clientWidth;
      let target = { x: 0, y: 0 };
      if (eating) {
        const tx = parseFloat(el.style.getPropertyValue("--tip-x"));
        const ty = parseFloat(el.style.getPropertyValue("--tip-y"));
        if (Number.isFinite(tx) && Number.isFinite(ty)) {
          // whole on screen; it eats near the screen's bottom (lib/threadEat EAT_ABOVE_BOTTOM_PX)
          const x = Math.min(Math.max(tx, 8 + half), viewW - 8 - half);
          const y = Math.min(Math.max(ty, 46), window.innerHeight - 46);
          target = { x: x - cx, y: y - cy };
        }
      }
      const was = cur;
      cur = followStep(cur, target, dt);
      const translate = `${cur.x.toFixed(1)}px ${cur.y.toFixed(1)}px`;
      if (el.style.translate !== translate) el.style.translate = translate;
      const at = cx + cur.x;
      sayLeft = eating && bubbleOnLeft(sayLeft, at, viewW);
      if (el.hasAttribute("data-say-left") !== sayLeft)
        el.toggleAttribute("data-say-left", sayLeft);
      // the room for its bubble on that side: 12 px from the screen's edge
      const room = sayLeft ? at - half - 22 : viewW - at - half - 22;
      setVar(el, "--say-room", `${Math.max(Math.round(room), 120)}px`);
      const settled = Math.hypot(target.x - cur.x, target.y - cur.y) < 0.5;
      idle = settled && Math.hypot(cur.x - was.x, cur.y - was.y) < 0.5 ? idle + 1 : 0;
      if (!settled || (eating && idle < IDLE_FRAMES)) frame = requestAnimationFrame(step);
      else last = 0;
    };
    const kick = () => {
      // in its corner and nothing to follow
      if (cur.x === 0 && cur.y === 0 && !el.hasAttribute("data-riding")) return;
      idle = 0;
      if (!frame) frame = requestAnimationFrame(step);
    };
    // a robot that has settled asks for no frames of its own until the line moves again
    const forget = whileRewinding(() => {
      if (!frame) frame = requestAnimationFrame(step);
    });
    window.addEventListener("scroll", kick, { passive: true });
    return () => {
      forget();
      window.removeEventListener("scroll", kick);
      cancelAnimationFrame(frame);
    };
  }, []);

  // type each new line from its start
  useEffect(() => {
    const el = bot.current;
    if (!line || !el) return;
    const step = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : MS_PER_CHAR;
    let n = 0;
    let linger = 0;
    const stay = window.matchMedia(`(max-width: ${PHONE_MAX_WIDTH}px)`).matches
      ? LINGER_PHONE_MS
      : LINGER_MS;
    setQuiet(false);
    setTyped(0);
    setBeat((b) => 1 - b);
    // under a finger that moves the page it stops in the middle of the line and goes on after
    const end = whileSeen(el, () => {
      el.removeAttribute("data-hush");
      const start = performance.now() - n * step;
      const draw = () => {
        n = typedLength(line, performance.now() - start, step);
        setTyped(n);
        // the bubble folds away a while after the line is typed: it should not sit over the page
        if (n >= line.length) linger ||= window.setTimeout(() => setQuiet(true), stay);
        return n < line.length;
      };
      const stop = n < line.length ? frames(draw, isTouchScreen() ? TOUCH_FRAME_MS : 0) : undefined;
      return () => {
        stop?.();
        // its face stands still as well (kurs.css)
        el.setAttribute("data-hush", "");
      };
    });
    return () => {
      end();
      window.clearTimeout(linger);
    };
  }, [line]);

  const shown = terminalGone && line !== null;
  const text = line ?? "";
  // one robot: while this one is out and eats, the one that dances at the button is gone (kurs.css)
  const eats = shown && mood === "eater";
  useEffect(() => {
    bot.current?.closest(".kurs-page")?.toggleAttribute("data-eater", eats);
  }, [eats]);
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
      {/* a bubble is as wide as its line from the first letter (data-rest holds the place of what is not typed yet),
          so nothing on the screen shifts while it types */}
      <p className="kurs-bot-say" data-beat={beat}>
        <span className="kurs-intro-gt">&gt;</span> {text.slice(0, typed)}
        <span className="kurs-intro-caret" />
        <span className="kurs-bot-rest" data-rest={text.slice(typed)} />
      </p>
      <RobotFigure className="kurs-bot-body" />
    </div>
  );
}
