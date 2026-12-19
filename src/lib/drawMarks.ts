/**
 * How one mark of a live drawing looks at a point of its slot (lib/drawSchedule): a stroke is a
 * dash drawn from its start, a text is uncovered left to right as if written, a reveal (dashed
 * outline) is uncovered from the bottom up. Pure over a style object, so it is tested without a DOM.
 */
import type { DrawKind } from "./drawSchedule";

export interface MarkStyle {
  strokeDasharray: string;
  strokeDashoffset: string;
  clipPath: string;
  opacity: string;
}

export interface MarkLike {
  style: MarkStyle;
  kind: DrawKind;
  /** stroke: dash length in the element's own units (pathLength when set) */
  dash: number;
}

/** Hidden before its slot. */
export function hideMark(m: MarkLike): void {
  const st = m.style;
  if (m.kind === "stroke") {
    st.strokeDasharray = `${m.dash}`;
    st.strokeDashoffset = `${m.dash}`;
  } else {
    st.clipPath = m.kind === "text" ? "inset(-4px 100% -4px -4px)" : "inset(100% -4px -4px -4px)";
  }
  st.opacity = "0";
}

/** `p` (0..1) of the way through its slot. */
export function paintMark(m: MarkLike, p: number): void {
  const st = m.style;
  st.opacity = p > 0 ? "1" : "0";
  if (m.kind === "stroke") st.strokeDashoffset = `${m.dash * (1 - p)}`;
  else if (m.kind === "text") st.clipPath = `inset(-4px ${(1 - p) * 100}% -4px -4px)`;
  else st.clipPath = `inset(${(1 - p) * 100}% -4px -4px -4px)`;
}

/** Back to the finished drawing: no inline style left. */
export function clearMark(m: MarkLike): void {
  const st = m.style;
  st.strokeDasharray = "";
  st.strokeDashoffset = "";
  st.clipPath = "";
  st.opacity = "";
}

/** A mark's kind from its data-draw attribute; anything else draws as a stroke. */
export function markKind(attr: string | undefined): DrawKind {
  return attr === "text" || attr === "reveal" ? attr : "stroke";
}

/** A stroke's dash length: its pathLength when set (normalised paths), else its real length. */
export function markDash(kind: DrawKind, pathLength: string | null, totalLength: number): number {
  if (kind !== "stroke") return 0;
  const own = Number(pathLength);
  return pathLength && own > 0 ? own : totalLength;
}
