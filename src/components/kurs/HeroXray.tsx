import { useEffect, useRef, useState, type RefObject } from "react";
import { lensRadius, xrLabel, xxd } from "../../lib/heroXray";
import { PORTAL_MS } from "../../lib/dancerTrip";
import { BUGS, bugAt, catchBug, liveSpots } from "../../lib/lensGame";

/** What a reader clicks: the lens never covers these, and a click on one is never a catch. */
const CONTROLS = "a, button, input, label, summary, select, textarea";

/**
 * On a touch screen with the x-ray on, a finger held still this long (ms) takes the lens: it then
 * follows the finger and the page does not scroll (Kamil 2026-12-19: a tap alone was not intuitive).
 * Moving more than HOLD_SLOP_PX before that is a scroll, as usual.
 */
const HOLD_MS = 250;
const HOLD_SLOP_PX = 10;

/** Five kinds of bug, so the hunt is not five copies of one. */
const BUG_LOOKS = ["ladybug", "beetle", "ant", "spider", "caterpillar"] as const;
type BugLook = (typeof BUG_LOOKS)[number];

/** The drawing of one kind of bug (24 x 24). */
function BugShape({ look }: { look: BugLook }) {
  switch (look) {
    case "ladybug":
      return (
        <g className="kurs-bug-shape">
          <circle cx="12" cy="14" r="7" className="is-shell" />
          <path d="M12 7v14M9 11h.01M15 11h.01M8.5 16h.01M15.5 16h.01" className="is-dots" />
          <circle cx="12" cy="6" r="2.5" />
          <path d="M10 4 8 2M14 4l2-2" />
        </g>
      );
    case "beetle":
      return (
        <g className="kurs-bug-shape">
          <ellipse cx="12" cy="14" rx="6" ry="8" className="is-shell" />
          <path d="M12 6v16M6 10 2 8M18 10l4-2M6 14H2M18 14h4M6 18l-4 2M18 18l4 2M10 5 8 2M14 5l2-3" />
        </g>
      );
    case "ant":
      return (
        <g className="kurs-bug-shape">
          <circle cx="12" cy="5" r="2.5" className="is-shell" />
          <circle cx="12" cy="11" r="2.5" className="is-shell" />
          <ellipse cx="12" cy="18" rx="3.5" ry="4" className="is-shell" />
          <path d="M10 11 5 8M14 11l5-3M10 12l-5 3M14 12l5 3M11 3 9 1M13 3l2-2" />
        </g>
      );
    case "spider":
      return (
        <g className="kurs-bug-shape">
          <circle cx="12" cy="13" r="5" className="is-shell" />
          <path d="M8 11 3 6 1 9M16 11l5-5 2 3M8 13H2M16 13h6M8 15l-5 4M16 15l5 4M9 17l-3 5M15 17l3 5" />
        </g>
      );
    default:
      return (
        <g className="kurs-bug-shape">
          {[5, 9, 13, 17].map((x) => (
            <circle key={x} cx={x} cy={x === 5 ? 11 : 13} r="3" className="is-shell" />
          ))}
          <path d="M5 8 4 5M5 8l2-3M9 16v3M13 16v3M17 16v3" />
        </g>
      );
  }
}

/**
 * The lens over the hero: where the pointer is, a circle shows the page's blueprint, an x-ray of the
 * same hero with every element in its own place (a copy of the real markup, measured live): outlined,
 * tagged with its selector, font, size on screen and the terminal command that built it; the terminal
 * shows its own bytes (xxd). Like the reference (krokowski.pl): it does not cover the page, it shows
 * what is behind it. Mouse and pen (hover); on a touch screen once the badge switches it on, where a
 * tap puts the lens and a held finger drags it. Keyboard and screen readers get the page as it is,
 * so the layer is aria-hidden. `area` = the element the lens
 * moves over; it gets data-xray while the lens is out.
 *
 * A game under it (lib/lensGame): bugs hide in the code; a click with the lens on one catches it.
 * `onCatch(n, at)` reports the count and where on screen the bug was caught (the last one opens the
 * portal the dancing Claudes jump out of). `portal`: the hunt is won, the lens swirls and closes.
 */
