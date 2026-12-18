import { useEffect, useRef, type RefObject } from "react";
import type { XrayLine } from "../../lib/heroXray";

/**
 * The lens over the hero copy: where the pointer is, a circle shows what is "under" the page, the
 * commands to Claude and the markup they wrote. Mouse and pen only (hover); touch, keyboard and
 * screen readers get the page as it is, so the layer is aria-hidden. `area` = the element the lens
 * moves over; it gets data-xray while the lens is out.
 */
export function HeroXray({
  area,
  lines,
  enabled,
}: {
  area: RefObject<HTMLElement | null>;
  lines: ReadonlyArray<XrayLine>;
  enabled: boolean;
}) {
  const layer = useRef<HTMLDivElement>(null);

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
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [area, enabled]);

  return (
    <div className="kurs-xray" ref={layer} aria-hidden="true">
      <pre>
        {lines.map((l, i) => (
          <span key={i} className={l.kind === "cmd" ? "is-cmd" : undefined}>
            {l.text}
            {"\n"}
          </span>
        ))}
      </pre>
      <span className="kurs-xray-ring" />
    </div>
  );
}
