import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import kursCss from "../kurs.css?url";
import { confirm, freeStart } from "../content/kurs/pl";
import { confirmErrorText } from "../components/kurs/waitlistErrors";
import { confirmCourseWaitlist } from "../lib/waitlist.functions";

/**
 * /kurs/potwierdz?t=<token>: the page behind the link in the waitlist email (double opt-in).
 * Confirms only on a button click (POST): mail scanners open links, and a GET that confirmed would
 * put people on the list without them. Not indexed. Same light template as /kurs.
 */
export const Route = createFileRoute("/kurs_/potwierdz")({
  validateSearch: (s: Record<string, unknown>) => ({
    t: typeof s.t === "string" ? s.t : "",
  }),
  head: () => ({
    meta: [
      { title: "Potwierdź zapis | Kurs Claude | Kamil Jan" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
    links: [{ rel: "stylesheet", href: kursCss }],
  }),
  component: ConfirmPage,
});

type Status = "idle" | "sending" | "done" | "error";

function ConfirmPage() {
  const { t } = Route.useSearch();
  const [status, setStatus] = useState<Status>(t ? "idle" : "error");
  const [error, setError] = useState(t ? "" : confirm.errors.invalid);

  async function onConfirm() {
    setStatus("sending");
    setError("");
    try {
      const r = await confirmCourseWaitlist({ data: { t } });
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

  return (
    <main className="kurs-page kurs-confirm" lang="pl">
      <section className="kurs-section">
        <div className="kurs-wrap kurs-narrow">
          {status === "done" ? (
            <div className="kurs-form-done" role="status">
              <h1 className="kurs-h2">{confirm.doneTitle}</h1>
              <p>{confirm.doneText}</p>
              <ul>
                {freeStart.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="kurs-form">
              <h1 className="kurs-h2">{confirm.title}</h1>
              <p>{confirm.text}</p>
              {t && (
                <button
                  type="button"
                  className="kurs-btn"
                  onClick={onConfirm}
                  disabled={status === "sending"}
                >
                  {status === "sending" ? confirm.sending : confirm.button}
                </button>
              )}
              {status === "error" && (
                <p className="kurs-form-error" role="alert">
                  {error}
                </p>
              )}
            </div>
          )}
          <p className="kurs-confirm-back">
            <Link to="/kurs" className="kurs-link">
              {confirm.back}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
