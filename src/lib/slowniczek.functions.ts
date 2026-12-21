import { createServerFn } from "@tanstack/react-start";
import {
  approveSuggestion,
  confirmSuggestion,
  suggestWord,
  type ConfirmResult,
  type SuggestResult,
} from "../server/slowniczekSuggest.server";
import { toConfirmInput } from "./waitlistInput";
import { toSuggestInput } from "./slowniczek/suggestInput";

/** Server function behind the "Współtwórz słowniczek" form; sending stays server-only (Resend key). */
export const suggestSlowniczekWord = createServerFn({ method: "POST" })
  .inputValidator(toSuggestInput)
  .handler(async ({ data }): Promise<SuggestResult> => suggestWord(data));

/** Server function behind "Potwierdzam" on /slowniczek/potwierdz: POST on a click, never on load. */
export const confirmSlowniczekContact = createServerFn({ method: "POST" })
  .inputValidator(toConfirmInput)
  .handler(async ({ data }): Promise<ConfirmResult> => confirmSuggestion(data.t));

/** Server function behind "Dodaj do listy" on /slowniczek/dodaj (Kamil's link): POST on a click. */
export const approveSlowniczekContact = createServerFn({ method: "POST" })
  .inputValidator(toConfirmInput)
  .handler(async ({ data }): Promise<ConfirmResult> => approveSuggestion(data.t));
