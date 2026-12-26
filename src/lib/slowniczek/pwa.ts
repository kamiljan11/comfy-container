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
  return [SW_SCOPE, `${SW_SCOPE}/mapa`, ...pages];
}

/** Shared with the books (ADR 0027). */
export { installMode, isIos, type InstallMode } from "../pwa/install";
