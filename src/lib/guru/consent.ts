import { useSyncExternalStore } from "react";

/**
 * The reader's yes to sending questions to the AI model. Questions to the guru can tell something about
 * faith or health, and for such data the law wants an explicit consent (Art. 9(2)(a) GDPR, ADR 0020).
 * Only the yes is kept, only in this browser; the server hears it with every question and answers none
 * without it. Taking it back is one click too.
 */
export const CONSENT_KEY = "kj-guru-consent";
/** Of the words the reader agreed to (GURU_COPY.*.consent). Changed words = a new number = asked again. */
export const CONSENT_WORDS = "1";

let given: boolean | undefined;
const listeners = new Set<() => void>();

export function hasConsent(): boolean {
  if (given === undefined) {
    try {
      given = localStorage.getItem(CONSENT_KEY) === CONSENT_WORDS;
    } catch {
      given = false; // blocked storage: asked once per open page
    }
  }
  return given;
}

export function setConsent(yes: boolean): void {
  given = yes;
  try {
    if (yes) localStorage.setItem(CONSENT_KEY, CONSENT_WORDS);
    else localStorage.removeItem(CONSENT_KEY);
  } catch (err) {
    console.warn("[guru] the consent holds only for this page", err);
  }
  listeners.forEach((tell) => tell());
}

/** For tests: as after a reload. */
export const forgetConsentInMemory = (): void => {
  given = undefined;
};

export const useConsent = (): boolean =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      return () => listeners.delete(tell);
    },
    hasConsent,
    () => false,
  );
