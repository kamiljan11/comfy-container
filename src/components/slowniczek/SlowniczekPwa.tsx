import { useEffect, useState, useSyncExternalStore } from "react";
import { ENTRIES } from "../../content/slowniczek";
import { useDict } from "./useDict";
import type { InstallMode } from "../../lib/pwa/install";
import { currentInstallMode, onInstallChange, promptInstall } from "../../lib/pwa/installEvent";
import { keepInParts, precacheUrls, SW_SCOPE, SW_URL } from "../../lib/slowniczek/pwa";

/**
 * The /slowniczek PWA (ADR 0013): manifest + a service worker whose scope is /slowniczek only, so the
 * rest of the site never runs under it. After registration the page hands the worker the list of
 * dictionary pages to keep for offline reading. Shows a line when the phone is offline.
 */

export function SlowniczekPwa() {
  const { ui } = useDict().t;
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    let gone = false;
    let stopKeeping = () => {};
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register(SW_URL, { scope: SW_SCOPE })
        .then(() => navigator.serviceWorker.ready)
        .then((reg) => {
          // "save data" on: keep only the pages the person opens, do not fetch the rest up front
          const conn = (navigator as Navigator & { connection?: { saveData?: boolean } })
            .connection;
          if (conn?.saveData || gone) return;
          // a few at a time and only between two scrolls: hundreds of pages at once kept a phone busy just as
          // the reader began to scroll
          stopKeeping = keepInParts(precacheUrls(ENTRIES.map((e) => e.slug)), (urls) => {
            reg.active?.postMessage({ type: "precache", urls });
          });
        })
        .catch((err: unknown) => console.warn("[slowniczek] service worker not registered", err));
    }
    return () => {
      gone = true;
      stopKeeping();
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

/** "Zainstaluj słowniczek": the browser's install dialog, or the steps to do it by hand. */
export function InstallButton({ compact = false }: { compact?: boolean }) {
  const { ui } = useDict().t;
  const mode = useSyncExternalStore(
    onInstallChange,
    currentInstallMode,
    () => "menu" as InstallMode,
  );
  const [showSteps, setShowSteps] = useState(false);
  if (mode === "none") return null;

  function onClick() {
    // refused: the button stays and shows the steps
    if (mode === "prompt") void promptInstall("slowniczek");
    else setShowSteps((v) => !v);
  }

  return (
    <div className={compact ? "slw-install slw-install-compact" : "slw-install"}>
      <button
        type="button"
        className={compact ? "slw-btn slw-btn-2" : "slw-btn"}
        onClick={onClick}
        aria-expanded={mode === "prompt" ? undefined : showSteps}
      >
        {ui.install}
      </button>
      {!compact && <span className="slw-install-hint">{ui.installHint}</span>}
      {mode !== "prompt" && showSteps && (
        <p className="slw-install-steps">{mode === "ios" ? ui.installIos : ui.installMenu}</p>
      )}
    </div>
  );
}
