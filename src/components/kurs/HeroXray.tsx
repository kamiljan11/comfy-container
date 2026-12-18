import { useEffect, useRef, useState, type RefObject } from "react";
import { BUGS, bugAt } from "../../lib/lensGame";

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
import type { XrayLine } from "../../lib/heroXray";

/**
 * The lens over the hero copy: where the pointer is, a circle shows what is "under" the page, the
 * commands to Claude and the markup they wrote. Mouse and pen only (hover); touch, keyboard and
 * screen readers get the page as it is, so the layer is aria-hidden. `area` = the element the lens
 * moves over; it gets data-xray while the lens is out.
 *
 * A game under it (lib/lensGame): bugs hide in the code; a click with the lens on one catches it.
 * `onCatch(n)` reports the count so the page can show the score.
 */
export function HeroXray({
  area,
  lines,
  enabled,
  onCatch,
  secret,
  touch = false,
}: {
  area: RefObject<HTMLElement | null>;
  lines: ReadonlyArray<XrayLine>;
  enabled: boolean;
  /** on a touch screen the reader switched the x-ray on (the badge): a finger moves the lens */
  touch?: boolean;
  /** a line only the lens shows: the game's invitation */
  secret?: string;
  /** the number of bugs caught so far */
  onCatch?: (caught: number) => void;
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
    // switched on by touch: the lens starts in the middle and the page under it stops scrolling
    // (kurs.css touch-action) until it is switched off again
    if (touch) {
      const r = el.getBoundingClientRect();
      lens.style.setProperty("--x", `${r.width / 2}px`);
      // in the middle of the screen, where the reader is looking
      lens.style.setProperty("--y", `${Math.max(0, window.innerHeight / 2 - r.top)}px`);
      el.setAttribute("data-xray", "");
      el.setAttribute("data-xray-touch", "");
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch" && !touch) return;
      const r = el.getBoundingClientRect();
      lens.style.setProperty("--x", `${e.clientX - r.left}px`);
      lens.style.setProperty("--y", `${e.clientY - r.top}px`);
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
      // a bug takes the click itself (it sits above the page, and only inside the lens: clip-path)
      const onBug = (e.target as Element | null)?.closest<SVGElement>(".kurs-xray-bug");
      if (onBug) {
        e.preventDefault();
        const i = Number(onBug.dataset.bug);
        if (!caughtRef.current.has(i)) {
          const next = new Set(caughtRef.current).add(i);
          caughtRef.current = next;
          setCaught(next);
          onCatchRef.current?.(next.size);
        }
        return;
      }
      if ((e.target as Element | null)?.closest("a, button, input, label, summary")) return;
      const r = el.getBoundingClientRect();
      // the bugs crawl about (kurs.css): catch them where they are now, not where they started
      const now = [...lens.querySelectorAll<SVGElement>(".kurs-xray-bug")].map((b) => {
        const br = b.getBoundingClientRect();
        return {
          x: (br.left + br.width / 2 - r.left) / r.width,
          y: (br.top + br.height / 2 - r.top) / r.height,
        };
      });
      const i = bugAt(
        now.length === BUGS.length ? now : BUGS,
        caughtRef.current,
        e.clientX - r.left,
        e.clientY - r.top,
        r.width,
        r.height,
        28,
      );
      if (i < 0) return;
      const next = new Set(caughtRef.current).add(i);
      caughtRef.current = next;
      setCaught(next);
      onCatchRef.current?.(next.size);
    };
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("click", click);
    return () => {
      el.removeEventListener("click", click);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointermove", move);
      el.removeAttribute("data-xray-touch");
      if (touch) el.removeAttribute("data-xray");
      el.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [area, enabled, touch]);

  return (
    <div className="kurs-xray" ref={layer} aria-hidden="true">
      <pre>
        {secret && <span className="kurs-xray-secret">{`// ${secret}\n`}</span>}
        {lines.map((l, i) => (
          <span key={i} className={l.kind === "cmd" ? "is-cmd" : undefined}>
            {l.text}
            {"\n"}
          </span>
        ))}
      </pre>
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
