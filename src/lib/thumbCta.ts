type Edges = Pick<DOMRect, "top" | "bottom">;

/**
 * Whether a service page on a phone needs its button at the bottom edge: the one in the first screen is
 * gone, the strip halfway down is not in view, and the form has not come yet. Pure, for the test.
 */
export function thumbCtaShown(
  [hero, mid, form]: readonly [Edges, Edges, Edges],
  screenHeight: number,
): boolean {
  const midInView = mid.top < screenHeight && mid.bottom > 0;
  return hero.bottom <= 0 && !midInView && form.top >= screenHeight;
}
