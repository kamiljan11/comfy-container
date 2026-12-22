import { c as createSsrRpc } from "./createSsrRpc-CHXKE3FY.mjs";
import { c as createServerFn } from "./index.mjs";
import { t as toLeadInput } from "./leadInput-rydJx54J.mjs";
const submitLead = createServerFn({
  method: "POST"
}).inputValidator(toLeadInput).handler(createSsrRpc("272fe2af866bb262b95ed7b2753b6075302c7aea2b4b54d8a73862f90bab44ba"));
export {
  submitLead as s
};
