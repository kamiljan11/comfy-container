import { useEffect, useState } from "react";

// The submit button leaves the DOM on success: move keyboard focus to the message instead.
const focusOnMount = (el: HTMLDivElement | null) => el?.focus();
import { Link } from "@tanstack/react-router";
import { useScriptReady } from "../../hooks/useScriptReady";
import { joinCourseWaitlist } from "../../lib/waitlist.functions";
import { CTA, filmTexts, signup } from "../../content/kurs/pl";
import { waitlistErrorText } from "./waitlistErrors";
import { RobotFigure } from "./RobotFigure";
import { GOALS, LEVELS } from "../../lib/waitlistOptions";

type Status = "idle" | "sending" | "sent" | "error";

/** What brings up the keyboard of a phone. */
const WRITTEN = 'input[type="text"], input[type="email"]';
/** Tells the page that somebody writes here: on a phone the robot steps out of the way (kurs.css). */
const markFilling = (at: Element | null, on: boolean) =>
  at?.closest(".kurs-page")?.toggleAttribute("data-filling", on);

export function WaitlistForm({ id, filmOut }: { id: string; filmOut: boolean }) {
  const ready = useScriptReady();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const errId = `${id}-error`;
  // the field that was written in leaves with the form, and says no goodbye
  useEffect(() => {
    if (status === "sent") markFilling(document.querySelector(".kurs-page"), false);
  }, [status]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError("");
    setErrorCode("");
    try {
      const r = await joinCourseWaitlist({
        data: {
          email: String(data.get("email") || ""),
          name: String(data.get("name") || ""),
          goal: String(data.get("goal") || ""),
          level: String(data.get("level") || ""),
          hp: String(data.get("website") || ""),
        },
      });
      if (r.ok) {
        setStatus("sent");
        form.reset();
      } else {
        setStatus("error");
        setError(waitlistErrorText(r.error));
        setErrorCode(r.error);
      }
    } catch (err) {
      console.error("[kurs] waitlist submit failed", err);
      setStatus("error");
      setError(signup.errors.other);
    }
  }

  if (status === "sent") {
    const { doneNext, doneLinks } = filmTexts(filmOut);
    return (
      <div className="kurs-form-done" role="status" tabIndex={-1} ref={focusOnMount}>
        <p className="kurs-form-done-title">{signup.done}</p>
        <p>{doneNext}</p>
        {doneLinks.length > 0 && (
          <ul>
            {doneLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <form
      className="kurs-form"
      method="post"
      onSubmit={onSubmit}
      onFocus={(e) => markFilling(e.currentTarget, e.target.matches(WRITTEN))}
      onBlur={(e) => markFilling(e.currentTarget, false)}
      aria-describedby={`${id}-note`}
    >
      <div className="kurs-form-row">
        <label className="kurs-field">
          <span>{signup.nameLabel}</span>
          <input name="name" type="text" autoComplete="given-name" maxLength={80} />
        </label>
        <label className="kurs-field">
          <span>{signup.emailLabel}</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            aria-invalid={errorCode === "bad-email" || undefined}
            aria-describedby={errorCode === "bad-email" ? errId : undefined}
          />
        </label>
      </div>
      <fieldset
        className="kurs-choice"
        aria-invalid={errorCode === "bad-goal" || undefined}
        aria-describedby={errorCode === "bad-goal" ? errId : undefined}
      >
        <legend>{signup.goalLabel}</legend>
        <div className="kurs-choice-grid">
          {Object.entries(GOALS).map(([value, label]) => (
            <label key={value} className="kurs-chip">
              <input type="radio" name="goal" value={value} required />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="kurs-choice">
        <legend>{signup.levelLabel}</legend>
        <div className="kurs-choice-grid">
          {Object.entries(LEVELS).map(([value, label]) => (
            <label key={value} className="kurs-chip">
              <input type="radio" name="level" value={value} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {/* honeypot: hidden from people and screen readers, bots fill it */}
      <div className="kurs-hp" aria-hidden="true">
        <label>
          Strona www
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {/* the thread ends in the button; the robot jumps here and dances around it (kurs.css) */}
      <div className="kurs-dance">
        <button
          className="kurs-btn"
          type="submit"
          disabled={!ready || status === "sending"}
          data-thread="end"
        >
          {status === "sending" ? signup.sending : CTA}
        </button>
        <span className="kurs-dancer" aria-hidden="true">
          <span className="kurs-dancer-y">
            <RobotFigure className="kurs-dancer-body" arms />
          </span>
        </span>
      </div>
      <p id={`${id}-note`} className="kurs-form-note">
        {signup.text} <Link to="/polityka-prywatnosci">{signup.privacy}</Link>
      </p>
      {status === "error" && (
        <p id={errId} className="kurs-form-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
