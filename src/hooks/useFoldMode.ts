import { useSyncExternalStore } from "react";
import { FOLD_QUERY } from "../lib/pageFold";

/**
 * How /claude is laid out. "server" is the HTML before the script: folded <details> that the CSS shows
 * open on a wide screen, so both sizes are right without JavaScript. The script then settles on "phone"
 * (folds, figures drawn for a narrow screen) or "wide" (plain sections, no folds at all).
 */
export type FoldMode = "server" | "phone" | "wide";

function subscribe(fn: () => void) {
  const query = window.matchMedia(FOLD_QUERY);
  query.addEventListener("change", fn);
  return () => {
    query.removeEventListener("change", fn);
  };
}

const read = (): FoldMode => (window.matchMedia(FOLD_QUERY).matches ? "phone" : "wide");

export const useFoldMode = (): FoldMode => useSyncExternalStore(subscribe, read, () => "server");
