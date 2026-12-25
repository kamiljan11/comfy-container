import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useDict } from "./useDict";
import { useScriptReady } from "../../hooks/useScriptReady";
import { suggestSlowniczekWord } from "../../lib/slowniczek.functions";
import type { SuggestError, SuggestKind } from "../../server/slowniczekSuggest.server";

type Status = "idle" | "sending" | "sent" | "error";
type FormError = SuggestError | "offline" | "other";
type Done = "email" | "no-email" | "mail-failed";

// Errors that belong to one field: shown under it, the field gets focus and aria-invalid.
const FIELD_OF: Partial<Record<FormError, string>> = {
  "bad-word": "slw-word",
  "bad-email": "slw-email",
  "no-consent": "slw-consent",
};

// The button leaves the DOM on success: move keyboard focus to the message instead.
const focusOnMount = (el: HTMLDivElement | null) => el?.focus();

/** "Współtwórz słowniczek": suggest a word or report an error; optional e-mail needs the consent. */
export function SuggestForm({
  kind: initialKind,
  word: initialWord,
}: {
  kind: SuggestKind;
  word: string;
}) {
  const { form, consentText: CONSENT_TEXT, lang } = useDict().t;
  // The e-mail and its consent are asked for in Polish only: the server stores one consent version
  // (the Polish text) and sends a Polish confirmation mail, so a consent ticked under a translation
  // would not say which wording the person saw (docs/quality/BACKLOG.md › /slowniczek EN).
  const withEmail = lang === "pl";
  const ready = useScriptReady();
  const [kind, setKind] = useState<SuggestKind>(initialKind);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<FormError | "">("");
  const [done, setDone] = useState<Done>("no-email");

  // after a field error, move focus to that field so keyboard and screen-reader users land on it
  useEffect(() => {
    if (!error) return;
    // a field error -> that field; any other error (offline, server) -> the message under the button
    document.getElementById(FIELD_OF[error] ?? "slw-form-error")?.focus();
  }, [error]);

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = ev.currentTarget;
    const data = new FormData(f);
    setError("");
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setStatus("error");
      setError("offline");
      return;
    }
    setStatus("sending");
    try {
      const r = await suggestSlowniczekWord({
        data: {
          kind,
          word: String(data.get("word") || ""),
          context: String(data.get("context") || ""),
          email: String(data.get("email") || ""),
          consent: data.get("consent") ? "on" : "",
          hp: String(data.get("website") || ""),
        },
      });
      if (r.ok) {
        setDone(r.thanksFailed ? "mail-failed" : r.confirmSent ? "email" : "no-email");
        setStatus("sent");
        f.reset();
        setEmail("");
      } else {
        setStatus("error");
        setError(r.error);
      }
    } catch (err) {
      console.error("[slowniczek] suggestion submit failed", err);
      setStatus("error");
      setError("other");
    }
  }

  if (status === "sent") {
    return (
      <div className="slw-form slw-done" role="status" tabIndex={-1} ref={focusOnMount}>
        <h3>{form.doneTitle}</h3>
        <p>
          {done === "email"
            ? form.doneEmail
            : done === "mail-failed"
              ? form.doneMailFailed
              : form.doneNoEmail}
        </p>
        <button type="button" className="slw-btn slw-btn-2" onClick={() => setStatus("idle")}>
          {form.again}
        </button>
      </div>
    );
  }

  const fieldId = error ? FIELD_OF[error] : undefined;
  const errIdFor = (id: string) => `${id}-error`;
  // aria props for a field: its own hint (if any) plus the error message when the error is about it
  const describe = (id: string, hint?: string) => {
    const ids = [hint, fieldId === id ? errIdFor(id) : undefined].filter(Boolean).join(" ");
    return {
      ...(ids ? { "aria-describedby": ids } : {}),
      ...(fieldId === id ? { "aria-invalid": true } : {}),
    };
  };
  const fieldError = (id: string) =>
    status === "error" && error && fieldId === id ? (
      <p id={errIdFor(id)} className="slw-error slw-field-error" role="alert">
        {form.errors[error]}
      </p>
    ) : null;

  return (
    <form className="slw-form" method="post" onSubmit={onSubmit} noValidate>
      <fieldset className="slw-kind">
        <legend>{form.kindLabel}</legend>
        {(Object.keys(form.kinds) as SuggestKind[]).map((k) => (
          <label key={k} className="slw-chip">
            <input
              type="radio"
              name="kind"
              value={k}
              checked={kind === k}
              onChange={() => setKind(k)}
            />
            <span>{form.kinds[k]}</span>
          </label>
        ))}
      </fieldset>
      <label className="slw-field">
        <span>{form.wordLabel[kind]}</span>
        <input
          id="slw-word"
          name="word"
          type="text"
          required
          maxLength={60}
          defaultValue={initialWord}
          autoComplete="off"
          {...describe("slw-word")}
        />
      </label>
      {fieldError("slw-word")}
      <label className="slw-field">
        <span>{form.contextLabel[kind]}</span>
        <textarea id="slw-context" name="context" maxLength={500} rows={3} />
      </label>
      {withEmail && (
        <>
          <label className="slw-field">
            <span>{form.emailLabel}</span>
            <input
              id="slw-email"
              name="email"
              type="email"
              maxLength={254}
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              {...describe("slw-email", "slw-email-hint")}
            />
          </label>
          {fieldError("slw-email")}
          <small id="slw-email-hint" className="slw-hint">
            {form.emailHint}
          </small>
          <label className="slw-consent">
            <input
              id="slw-consent"
              name="consent"
              type="checkbox"
              required={email.trim() !== ""}
              {...describe("slw-consent")}
            />
            <span>{CONSENT_TEXT}</span>
          </label>
          {fieldError("slw-consent")}
        </>
      )}
      {/* honeypot: hidden from people and screen readers, bots fill it */}
      <div className="slw-hp" aria-hidden="true">
        <label>
          {form.hpLabel}
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button type="submit" className="slw-btn" disabled={!ready || status === "sending"}>
        {status === "sending" ? form.sending : form.submit[kind]}
      </button>
      <small className="slw-hint">
        {form.note} <Link to="/polityka-prywatnosci">{form.privacy}</Link>
      </small>
      {status === "error" && error && !fieldId && (
        <p id="slw-form-error" className="slw-error" role="alert" tabIndex={-1}>
          {form.errors[error]}
        </p>
      )}
    </form>
  );
}
