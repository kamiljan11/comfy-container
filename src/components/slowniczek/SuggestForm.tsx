import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CONSENT_TEXT, form } from "../../content/slowniczek/pl";
import { suggestSlowniczekWord } from "../../lib/slowniczek.functions";
import type { SuggestError, SuggestKind } from "../../server/slowniczekSuggest.server";

type Status = "idle" | "sending" | "sent" | "error";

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
  const [kind, setKind] = useState<SuggestKind>(initialKind);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<SuggestError | "other" | "">("");
  const [withEmail, setWithEmail] = useState(false);

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = ev.currentTarget;
    const data = new FormData(f);
    setStatus("sending");
    setError("");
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
        setWithEmail(r.confirmSent);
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
        <p>{withEmail ? form.doneEmail : form.doneNoEmail}</p>
        <button type="button" className="slw-btn slw-btn-2" onClick={() => setStatus("idle")}>
          {form.again}
        </button>
      </div>
    );
  }

  const errId = "slw-form-error";
  const fieldErr = (codes: string[]) =>
    codes.includes(error) ? { "aria-invalid": true, "aria-describedby": errId } : {};

  return (
    <form className="slw-form" onSubmit={onSubmit} noValidate>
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
          {...fieldErr(["bad-word"])}
        />
      </label>
      <label className="slw-field">
        <span>{form.contextLabel[kind]}</span>
        <textarea id="slw-context" name="context" maxLength={500} rows={3} />
      </label>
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
          aria-describedby="slw-email-hint"
          {...fieldErr(["bad-email"])}
        />
      </label>
      <p id="slw-email-hint" className="slw-hint">
        {form.emailHint}
      </p>
      <label className="slw-consent">
        <input
          id="slw-consent"
          name="consent"
          type="checkbox"
          required={email.trim() !== ""}
          {...fieldErr(["no-consent"])}
        />
        <span>{CONSENT_TEXT}</span>
      </label>
      {/* honeypot: hidden from people and screen readers, bots fill it */}
      <div className="slw-hp" aria-hidden="true">
        <label>
          Strona www
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button type="submit" className="slw-btn" disabled={status === "sending"}>
        {status === "sending" ? form.sending : form.submit[kind]}
      </button>
      <p className="slw-hint">
        {form.note} <Link to="/polityka-prywatnosci">{form.privacy}</Link>
      </p>
      {status === "error" && error && (
        <p id={errId} className="slw-error" role="alert">
          {form.errors[error]}
        </p>
      )}
    </form>
  );
}
