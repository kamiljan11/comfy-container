import { type Msg } from "./chat";

/**
 * The conversation lives only in the browser, in sessionStorage, and is gone with the tab; the
 * privacy policy says so. Storage can be missing, full or forbidden: then the chat just forgets.
 */
const STORE_KEY = "kb_chat_v3";
/** The words beside a round button: that of the chat, and that of the guru on the pages of the books. */
export const NUDGE_KEYS = { chat: "kb_nudge_seen_v1", guru: "kj-guru-hint" } as const;
export type Nudge = keyof typeof NUDGE_KEYS;

/** The saved conversation, or null when there is none worth showing (a greeting alone is not). */
export function loadChat(): Msg[] | null {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(STORE_KEY) ?? "null");
    if (!Array.isArray(saved) || saved.length < 2) return null;
    // already read once: it must not type itself out again
    return (saved as Msg[]).map((m) => ({ ...m, typed: true }));
  } catch {
    return null;
  }
}

export function saveChat(msgs: Msg[]): void {
  if (msgs.length < 2) return;
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(msgs));
  } catch {
    /* see above */
  }
}

/** Whether the bubble next to the button was already seen in this tab. */
export function nudgeSeen(of: Nudge = "chat"): boolean {
  try {
    return sessionStorage.getItem(NUDGE_KEYS[of]) === "1";
  } catch {
    return false;
  }
}

export function markNudgeSeen(of: Nudge = "chat"): void {
  try {
    sessionStorage.setItem(NUDGE_KEYS[of], "1");
  } catch {
    /* see above */
  }
}
