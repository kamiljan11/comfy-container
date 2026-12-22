import { useState } from "react";
import { Link } from "@tanstack/react-router";
import type { ConfirmError, ConfirmResult } from "../../server/slowniczekSuggest.server";

export type SignedLinkTexts = {
  title: string;
  text: string;
  button: string;
  sending: string;
  doneTitle: string;
  doneText: string;
  back: string;
  errors: Record<ConfirmError | "other", string>;
};

type Status = "idle" | "sending" | "done" | "error";

/**
 * A page behind a signed link from a mail (/slowniczek/potwierdz for the person, /slowniczek/dodaj
 * for Kamil). Acts only on a button click (POST): mail scanners open links.
 */
export function SignedLinkPage({
  t,
  texts,
  lang = "pl",
  action,
}: {
  t: string;
  texts: SignedLinkTexts;
  lang?: "pl" | "en";
  action: (t: string) => Promise<ConfirmResult>;
}) {
  const [status, setStatus] = useState<Status>(t ? "idle" : "error");
  const [error, setError] = useState<ConfirmError | "other">("invalid");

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

  return (
    <main className="slw-page" lang={lang}>
      <div className="slw-wrap slw-narrow">
        {status === "done" ? (
          <div className="slw-form slw-done" role="status">
            <h1 className="slw-h2">{texts.doneTitle}</h1>
            <p>{texts.doneText}</p>
          </div>
        ) : (
          <div className="slw-form">
            <h1 className="slw-h2">{texts.title}</h1>
            <p>{texts.text}</p>
            {t && (
              <button
                type="button"
                className="slw-btn"
                onClick={onClick}
                disabled={status === "sending"}
              >
                {status === "sending" ? texts.sending : texts.button}
              </button>
            )}
            {status === "error" && (
              <p className="slw-error" role="alert">
                {texts.errors[error]}
              </p>
            )}
          </div>
        )}
        <p>
          <Link to="/slowniczek">{texts.back}</Link>
        </p>
      </div>
    </main>
  );
}
