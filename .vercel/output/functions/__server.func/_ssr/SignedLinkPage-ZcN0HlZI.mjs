import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
function SignedLinkPage({
  t,
  texts,
  action
}) {
  const [status, setStatus] = reactExports.useState(t ? "idle" : "error");
  const [error, setError] = reactExports.useState("invalid");
  async function onClick() {
    setStatus("sending");
    try {
      const r = await action(t);
      if (r.ok) setStatus("done");
      else {
        setStatus("error");
        setError(r.error);
      }
    } catch (err) {
      console.error("[slowniczek] signed link action failed", err);
      setStatus("error");
      setError("other");
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "slw-page", lang: "pl", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-wrap slw-narrow", children: [
    status === "done" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-form slw-done", role: "status", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "slw-h2", children: texts.doneTitle }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: texts.doneText })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "slw-form", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "slw-h2", children: texts.title }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: texts.text }),
      t && /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          className: "slw-btn",
          onClick,
          disabled: status === "sending",
          children: status === "sending" ? texts.sending : texts.button
        }
      ),
      status === "error" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "slw-error", role: "alert", children: texts.errors[error] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/slowniczek", children: texts.back }) })
  ] }) });
}
export {
  SignedLinkPage as S
};
