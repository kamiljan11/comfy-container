import { c as createSsrRpc } from "./createSsrRpc-CHXKE3FY.mjs";
import { c as createServerFn } from "./index.mjs";
import { a as toConfirmInput, t as toWaitlistInput } from "./waitlistInput-D865ftYs.mjs";
import { G as confirm, B as signup } from "./pl-C9l1_hg0.mjs";
const joinCourseWaitlist = createServerFn({
  method: "POST"
}).inputValidator(toWaitlistInput).handler(createSsrRpc("565cdd4384d1f562c39b95d9c9c924d0702e953debe3990de0b802c467ae9136"));
const confirmCourseWaitlist = createServerFn({
  method: "POST"
}).inputValidator(toConfirmInput).handler(createSsrRpc("a1f9cd7b4b16d3ededbe4cead7523f0fe01d92fcd861c0a16a3b922c04838ee6"));
function waitlistErrorText(code) {
  if (code === "bad-email") return signup.errors["bad-email"];
  if (code === "bad-goal") return signup.errors["bad-goal"];
  if (code === "rate-limited") return signup.errors["rate-limited"];
  return signup.errors.other;
}
function confirmErrorText(code) {
  if (code === "invalid") return confirm.errors.invalid;
  if (code === "expired") return confirm.errors.expired;
  if (code === "rate-limited") return confirm.errors["rate-limited"];
  return confirm.errors.other;
}
export {
  confirmErrorText as a,
  confirmCourseWaitlist as c,
  joinCourseWaitlist as j,
  waitlistErrorText as w
};
