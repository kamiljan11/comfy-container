import { confirm, signup } from "../../content/kurs/pl";

/** Maps a waitlist server error code to the message the visitor sees. Pure. */
export function waitlistErrorText(code: string): string {
  if (code === "bad-email") return signup.errors["bad-email"];
  if (code === "bad-goal") return signup.errors["bad-goal"];
  if (code === "rate-limited") return signup.errors["rate-limited"];
  return signup.errors.other;
}

/** Maps a confirmation error code to the message on /kurs/potwierdz. Pure. */
export function confirmErrorText(code: string): string {
  if (code === "invalid") return confirm.errors.invalid;
  if (code === "expired") return confirm.errors.expired;
  if (code === "rate-limited") return confirm.errors["rate-limited"];
  return confirm.errors.other;
}
