import { useEffect, useRef, useState, type RefObject } from "react";
import { BUGS, bugAt } from "../../lib/lensGame";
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
}: {
  area: RefObject<HTMLElement | null>;
  lines: ReadonlyArray<XrayLine>;
  enabled: boolean;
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
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      lens.style.setProperty("--x", `${e.clientX - r.left}px`);
      lens.style.setProperty("--y", `${e.clientY - r.top}px`);
      el.setAttribute("data-xray", "");
    };
    const leave = () => el.removeAttribute("data-xray");
    // a click with the lens on a bug catches it; links and buttons keep working as they are. Only
    // with the lens out (a mouse over the hero): a tap on a touch screen or the end of a text
    // selection catches nothing it cannot see.
    const click = (e: MouseEvent) => {
      if (!el.hasAttribute("data-xray")) return;
      if ("pointerType" in e && (e as PointerEvent).pointerType === "touch") return;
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
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("click", click);
    return () => {
      el.removeEventListener("click", click);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [area, enabled]);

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
          className="kurs-xray-bug"
          data-bug={i}
          viewBox="0 0 24 24"
          style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%` }}
          data-caught={caught.has(i) ? "" : undefined}
        >
          <path d="M5 9l-3-2M19 9l3-2M4 14H1M20 14h3M5 19l-3 2M19 19l3 2M9 5L7 2M15 5l2-3" />
          <ellipse cx="12" cy="14" rx="7" ry="8" />
          <path d="M12 6v16" />
        </svg>
      ))}
      <span className="kurs-xray-ring" />
    </div>
  );
}
