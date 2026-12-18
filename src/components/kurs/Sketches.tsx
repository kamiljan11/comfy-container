// Hand-drawn style icons and doodles for /kurs. Plain SVG strokes in currentColor, so the page's CSS
// decides the ink; every one is decorative (aria-hidden), the meaning is always in the text next to it.

type SketchName =
  | "chat"
  | "check"
  | "gauge"
  | "film"
  | "cursor"
  | "task"
  | "question"
  | "person"
  | "plug"
  | "robot"
  | "people"
  | "book";

const PATHS: Record<SketchName, string[]> = {
  chat: [
    "M6 9c0-2.6 2-4.4 4.6-4.5l18.6-.4c2.7 0 4.6 1.8 4.7 4.4l.3 11.3c0 2.6-1.9 4.5-4.5 4.6l-11.6.2-7.4 6.3.8-6.2-1.2.1C7.7 25.9 6 24.1 6 21.6z",
    "M13 13.4h13.6M13 18.2h8.8",
  ],
  check: [
    "M20 4.6c8.6-.4 15.2 6.4 15 15-.2 8.4-7 15-15.4 14.8C11.4 34.2 4.8 27.6 5 19.4 5.2 11.2 11.8 5 20 4.6z",
    "M12.6 20.4l5 5.2 10.4-11.4",
  ],
  gauge: [
    "M6.4 27.6C5 18.4 11.6 9.4 20.6 9c9.2-.4 15 8.8 13.4 18.4",
    "M20.4 27.2l7.2-10.6",
    "M9.6 31.4h21.6",
  ],
  film: [
    "M5.4 9.2l29.4-.6.4 21.8-29.6.4z",
    "M5.6 14.4h29.4M5.8 25.4l29.4-.2",
    "M17.4 17.4l6.6 2.6-6.4 3z",
  ],
  cursor: ["M9 5.4l.6 23.6 6.2-6 4.8 10.6 4.6-2.2-4.8-10.2 8.6-.4z"],
  task: [
    "M9.4 6l21.8-.4.4 28.4-22.4.4z",
    "M14 13.2l2.6 2.8 4.6-5M14 22.4l2.6 2.8 4.6-5",
    "M24 14.4h3.4M24 23.6h3.4",
  ],
  question: [
    "M20 4.8c8.4-.2 15 6.6 15 14.8 0 8.4-6.8 15-15.2 15C11.6 34.6 5 28 5 19.8S11.6 5 20 4.8z",
    "M15.6 15.4c.4-3 2.8-4.8 5.4-4.6 2.8.2 4.6 2.4 4.2 5-.4 2.4-2.6 3.2-4.2 4.4-1 .8-1.2 1.8-1.2 3",
    "M19.8 28.2v.6",
  ],
  person: [
    "M20.2 5.6c3.6 0 6.2 2.8 6.2 6.2s-2.8 6.2-6.4 6.2c-3.4 0-6-2.8-6-6.2s2.8-6.2 6.2-6.2z",
    "M8.4 34.4c.4-7.6 5.2-12 11.8-12 6.8 0 11.4 4.6 11.6 12",
  ],
  plug: [
    "M14.6 5.4v7.4M25.4 5.2v7.6",
    "M10.6 12.8l18.8-.2c.2 7.6-3.4 12.4-9.4 12.6-6 .2-9.4-4.6-9.4-12.4z",
    "M20 25.2v4.8c0 2.4 1.6 4 4 4h6",
  ],
  robot: [
    "M8.6 13.4l22.8-.4.4 17.4-23 .4z",
    "M15.2 20.2v.8M24.8 20v.8M15.4 25.8c2.8 1.2 6.2 1.2 9.2 0",
    "M20 13V7.6M18 6.4h4",
  ],
  people: [
    "M14 7.4c2.8 0 4.8 2.2 4.8 4.8 0 2.8-2.2 5-4.8 5-2.8 0-4.8-2.2-4.8-5 0-2.6 2-4.8 4.8-4.8z",
    "M27.2 10.4c2.2 0 3.8 1.8 3.8 4s-1.6 4-3.8 4-3.8-1.8-3.8-4 1.6-4 3.8-4z",
    "M4.6 33c.4-6.4 4-10.2 9.4-10.2 5.6 0 9 3.8 9.4 10.2M22.4 24.4c1.4-1 3-1.6 4.8-1.6 4.6 0 7.4 3.4 7.8 8.8",
  ],
  book: [
    "M20 9.6C16 6.8 10.8 6.4 5.4 7.4l.4 22.2c5.2-1 10.2-.6 14.2 2.2 4-2.8 9.2-3.2 14.6-2.4l-.2-22.2c-5.6-.8-10.6-.2-14.4 2.4z",
    "M20 9.6v22",
  ],
};

export function Sketch({ name, className }: { name: SketchName; className?: string }) {
  return (
    <svg
      className={className ? `kurs-sketch ${className}` : "kurs-sketch"}
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export type { SketchName };

/** The same strokes as a <g>, for drawing an icon inside a larger SVG (e.g. the hero stairs). */
export function SketchGroup({
  name,
  x,
  y,
  size = 40,
  drawOrder,
}: {
  name: SketchName;
  x: number;
  y: number;
  size?: number;
  /** drawn live in this order (Stairs, lib/drawSchedule); omit for a static icon */
  drawOrder?: number;
}) {
  const draw =
    drawOrder === undefined ? {} : { "data-draw": "stroke", "data-draw-order": drawOrder };
  return (
    <g className="kurs-sketch" transform={`translate(${x} ${y}) scale(${size / 40})`}>
      {PATHS[name].map((d) => (
        <path key={d} d={d} {...draw} />
      ))}
    </g>
  );
}

/** Marker stroke under a highlighted phrase; drawn once on load (CSS), static when motion is reduced. */
export function MarkerUnderline() {
  return (
    <svg className="kurs-marker" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
      <path d="M4 15c40-7 92-9.6 146-8.8 54 .8 104 3.4 146 7.6" pathLength={1} />
      <path d="M22 20c52-4.6 118-6.2 196-3.2" pathLength={1} />
    </svg>
  );
}

/** Small hand-drawn arrow pointing down-right, used next to the CTA. */
export function ArrowDoodle({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `kurs-arrow ${className}` : "kurs-arrow"}
      viewBox="0 0 80 60"
      aria-hidden="true"
    >
      <path d="M6 8c14 2 30 10 38 22 6 9 8 16 9 22" pathLength={1} />
      <path d="M44 44l9 9 7-12" pathLength={1} />
    </svg>
  );
}
