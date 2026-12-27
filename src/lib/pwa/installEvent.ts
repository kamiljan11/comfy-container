import { installMode, isIos, type InstallMode } from "./install";

/** The browser's install event (Chrome, Edge, Android); not in the DOM typings. */
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

// The event can fire before React mounts, so it is caught at module load and kept here. It belongs to the
// manifest of the page it came to: the site has two apps, and one must not install the other.
let deferred: { event: InstallEvent; app: string } | null = null;
const installed = new Set<string>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

const appHere = () =>
  document.querySelector('link[rel="manifest"]')?.getAttribute("href") ?? "none";

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // keep it for our button instead of the browser's mini bar
    deferred = { event: e as InstallEvent, app: appHere() };
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installed.add(deferred?.app ?? appHere());
    deferred = null;
    notify();
  });
}

/** Opened from its icon, without the bars of a browser. */
export const isStandalone = (): boolean =>
  window.matchMedia?.("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** The app of this page was installed while the page was open. */
export const justInstalled = (): boolean => installed.has(appHere());

export function currentInstallMode(): InstallMode {
  if (typeof window === "undefined") return "none";
  const nav = navigator;
  return installMode({
    standalone: justInstalled() || isStandalone(),
    hasPrompt: deferred?.app === appHere(),
    ios: isIos(nav.userAgent, nav.platform, nav.maxTouchPoints),
  });
}

export function onInstallChange(l: () => void): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Opens the browser's dialog. It fires its event only once: accepted -> nothing left to install, refused ->
 *  the page has no prompt any more. `who` goes in front of a warning in the console. */
export async function promptInstall(who: string): Promise<void> {
  const kept = deferred;
  if (!kept) return;
  try {
    await kept.event.prompt();
    if ((await kept.event.userChoice).outcome === "accepted") installed.add(kept.app);
  } catch (err) {
    console.warn("[%s] install prompt failed", who, err);
  }
  deferred = null;
  notify();
}
