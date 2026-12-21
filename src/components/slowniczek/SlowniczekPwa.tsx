import { useEffect, useState, useSyncExternalStore } from "react";
import { ENTRIES } from "../../content/slowniczek";
import { useLang } from "../../hooks/useLang";
import { ui } from "../../content/slowniczek/pl";
import {
  installMode,
  isIos,
  precacheUrls,
  SW_SCOPE,
  SW_URL,
  type InstallMode,
} from "../../lib/slowniczek/pwa";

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

/** The browser's install event (Chrome, Edge, Android); not in the DOM typings. */
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

// The event can fire before React mounts, so it is caught at module load and kept here.
let deferred: InstallEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // keep it for our button instead of the browser's mini bar
    deferred = e as InstallEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
    notify();
  });
}

function currentMode(): InstallMode {
  if (typeof window === "undefined") return "none";
  const nav = navigator as Navigator & { standalone?: boolean };
  return installMode({
    standalone:
      installed ||
      window.matchMedia?.("(display-mode: standalone)").matches ||
      nav.standalone === true,
    hasPrompt: deferred !== null,
    ios: isIos(nav.userAgent, nav.platform, nav.maxTouchPoints),
  });
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** "Zainstaluj słowniczek": the browser's install dialog, or Safari's steps on iPhone/iPad. */
export function InstallButton({ compact = false }: { compact?: boolean }) {
  const mode = useSyncExternalStore(subscribe, currentMode, () => "none" as InstallMode);
  const [showIos, setShowIos] = useState(false);
  if (mode === "none") return null;

  async function onClick() {
    if (mode === "ios") {
      setShowIos((v) => !v);
      return;
    }
    const ev = deferred;
    if (!ev) return;
    try {
      await ev.prompt();
      await ev.userChoice; // the browser fires the event only once: after any answer the button goes
    } catch (err) {
      console.warn("[slowniczek] install prompt failed", err);
    }
    deferred = null;
    notify();
  }

  return (
    <div className={compact ? "slw-install slw-install-compact" : "slw-install"}>
      <button
        type="button"
        className={compact ? "slw-btn slw-btn-2" : "slw-btn"}
        onClick={onClick}
        aria-expanded={mode === "ios" ? showIos : undefined}
      >
        {ui.install}
      </button>
      {!compact && <span className="slw-install-hint">{ui.installHint}</span>}
      {mode === "ios" && showIos && <p className="slw-install-ios">{ui.installIos}</p>}
    </div>
  );
}

/** Shown in English on top when the visitor chose English: the dictionary has no English version yet. */
export const NO_EN_YET = "This dictionary is in Polish for now; the English version is coming.";

/** The site language stays as chosen; only this page says it is Polish-only (until the EN version). */
export function NoEnglishYet() {
  const [lang] = useLang("pl");
  if (lang !== "en") return null;
  return (
    <p className="slw-noen" lang="en" role="note">
      {NO_EN_YET}
    </p>
  );
}
