/** Constants and pure helpers of the /slowniczek PWA (ADR 0013). */

export const SW_URL = "/slowniczek-sw.js";
export const SW_SCOPE = "/slowniczek";
/**
 * Above this many entries only the visited pages are kept, not all of them up front. An entry page is
 * ~20 KB of HTML (assets are shared), so 800 pages is ~16 MB on the phone (2026-12-22: 388 entries).
 */
export const PRECACHE_MAX = 800;
export const PAPER = "#f3ead3";

export const pwaHead = {
  meta: [
    { name: "theme-color", content: PAPER },
    { name: "apple-mobile-web-app-title", content: "Słowniczek" },
    { name: "apple-mobile-web-app-capable", content: "yes" },
  ],
  links: [{ rel: "manifest", href: "/slowniczek.webmanifest" }],
};

/** Pages the worker keeps for offline reading. Pure. */
export function precacheUrls(slugs: readonly string[]): string[] {
  const pages = slugs.length <= PRECACHE_MAX ? slugs.map((s) => `${SW_SCOPE}/${s}`) : [];
  return [SW_SCOPE, `${SW_SCOPE}/spis`, `${SW_SCOPE}/mapa`, ...pages];
}

/** What the install button does: the browser's own dialog, Safari's steps, menu steps, or nothing. */
export type InstallMode = "prompt" | "ios" | "menu" | "none";

/** iPhone or iPad (iPadOS reports a Mac with a touch screen). Pure. */
export function isIos(userAgent: string, platform: string, maxTouchPoints: number): boolean {
  return /iPad|iPhone|iPod/.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1);
}

/**
 * Opened from its icon -> nothing; the browser offered an install event (Android, Chrome, Edge) ->
 * its dialog; iPhone/iPad Safari has no install API -> the Share steps; anything else -> the steps
 * through the browser's menu. The button never just disappears: Firefox has no install event, and
 * Chrome holds it back after a refusal or when the app is already installed. Pure.
 */
export function installMode(env: {
  standalone: boolean;
  hasPrompt: boolean;
  ios: boolean;
}): InstallMode {
  if (env.standalone) return "none";
  if (env.hasPrompt) return "prompt";
  return env.ios ? "ios" : "menu";
}
