import type { FocusEvent, ReactNode } from "react";

/** The browser leaves a focused card half outside the row; this brings it in whole. */
const showFocused = (e: FocusEvent<HTMLElement>) => {
  if (e.target.matches(":focus-visible"))
    e.target.closest("[data-card]")?.scrollIntoView({ inline: "center", block: "nearest" });
};

/**
 * Cards that stand in a grid on a computer and in one row to swipe on a phone (`.swipe` in site.css).
 * The hint under the row is only for a phone and goes away with the first swipe. Each card carries
 * `data-card`.
 */
export function SwipeRow({ hint, children }: { hint: string; children: ReactNode }) {
  return (
    <div className="swipe" onFocus={showFocused}>
      {children}
      <div className="work-swipe-hint" aria-hidden="true">
        {hint} →
      </div>
    </div>
  );
}