export function HeroXray({
  area,
  commands,
  enabled,
  onCatch,
  portal = false,
  secret,
  touch = false,
}: {
  area: RefObject<HTMLElement | null>;
  /** which command built which part of the hero (lib/heroXray heroCommands) */
  commands: Readonly<Record<string, string>>;
  enabled: boolean;
  /** on a touch screen the reader switched the x-ray on (the badge): a finger moves the lens */
  touch?: boolean;
  /** a line only the lens shows: the game's invitation */
  secret?: string;
  /** the number of bugs caught so far */
  onCatch?: (caught: number, at: { x: number; y: number }) => void;
  /** the hunt is won: the lens opens as a portal, then closes for good */
  portal?: boolean;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const [caught, setCaught] = useState<ReadonlySet<number>>(() => new Set());
  const caughtRef = useRef(caught);
  const onCatchRef = useRef(onCatch);
  useEffect(() => {
    onCatchRef.current = onCatch;
  }, [onCatch]);

  useEffect(() => {
    const el = area.current;
    const lens = layer.current;
    if (!el || !lens || !enabled) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine && !touch) return;
    // where the lens is and how big: it shrinks to nothing at the area's edges and over a link or a
    // button (lensRadius); the page's own arrow pointer hides while the lens is out (kurs.css)
    const place = (box: DOMRect, x: number, y: number, overControl: boolean) => {
      lens.style.setProperty("--x", `${x}px`);
      lens.style.setProperty("--y", `${y}px`);
      const radius = lensRadius({ x, y, width: box.width, height: box.height, overControl });
      lens.style.setProperty("--r", `${radius}px`);
      el.toggleAttribute("data-lens-shut", radius === 0);
    };
    // switched on by touch: the lens starts over the badge the reader just tapped, so the secret under
    // it shows at once (on a phone the badge is the switch: a tap there would switch it off); a tap
    // elsewhere moves the lens, the page still scrolls under a drag
    if (touch) {
      const r = el.getBoundingClientRect();
      // the real badge, not its copy under the lens
      const seen = el
        .querySelector(":scope > .kurs-hero-grid .kurs-xray-hint")
        ?.getBoundingClientRect();
      // a hidden badge (no size) is no place to start: then the middle of the screen
      const badge = seen && seen.width > 0 && seen.height > 0 ? seen : undefined;
      const x = badge ? badge.left + badge.width / 2 - r.left : r.width / 2;
      const y = badge ? badge.top + badge.height / 2 - r.top : window.innerHeight / 2 - r.top;
      place(r, x, Math.max(0, y), false);
      el.setAttribute("data-xray", "");
      el.setAttribute("data-xray-touch", "");
    }
    const move = (e: PointerEvent) => {
      // a finger moves the lens by a tap (click below) or a hold (touchMove); a quick drag scrolls
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const overControl = !!(e.target as Element | null)?.closest(CONTROLS);
      place(r, e.clientX - r.left, e.clientY - r.top, overControl);
      el.setAttribute("data-xray", "");
    };
    const leave = () => {
      if (!touch) el.removeAttribute("data-xray");
    };
    // a click with the lens on a bug catches it; links and buttons keep working as they are. Only
    // with the lens out (a mouse over the hero): a tap on a touch screen or the end of a text
    // selection catches nothing it cannot see.
    const click = (e: MouseEvent) => {
      if (!el.hasAttribute("data-xray")) return;
      if ("pointerType" in e && (e as PointerEvent).pointerType === "touch" && !touch) return;
      if (window.getSelection()?.toString()) return;
      const take = (i: number) => {
        const next = catchBug(caughtRef.current, i, BUGS.length);
        if (next === caughtRef.current) return;
        caughtRef.current = next;
        setCaught(next);
        onCatchRef.current?.(next.size, { x: e.clientX, y: e.clientY });
      };
      // a bug takes the click itself (it sits above the page, and only inside the lens: clip-path)
      const onBug = (e.target as Element | null)?.closest<SVGElement>(".kurs-xray-bug");
      if (onBug) {
        e.preventDefault();
        take(Number(onBug.dataset.bug));
        return;
      }
      const onControl = (e.target as Element | null)?.closest(CONTROLS);
      // a mouse: links and buttons keep working as they are. The x-ray switch always works.
      if (onControl && (!touch || onControl.closest(".kurs-xray-hint"))) return;
      // touch: a tap puts the lens there (a held finger drags it, touchMove)
      if (touch) {
        const box = el.getBoundingClientRect();
        place(box, e.clientX - box.left, e.clientY - box.top, false);
      }
      const r = el.getBoundingClientRect();
      // the bugs crawl about (kurs.css): catch them where they are now, not where they started
      const now = liveSpots(
        [...lens.querySelectorAll<SVGElement>(".kurs-xray-bug")].map((b) =>
          b.getBoundingClientRect(),
        ),
        r,
      );
      const i = bugAt(
        now.length === BUGS.length ? now : BUGS,
        caughtRef.current,
        e.clientX - r.left,
        e.clientY - r.top,
        r.width,
        r.height,
        touch ? 44 : 28,
      );
      // touch, x-ray on: a bug under the finger wins over the link it crawls on; no bug there, the
      // link works as usual
      if (i >= 0) {
        if (onControl) e.preventDefault();
        take(i);
      }
    };
    // touch, x-ray on: hold a finger still and the lens follows it, the page stays put (a quick
    // drag still scrolls); lifting it leaves the lens where it was
    let hold = 0;
    let holding = false;
    let start: { x: number; y: number } | null = null;
    const follow = (t: Touch) => {
      const box = el.getBoundingClientRect();
      place(box, t.clientX - box.left, t.clientY - box.top, false);
    };
    // where the finger is now (the timer fires after it may have crept within HOLD_SLOP_PX)
    let last: Touch | null = null;
    const touchStart = (e: TouchEvent) => {
      // a second finger (a pinch) is no hold
      window.clearTimeout(hold);
      start = null;
      if (e.touches.length !== 1) return;
      // a link or a button keeps its own long press (the phone's menu: open, copy)
      if ((e.target as Element | null)?.closest(CONTROLS)) return;
      const t = e.touches[0];
      start = { x: t.clientX, y: t.clientY };
      last = t;
      hold = window.setTimeout(() => {
        holding = true;
        // only now: a touchmove that may stop the scroll makes the browser wait for it before every scroll
        el.addEventListener("touchmove", touchMove, { passive: false });
        el.setAttribute("data-xray-hold", "");
        if (last) follow(last);
      }, HOLD_MS);
    };
    // the finger has the lens: no scroll
    const touchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      if (e.cancelable) e.preventDefault();
      follow(t);
    };
    const touchCreep = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t || holding) return;
      last = t;
      if (start && Math.hypot(t.clientX - start.x, t.clientY - start.y) > HOLD_SLOP_PX) {
        window.clearTimeout(hold);
        start = null;
      }
    };
    const touchEnd = () => {
      window.clearTimeout(hold);
      start = null;
      if (!holding) return;
      holding = false;
      el.removeEventListener("touchmove", touchMove);
      el.removeAttribute("data-xray-hold");
    };
    // a held finger brings up the phone's own menu (copy, look up): not while it moves the lens
    const menu = (e: Event) => {
      if (holding || start) e.preventDefault();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("click", click);
    if (touch) {
      el.addEventListener("touchstart", touchStart, { passive: true });
      el.addEventListener("touchmove", touchCreep, { passive: true });
      el.addEventListener("touchend", touchEnd);
      el.addEventListener("touchcancel", touchEnd);
      el.addEventListener("contextmenu", menu);
    }
    return () => {
      window.clearTimeout(hold);
      el.removeEventListener("touchstart", touchStart);
      el.removeEventListener("touchmove", touchMove);
      el.removeEventListener("touchmove", touchCreep);
      el.removeEventListener("touchend", touchEnd);
      el.removeEventListener("touchcancel", touchEnd);
      el.removeEventListener("contextmenu", menu);
      el.removeAttribute("data-xray-hold");
      el.removeEventListener("click", click);
      el.removeEventListener("pointermove", move);
      el.removeAttribute("data-xray-touch");
      if (touch) el.removeAttribute("data-xray");
      el.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [area, enabled, touch]);

  // the page's drawn arrow hides while the lens is out (kurs.css)
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const root = document.documentElement.classList;
    const look = () => {
      root.toggle(
        "lens-is-out",
        el.hasAttribute("data-xray") && !el.hasAttribute("data-lens-shut"),
      );
    };
    const marks = new MutationObserver(look);
    marks.observe(el, { attributes: true, attributeFilter: ["data-xray", "data-lens-shut"] });
    return () => {
      marks.disconnect();
      root.remove("lens-is-out");
    };
  }, [area]);

  // The blueprint: a copy of the hero's own markup, laid over it exactly, each element tagged
  // (xrLabel); the terminal swapped for its bytes (xxd). Built when the lens comes out, measured then.
  const blueprint = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = area.current;
    const bp = blueprint.current;
    // kept through the portal, so the lens shows the blueprint until it closes
    if (!el || !bp || (!enabled && !portal)) return;
    const TAGGED =
      "h1, .kurs-edition, .kurs-lead, .kurs-facts, .kurs-hero-actions .kurs-btn, .kurs-link, .kurs-status, .kurs-term";
    const build = () => {
      const grid = el.querySelector<HTMLElement>(".kurs-hero-grid");
      if (!grid) return;
      const copy = grid.cloneNode(true) as HTMLElement;
      copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      // Under the badge, the x-ray finds a secret: the game's invitation, in the badge's own place
      // and size (the column lays out the same).
      const badge = grid.querySelector<HTMLElement>(".kurs-xray-hint");
      copy.querySelectorAll<HTMLElement>(".kurs-xray-hint").forEach((n) => {
        n.style.boxSizing = "border-box";
        n.style.height = `${badge?.offsetHeight ?? 0}px`;
        const note = document.createElement("span");
        note.className = "kurs-xray-secret";
        note.textContent = secret ? `// ${secret}` : "";
        n.replaceChildren(note);
      });
      const hb = el.getBoundingClientRect();
      const gb = grid.getBoundingClientRect();
      copy.style.cssText = `position:absolute;margin:0;left:${gb.left - hb.left}px;top:${gb.top - hb.top}px;width:${gb.width}px`;
      const real = [...grid.querySelectorAll<HTMLElement>(TAGGED)];
      const copies = [...copy.querySelectorAll<HTMLElement>(TAGGED)];
      real.forEach((o, i) => {
        const c = copies[i];
        if (!c) return;
        const cs = getComputedStyle(o);
        const r = o.getBoundingClientRect();
        const part =
          o.tagName === "H1" ? "title" : o.closest<HTMLElement>("[data-part]")?.dataset.part;
        c.classList.add("kurs-xr-box");
        // pinned to the real one's layout size, so the copy lines up whatever its CSS does
        c.style.boxSizing = "border-box";
        c.style.width = `${o.offsetWidth}px`;
        c.style.height = `${o.offsetHeight}px`;
        c.setAttribute(
          "data-xr-label",
          xrLabel({
            tag: o.tagName,
            className: typeof o.className === "string" ? o.className : "",
            font: cs.fontFamily,
            fontSize: cs.fontSize,
            width: r.width,
            height: r.height,
            cmd: part ? commands[part] : undefined,
          }),
        );
      });
      // the terminal: its own text as raw bytes
      const body = copy.querySelector(".kurs-term-body");
      const realBody = grid.querySelector<HTMLElement>(".kurs-term-body");
      const text = realBody?.textContent ?? "";
      if (body) {
        const pre = document.createElement("pre");
        pre.className = "kurs-xr-hex";
        // as tall as the real terminal's text, so everything under it stays in its place
        if (realBody) {
          const pad = getComputedStyle(realBody);
          const inner =
            realBody.clientHeight - parseFloat(pad.paddingTop) - parseFloat(pad.paddingBottom);
          pre.style.height = `${Math.max(0, inner)}px`;
        }
        pre.textContent = xxd(text.replace(/\s+/g, " ").trim()).slice(0, 14).join("\n");
        body.replaceChildren(pre);
      }
      // a picture, not a second page: no links or buttons in it (same classes, so it looks alike);
      // the heading stays a heading so it lays out the same; the layer is aria-hidden and lives
      // only while the lens is out
      copy.querySelectorAll("a, button").forEach((n) => {
        const twin = document.createElement("span");
        for (const at of n.attributes) {
          if (at.name !== "href" && at.name !== "type" && !at.name.startsWith("on")) {
            twin.setAttribute(at.name, at.value);
          }
        }
        twin.append(...n.childNodes);
        n.replaceWith(twin);
      });
      bp.replaceChildren(copy);
    };
    // only while the lens is out (data-xray): the copy repeats the hero's classes, and a page that
    // nobody is x-raying should not carry it
    let t = 0;
    const sync = () => {
      window.clearTimeout(t);
      // open: the lens is out, or the portal is still swirling after the win
      const open = el.hasAttribute("data-xray") || el.hasAttribute("data-portal");
      if (open) {
        if (!bp.firstChild) build();
      } else {
        // after the lens has shrunk shut
        t = window.setTimeout(() => {
          if (!el.hasAttribute("data-xray") && !el.hasAttribute("data-portal"))
            bp.replaceChildren();
        }, 400);
      }
    };
    const mo = new MutationObserver(sync);
    mo.observe(el, { attributes: true, attributeFilter: ["data-xray", "data-portal"] });
    sync();
    const rebuild = () => {
      if (el.hasAttribute("data-xray")) build();
    };
    window.addEventListener("resize", rebuild);
    return () => {
      mo.disconnect();
      window.clearTimeout(t);
      window.removeEventListener("resize", rebuild);
      bp.replaceChildren();
    };
  }, [area, enabled, portal, commands, secret]);

  // won: the lens stays open where it is and swirls (kurs.css data-portal), the Claudes jump out,
  // then it closes; `enabled` is off by then, so it does not open again
  useEffect(() => {
    const el = area.current;
    if (!portal || !el) return;
    el.setAttribute("data-portal", "");
    const t = window.setTimeout(() => {
      el.removeAttribute("data-portal");
      el.removeAttribute("data-xray");
    }, PORTAL_MS);
    return () => window.clearTimeout(t);
  }, [area, portal]);

  return (
    <div className="kurs-xray" ref={layer} aria-hidden="true">
      {/* the blueprint copy of the hero goes here (built in the browser, see the effect above) */}
      <div className="kurs-xr-bp" ref={blueprint} />
      {BUGS.map((b, i) => (
        <svg
          key={i}
          className={`kurs-xray-bug is-${BUG_LOOKS[i % BUG_LOOKS.length]}`}
          data-bug={i}
          viewBox="0 0 24 24"
          style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%` }}
          data-caught={caught.has(i) ? "" : undefined}
        >
          <BugShape look={BUG_LOOKS[i % BUG_LOOKS.length]} />
          {/* squashed: a splat where it was (kurs.css shows it once caught) */}
          <path
            className="kurs-xray-splat"
            d="M12 6c2 2 5 0 6 3s-1 4 1 6-2 4-5 3-3 3-6 1-4-2-3-5-3-4 0-6 4-2 7-2z"
          />
        </svg>
      ))}
      <span className="kurs-xray-ring" />
    </div>
  );
}
