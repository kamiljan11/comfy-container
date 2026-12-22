import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { G as confirm, j as freeStart } from "./pl-C9l1_hg0.mjs";
import { c as confirmCourseWaitlist, a as confirmErrorText } from "./waitlistErrors-BpB7JE9-.mjs";
import { e as Route$8 } from "./router-CqAZIbAQ.mjs";
import "./index.mjs";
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
import "./createSsrRpc-CHXKE3FY.mjs";
import "./waitlistInput-D865ftYs.mjs";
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
import "./pl-CnXJZMxx.mjs";
import "../_libs/lucide-react.mjs";
import "../_libs/zod.mjs";
import "node:async_hooks";
import "../_libs/h3-v2.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
function ConfirmPage() {
  const {
    t
  } = Route$8.useSearch();
  const [status, setStatus] = reactExports.useState(t ? "idle" : "error");
  const [error, setError] = reactExports.useState(t ? "" : confirm.errors.invalid);
  async function onConfirm() {
    setStatus("sending");
    setError("");
    try {
      const r = await confirmCourseWaitlist({
        data: {
          t
        }
      });
      if (r.ok) setStatus("done");
      else {
        setStatus("error");
        setError(confirmErrorText(r.error));
      }
    } catch (err) {
      console.error("[kurs] waitlist confirm failed", err);
      setStatus("error");
      setError(confirm.errors.other);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "kurs-page kurs-confirm", lang: "pl", children: /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "kurs-section", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-wrap kurs-narrow", children: [
    status === "done" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-form-done", role: "status", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "kurs-h2", children: confirm.doneTitle }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: confirm.doneText }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { children: freeStart.links.map((l) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: l.href, children: l.label }) }, l.href)) })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-form", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "kurs-h2", children: confirm.title }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: confirm.text }),
      t && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "kurs-btn", onClick: onConfirm, disabled: status === "sending", children: status === "sending" ? confirm.sending : confirm.button }),
      status === "error" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-form-error", role: "alert", children: error })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-confirm-back", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/kurs", className: "kurs-link", children: confirm.back }) })
  ] }) }) });
}
export {
  ConfirmPage as component
};
