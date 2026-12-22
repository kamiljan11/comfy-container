import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { g as Route$6, u as useLang, h as getArea, A as AREAS } from "./router-CqAZIbAQ.mjs";
import { S as ServicePageBody } from "./ServicePageBody-CpC1JOT2.mjs";
import "./index.mjs";
import "../_libs/tanstack__react-router.mjs";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "node:stream";
import "../_libs/isbot.mjs";
import "../_libs/radix-ui__react-dialog.mjs";
import "../_libs/radix-ui__primitive.mjs";
import "../_libs/radix-ui__react-compose-refs.mjs";
import "../_libs/radix-ui__react-context.mjs";
import "../_libs/radix-ui__react-id.mjs";
import "../_libs/@radix-ui/react-use-layout-effect+[...].mjs";
import "../_libs/@radix-ui/react-use-controllable-state+[...].mjs";
import "../_libs/@radix-ui/react-dismissable-layer+[...].mjs";
import "../_libs/radix-ui__react-primitive.mjs";
import "../_libs/radix-ui__react-slot.mjs";
import "../_libs/@radix-ui/react-use-callback-ref+[...].mjs";
import "../_libs/@radix-ui/react-use-escape-keydown+[...].mjs";
import "../_libs/radix-ui__react-focus-scope.mjs";
import "../_libs/radix-ui__react-portal.mjs";
import "../_libs/radix-ui__react-presence.mjs";
import "../_libs/radix-ui__react-focus-guards.mjs";
import "../_libs/react-remove-scroll.mjs";
import "tslib";
import "../_libs/react-remove-scroll-bar.mjs";
import "../_libs/react-style-singleton.mjs";
import "../_libs/get-nonce.mjs";
import "../_libs/use-sidecar.mjs";
import "../_libs/use-callback-ref.mjs";
import "../_libs/aria-hidden.mjs";
import "../_libs/clsx.mjs";
import "../_libs/tailwind-merge.mjs";
import "../_libs/cmdk.mjs";
import "./pl-C9l1_hg0.mjs";
import "./pl-CnXJZMxx.mjs";
import "../_libs/lucide-react.mjs";
import "../_libs/zod.mjs";
import "./ConsultForm-BCmK23_O.mjs";
import "./lead.functions-DlCOXqAM.mjs";
import "./createSsrRpc-CHXKE3FY.mjs";
import "./leadInput-rydJx54J.mjs";
import "./caseStudyHash-DLCl2q8v.mjs";
import "node:async_hooks";
import "../_libs/h3-v2.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
const MORE = {
  en: "Other areas",
  pl: "Inne obszary"
};
function AreaPage() {
  const {
    slug
  } = Route$6.useLoaderData();
  const [lang] = useLang("pl");
  const a = getArea(lang, slug);
  if (!a) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ServicePageBody, { s: a, lang, others: AREAS[lang].filter((x) => x.slug !== slug), othersTitle: MORE[lang], othersTo: "/obszary/$slug" });
}
export {
  AreaPage as component
};
