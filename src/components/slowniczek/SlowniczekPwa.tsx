import { useEffect, useState } from "react";
import { ENTRIES } from "../../content/slowniczek";
import { ui } from "../../content/slowniczek/pl";
import { precacheUrls, SW_SCOPE, SW_URL } from "../../lib/slowniczek/pwa";

/**
 * The /slowniczek PWA (ADR 0013): manifest + a service worker whose scope is /slowniczek only, so the
 * rest of the site never runs under it. After registration the page hands the worker the list of
 * dictionary pages to keep for offline reading. Shows a line when the phone is offline.
 */

export function SlowniczekPwa() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register(SW_URL, { scope: SW_SCOPE })
        .then(() => navigator.serviceWorker.ready)
        .then((reg) => {
          // "save data" on: keep only the pages the person opens, do not fetch the rest up front
          const conn = (navigator as Navigator & { connection?: { saveData?: boolean } })
            .connection;
          if (conn?.saveData) return;
          reg.active?.postMessage({
            type: "precache",
            urls: precacheUrls(ENTRIES.map((e) => e.slug)),
          });
        })
        .catch((err: unknown) => console.warn("[slowniczek] service worker not registered", err));
    }
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;
  return (
    <p className="slw-offline" role="status">
      {ui.offline}
    </p>
  );
}
