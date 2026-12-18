import { createServerFn } from "@tanstack/react-start";
import {
  confirmWaitlist,
  joinWaitlist,
  type ConfirmResult,
  type WaitlistResult,
} from "../server/waitlist.server";
import { toConfirmInput, toWaitlistInput } from "./waitlistInput";

/** Server function behind the /kurs signup form; the send stays server-only (Resend key). */
export const joinCourseWaitlist = createServerFn({ method: "POST" })
  .inputValidator(toWaitlistInput)
  .handler(async ({ data }): Promise<WaitlistResult> => joinWaitlist(data));

/**
 * Server function behind the "Potwierdzam zapis" button on /kurs/potwierdz. POST on a click, never on
 * page load: mail scanners open every link in a message, and a GET that confirmed would sign people up.
 */
export const confirmCourseWaitlist = createServerFn({ method: "POST" })
  .inputValidator(toConfirmInput)
  .handler(async ({ data }): Promise<ConfirmResult> => confirmWaitlist(data.t));
