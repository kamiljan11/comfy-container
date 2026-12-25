import { useEffect } from "react";

/** Colours the phone browser's own bar like the page, and gives the site its colour back after. */
export function useBrowserColour(theme: string) {
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) return;
    const before = meta.content;
    meta.content = getComputedStyle(document.body).backgroundColor;
    return () => {
      meta.content = before;
    };
  }, [theme]);
}
