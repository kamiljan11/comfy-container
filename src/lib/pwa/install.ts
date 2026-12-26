/** Installing a part of this site as an app: the dictionary (ADR 0013) and the books (ADR 0027). Pure. */

/** What the install button does: the browser's own dialog, Safari's steps, menu steps, or nothing. */
export type InstallMode = "prompt" | "ios" | "menu" | "none";

/** iPhone or iPad (iPadOS reports a Mac with a touch screen). Pure. */
export function isIos(userAgent: string, platform: string, maxTouchPoints: number): boolean {
  return /iPad|iPhone|iPod/.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1);
}

/**
 * Opened from its icon -> nothing; the browser offered an install event (Android, Chrome, Edge) ->
 * its dialog; iPhone/iPad Safari has no install API -> the Share steps; anything else -> the steps
 * through the browser's menu. Firefox has no install event, and Chrome holds it back after a refusal
 * or when the app is already installed. Pure.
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

/** Whose steps an iPhone needs. A page inside another app (Facebook, Instagram and the like) has no way to the
 *  Home Screen, so it gets none. Pure. */
export function iosBrowser(userAgent: string): "safari" | "chrome" | "none" {
  if (
    /FBAN|FBAV|FB_IAB|Instagram|Line\/|LinkedInApp|Snapchat|musical_ly|BytedanceWebview/.test(
      userAgent,
    )
  )
    return "none";
  return /CriOS/.test(userAgent) ? "chrome" : "safari";
}
