import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { s as submitLead } from "./lead.functions-DlCOXqAM.mjs";
function consultMessage(input) {
  const company = input.company.trim();
  const source = input.source ?? "/kontakt";
  const head = input.lang === "pl" ? `Bezpłatna konsultacja: formularz ${source}` : `Free consultation: ${source} form`;
  const companyLine = company ? `${input.lang === "pl" ? "Firma" : "Company"}: ${company}` : "";
  return [head, companyLine, "", input.message.trim()].filter((l, i) => i !== 1 || l).join("\n");
}
const COPY = {
  pl: {
    name: "Imię i nazwisko",
    email: "E-mail",
    company: "Firma (opcjonalnie)",
    message: "Jaki proces chcesz pokazać?",
    messageHint: "2–3 zdania wystarczą. Odpiszę w ciągu jednego dnia roboczego z propozycją terminu.",
    send: "Wyślij zgłoszenie",
    sending: "Wysyłam…",
    sent: "Dziękuję, zgłoszenie dotarło",
    sentBody: "Odpiszę na podany e-mail z propozycją terminu.",
    failed: "Nie udało się wysłać formularza. Napisz proszę bezpośrednio:",
    unconfigured: "Formularz chwilowo nie działa. Napisz proszę bezpośrednio:",
    limited: "Za dużo zgłoszeń z tego adresu w krótkim czasie. Spróbuj za kilka minut albo napisz:",
    or: "albo napisz na",
    privacy: "Administratorem danych jest Kamil Jan Włodarczyk. Dane z formularza służą tylko do odpowiedzi na zgłoszenie.",
    privacyLink: "Polityka prywatności"
  },
  en: {
    name: "Name",
    email: "Email",
    company: "Company (optional)",
    message: "Which process do you want to show me?",
    messageHint: "Two or three sentences are enough. I reply within one working day with a proposed time.",
    send: "Send request",
    sending: "Sending…",
    sent: "Thank you, your request arrived",
    sentBody: "I will reply to the email you gave with a proposed time.",
    failed: "The form could not be sent. Please write directly:",
    unconfigured: "The form is unavailable right now. Please write directly:",
    limited: "Too many requests from this address in a short time. Try again in a few minutes or write to:",
    or: "or write to",
    privacy: "Your data is controlled by Kamil Jan Włodarczyk and used only to reply to your request.",
    privacyLink: "Privacy policy"
  }
};
function ConsultForm({ lang, source, idPrefix }) {
  const c = COPY[lang];
  const [status, setStatus] = reactExports.useState({ state: "idle" });
  const hintId = `${idPrefix}-hint`;
  const onSubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const field = (k) => String(f.get(k) ?? "");
    setStatus({ state: "sending" });
    try {
      const res = await submitLead({
        data: {
          name: field("name"),
          email: field("email"),
          message: consultMessage({
            company: field("company"),
            message: field("message"),
            lang,
            source
          }),
          transcript: [],
          source,
          hp: field("website")
        }
      });
      if (res.ok) {
        setStatus({ state: "sent" });
      } else {
        console.error("[consult-form] lead rejected", { source, reason: res.error });
        setStatus({ state: "error", reason: res.error });
      }
    } catch (err) {
      console.error("[consult-form] lead request failed", { source }, err);
      setStatus({ state: "error", reason: "network" });
    }
  };
  if (status.state === "sent") {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kontakt-done", role: "status", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: c.sent }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: c.sentBody })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "kontakt-form", onSubmit, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: c.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name: "name", required: true, maxLength: 120, autoComplete: "name" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: c.email }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name: "email", type: "email", required: true, maxLength: 160, autoComplete: "email" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: c.company }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name: "company", maxLength: 120, autoComplete: "organization" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: c.message }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "textarea",
          {
            name: "message",
            required: true,
            minLength: 10,
            maxLength: 3500,
            rows: 5,
            "aria-describedby": hintId
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("small", { id: hintId, children: c.messageHint })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          className: "kontakt-hp",
          name: "website",
          tabIndex: -1,
          autoComplete: "off",
          "aria-hidden": "true"
        }
      ),
      status.state === "error" && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kontakt-error", role: "alert", children: [
        status.reason === "unconfigured" ? c.unconfigured : status.reason === "rate-limited" ? c.limited : c.failed,
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "mailto:hello@kamiljan.com", children: "hello@kamiljan.com" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kontakt-privacy", children: [
        c.privacy,
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/polityka-prywatnosci", target: "_blank", rel: "noreferrer", children: c.privacyLink })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "submit",
          className: "btn-primary kontakt-send",
          disabled: status.state === "sending",
          children: status.state === "sending" ? c.sending : c.send
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kontakt-alt", children: [
      c.or,
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "mailto:hello@kamiljan.com", children: "hello@kamiljan.com" }),
      " ·",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "https://linkedin.com/in/kamiljan11", target: "_blank", rel: "noreferrer", children: "LinkedIn" })
    ] })
  ] });
}
export {
  ConsultForm as C
};
