import { c as createServerRpc } from "./createServerRpc-wV0Vk4NU.mjs";
import { c as createServerFn } from "./index.mjs";
import { s as sendLead } from "./lead.server-DIcIYY7I.mjs";
import { t as toLeadInput } from "./leadInput-rydJx54J.mjs";
import "../_libs/react.mjs";
import "node:async_hooks";
import "../_libs/h3-v2.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
import "node:stream";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/tanstack__react-router.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "../_libs/isbot.mjs";
import "../_libs/ai-sdk__anthropic.mjs";
import "../_libs/ai-sdk__provider.mjs";
import "../_libs/ai-sdk__provider-utils.mjs";
import "../_libs/eventsource-parser.mjs";
import "../_libs/zod.mjs";
import "../_libs/ai.mjs";
import "../_libs/ai-sdk__gateway.mjs";
import "../_libs/@vercel/oidc.mjs";
import "path";
import "fs";
import "os";
import "../_libs/opentelemetry__api.mjs";
const submitLead_createServerFn_handler = createServerRpc({
  id: "272fe2af866bb262b95ed7b2753b6075302c7aea2b4b54d8a73862f90bab44ba",
  name: "submitLead",
  filename: "src/lib/lead.functions.ts"
}, (opts) => submitLead.__executeServer(opts));
const submitLead = createServerFn({
  method: "POST"
}).inputValidator(toLeadInput).handler(submitLead_createServerFn_handler, async ({
  data
}) => sendLead(data));
export {
  submitLead_createServerFn_handler
};
