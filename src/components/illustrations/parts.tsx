import { type ReactNode } from "react";

/** Small shapes shared by the drawings of the AI services. Strokes come from the group around them. */

export const MUTED = "var(--text-2, #94a3b8)";
export const TEAL = "var(--teal, #22d3ee)";
export const TEAL_2 = "var(--teal-2, #67e8f9)";

type At = { x: number; y: number };

/** Head and shoulders; (x, y) is the middle of the head. */
export function Person({ x, y }: At) {
  return (
    <>
      <circle cx={x} cy={y} r="9" />
      <path d={`M${x - 15} ${y + 28}a15 15 0 0 1 30 0`} />
    </>
  );
}

/** A sheet with lines of text; (x, y) is its top left corner. */
export function Sheet({ x, y, checks = false }: At & { checks?: boolean }) {
  return (
    <>
      <rect x={x} y={y} width="52" height="66" rx="6" />
      {[16, 32, 48].map((dy) => (
        <path
          key={dy}
          d={
            checks
              ? `M${x + 9} ${y + dy}l3 3l6-7M${x + 25} ${y + dy}h18`
              : `M${x + 11} ${y + dy}h${dy === 48 ? 18 : 30}`
          }
        />
      ))}
    </>
  );
}

/** The two panels every one of these drawings stands on, before and after, with the way between. */
export function BeforeAfter({ before, after }: { before: ReactNode; after: ReactNode }) {
  const panel = { fill: "var(--surface, #0e1e2a)", stroke: "var(--border, #1f2f3d)" };
  return (
    <g fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="20" y="44" width="232" height="272" rx="10" {...panel} />
      <rect x="308" y="44" width="312" height="272" rx="10" {...panel} />
      <g stroke={MUTED}>{before}</g>
      <g stroke={TEAL}>{after}</g>
      <g stroke={TEAL} strokeWidth="2">
        <path className="ill-flow" strokeDasharray="4 4" d="M260 180h36" />
        <path d="M291 174l7 6l-7 6" />
      </g>
    </g>
  );
}
