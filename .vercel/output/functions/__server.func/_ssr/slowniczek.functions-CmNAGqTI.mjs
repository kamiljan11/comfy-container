import { c as createSsrRpc } from "./createSsrRpc-CHXKE3FY.mjs";
import { c as createServerFn } from "./index.mjs";
import { a as toConfirmInput } from "./waitlistInput-D865ftYs.mjs";
import { t as toSuggestInput } from "./suggestInput-DlsVewDv.mjs";
const suggestSlowniczekWord = createServerFn({
  method: "POST"
}).inputValidator(toSuggestInput).handler(createSsrRpc("d11768c725ec829b560535f9410038f1fbba260799d1af1de87b2759147f15dc"));
const confirmSlowniczekContact = createServerFn({
  method: "POST"
}).inputValidator(toConfirmInput).handler(createSsrRpc("c3c054e5d3ef05f397e1a076de845c10d93c871b62e5fc47a2402f74264ff48f"));
const approveSlowniczekContact = createServerFn({
  method: "POST"
}).inputValidator(toConfirmInput).handler(createSsrRpc("b642a133b7bb9762ff02faeb0a8aa33d9505add8880d34571a403391c9b04483"));
export {
  approveSlowniczekContact as a,
  confirmSlowniczekContact as c,
  suggestSlowniczekWord as s
};
