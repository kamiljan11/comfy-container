import { createServerFn } from "@tanstack/react-start";
import {
  confirmWaitlist,
  joinWaitlist,
  type ConfirmResult,
  type WaitlistInput,
  type WaitlistResult,
} from "../server/waitlist.server";

/** Server function behind the /kurs signup form; the send stays server-only (Resend key). */
export const joinCourseWaitlist = createServerFn({ method: "POST" })
  .inputValidator((data: WaitlistInput) => ({
    email: typeof data?.email === "string" ? data.email : "",
    name: typeof data?.name === "string" ? data.name : "",
    goal: typeof data?.goal === "string" ? data.goal : "",
    level: typeof data?.level === "string" ? data.level : "",
    hp: typeof data?.hp === "string" ? data.hp : "",
  }))
  .handler(async ({ data }): Promise<WaitlistResult> => joinWaitlist(data));

/**
 * Server function behind the "Potwierdzam zapis" button on /kurs/potwierdz. POST on a click, never on
 * page load: mail scanners open every link in a message, and a GET that confirmed would sign people up.
 */
export const confirmCourseWaitlist = createServerFn({ method: "POST" })
  .inputValidator((data: { t?: string }) => ({
    t: typeof data?.t === "string" ? data.t.slice(0, 2200) : "",
  }))
  .handler(async ({ data }): Promise<ConfirmResult> => confirmWaitlist(data.t));
