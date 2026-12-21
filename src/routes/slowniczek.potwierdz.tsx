import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import slwCss from "../slowniczek.css?url";
import { confirm } from "../content/slowniczek/pl";
import { confirmSlowniczekContact } from "../lib/slowniczek.functions";
import type { ConfirmError } from "../server/slowniczekSuggest.server";

/**
 * /slowniczek/potwierdz?t=<token>: the page behind the link in the thank-you mail (double opt-in).
 * Confirms only on a button click (POST): mail scanners open links. Not indexed.
 */
export const Route = createFileRoute("/slowniczek/potwierdz")({
  validateSearch: (s: Record<string, unknown>) => ({ t: typeof s.t === "string" ? s.t : "" }),
  head: () => ({
    meta: [
      { title: confirm.metaTitle },
      { name: "robots", content: "noindex, nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
    links: [{ rel: "stylesheet", href: slwCss }],
  }),
  component: ConfirmPage,
});

type Status = "idle" | "sending" | "done" | "error";

function ConfirmPage() {
  const { t } = Route.useSearch();
  const [status, setStatus] = useState<Status>(t ? "idle" : "error");
  const [error, setError] = useState<ConfirmError | "other">("invalid");

  async function onConfirm() {
    setStatus("sending");
    try {
      const r = await confirmSlowniczekContact({ data: { t } });
      if (r.ok) setStatus("done");
      else {
        setStatus("error");
        setError(r.error);
      }
    } catch (err) {
      console.error("[slowniczek] confirm failed", err);
      setStatus("error");
      setError("other");
    }
  }

  return (
    <main className="slw-page" lang="pl">
      <div className="slw-wrap slw-narrow">
        {status === "done" ? (
          <div className="slw-form slw-done" role="status">
            <h1 className="slw-h2">{confirm.doneTitle}</h1>
            <p>{confirm.doneText}</p>
          </div>
        ) : (
          <div className="slw-form">
            <h1 className="slw-h2">{confirm.title}</h1>
            <p>{confirm.text}</p>
            {t && (
              <button
                type="button"
                className="slw-btn"
                onClick={onConfirm}
                disabled={status === "sending"}
              >
                {status === "sending" ? confirm.sending : confirm.button}
              </button>
            )}
            {status === "error" && (
              <p className="slw-error" role="alert">
                {confirm.errors[error]}
              </p>
            )}
          </div>
        )}
        <p>
          <Link to="/slowniczek">{confirm.back}</Link>
        </p>
      </div>
    </main>
  );
}
