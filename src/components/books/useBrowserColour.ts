import { useEffect } from "react";

/** A mixed colour comes back as "color(srgb 0.94 0.89 0.8)"; the bars of older phones know only rgb(). */
export const plainColour = (css: string): string => {
  const parts = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/.exec(css);
  return parts
    ? `rgb(${parts
        .slice(1)
        .map((v) => Math.round(Number(v) * 255))
        .join(", ")})`
    : css;
};

/** Colours the phone browser's own bar like the page, and gives the site its colour back after. */
export function useBrowserColour(theme: string) {
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) return;
    const before = meta.content;
    const paint = () => {
      meta.content = plainColour(getComputedStyle(document.body).backgroundColor);
    };
    paint();
    // "like the device": it may turn dark in the evening while the book is open
    const dark = window.matchMedia("(prefers-color-scheme: dark)");
    dark.addEventListener("change", paint);
    return () => {
      dark.removeEventListener("change", paint);
      meta.content = before;
    };
  }, [theme]);
}
