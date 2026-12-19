/**
 * The order and timing of a drawing drawn live, as a hand would (the hero stairs, "narysuj drogę od
 * zera"): every mark gets a slot, one after another, in `order` and then page order. A stroke takes
 * time by its length, a text by its letters, a reveal (dashed outline) a fixed time; each within
 * [minMs, maxMs]. Pure: the component measures the marks and paints the progress.
 */
export type DrawKind = "stroke" | "text" | "reveal";

export interface DrawItem {
  kind: DrawKind;
  /** stroke: length in px; text: number of characters; reveal: ignored */
  size: number;
  /** drawn earlier when lower; equal orders keep page order */
  order: number;
}

export interface Slot {
  start: number;
  end: number;
}

export interface DrawTiming {
  strokePxPerS: number;
  msPerChar: number;
  revealMs: number;
  gapMs: number;
  minMs: number;
  maxMs: number;
}

export const DEFAULT_TIMING: DrawTiming = {
  strokePxPerS: 1500,
  msPerChar: 16,
  revealMs: 300,
  gapMs: 30,
  minMs: 90,
  maxMs: 520,
};

function duration(item: DrawItem, t: DrawTiming): number {
  const raw =
    item.kind === "stroke"
      ? (item.size / t.strokePxPerS) * 1000
      : item.kind === "text"
        ? item.size * t.msPerChar
        : t.revealMs;
  return Math.min(t.maxMs, Math.max(t.minMs, raw));
}

/** Slots in the items' own order (slots[i] is items[i]'s), and when the whole drawing is done. */
export function drawSchedule(
  items: readonly DrawItem[],
  timing: DrawTiming = DEFAULT_TIMING,
): { slots: Slot[]; total: number } {
  const order = items.map((_, i) => i).sort((a, b) => items[a].order - items[b].order || a - b);
  const slots: Slot[] = new Array(items.length);
  let t = 0;
  for (const i of order) {
    const d = duration(items[i], timing);
    slots[i] = { start: t, end: t + d };
    t += d + timing.gapMs;
  }
  return { slots, total: items.length ? t - timing.gapMs : 0 };
}

/** How far a mark is drawn at time `t` (ms): 0 before its slot, 1 after it. */
export function progressAt(slot: Slot, t: number): number {
  if (t <= slot.start) return 0;
  if (t >= slot.end) return 1;
  return (t - slot.start) / (slot.end - slot.start);
}

/** The mark being drawn at time `t`, or -1 between marks and after the last. */
export function activeAt(slots: readonly Slot[], t: number): number {
  return slots.findIndex((s) => t >= s.start && t < s.end);
}
