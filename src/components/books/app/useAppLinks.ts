import { useEffect } from "react";
import { isIos } from "../../../lib/pwa/install";
import { isStandalone } from "../../../lib/pwa/installEvent";
import { linkWay } from "../../../lib/reader/app";

/** In the installed app a link that leads out of the books opens in the browser, beside the app. */
export function useAppLinks() {
  useEffect(() => {
    if (!isStandalone()) return;
    const ios = isIos(navigator.userAgent, navigator.platform, navigator.maxTouchPoints);
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (!link?.href || link.target === "_blank" || e.defaultPrevented) return;
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const url = new URL(link.href);
      if (!/^https?:$/.test(url.protocol)) return;
      if (linkWay(url, window.location.origin, ios, link.hasAttribute("download")) === "stay")
        return;
      e.preventDefault();
      e.stopPropagation();
      window.open(url, "_blank", "noopener");
    };
    // before the router and the reader take the click
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
}
