import { useCallback, useSyncExternalStore, type ReactNode } from "react";
import { type Lang } from "../i18n";
import { type LeadStatus } from "../hooks/useLeadSend";
import { LEAD_FORM_COPY } from "../lib/leadFormCopy";
import { CONTACT, SOCIAL } from "../lib/social";

/** The parts that the consultation form and the dedicated service forms share, so both behave alike. */

export function LeadSent({ title, body }: { title: string; body: string }) {
  // The thank-you is far shorter than the form it replaces, so on a phone the reader was left looking
  // at whatever slid up. A screen reader reads what gets the focus. The jump is instant: the page's smooth
  // scrolling was cut short now and then, because the page grows shorter at the same moment.
  const focusOnMount = useCallback((el: HTMLDivElement | null) => {
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "center", behavior: "instant" });
  }, []);
  return (
    <div className="kontakt-done" role="status" tabIndex={-1} ref={focusOnMount}>
      <strong>{title}</strong>
      <span>{body}</span>
    </div>
  );
}

const never = () => () => {};
/** False in the HTML from the server, true once the script runs the page. */
const useScriptReady = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );

/** Below the fields: the honeypot, what went wrong, the privacy note and the button. */
export function LeadFormEnd({
  lang,
  status,
  children,
}: {
  lang: Lang;
  status: LeadStatus;
  /** What the button says while nothing is being sent. */
  children: ReactNode;
}) {
  const c = LEAD_FORM_COPY[lang];
  // until then nobody would receive the form, and what was typed would be gone
  const ready = useScriptReady();
  return (
    <>
      {/* honeypot: hidden from people and from assistive tech, bots fill it */}
      <input
        className="kontakt-hp"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      {status.state === "error" && (
        <p className="kontakt-error" role="alert">
          {status.reason === "unconfigured"
            ? c.unconfigured
            : status.reason === "rate-limited"
              ? c.limited
              : c.failed}{" "}
          <a href="mailto:hello@kamiljan.com">hello@kamiljan.com</a>
        </p>
      )}
      <p className="kontakt-privacy">
        {c.privacy}{" "}
        {/* new tab: the fields are uncontrolled, so leaving the page would
              wipe a half-written request (claude-review, PR #57) */}
        <a href="/polityka-prywatnosci" target="_blank" rel="noreferrer">
          {c.privacyLink}
        </a>
      </p>
      <button
        type="submit"
        className="btn-primary kontakt-send"
        disabled={!ready || status.state === "sending"}
      >
        {status.state === "sending" ? c.sending : children}
      </button>
    </>
  );
}

/** Under the form: the other ways to reach him. */
export function LeadAlternatives({ lang }: { lang: Lang }) {
  return (
    <p className="kontakt-alt">
      {LEAD_FORM_COPY[lang].or} <a href="mailto:hello@kamiljan.com">hello@kamiljan.com</a> ·{" "}
      <a href={`https://${CONTACT.whatsapp}`} target="_blank" rel="noreferrer">
        WhatsApp
      </a>{" "}
      ·{" "}
      <a href={SOCIAL.linkedin} target="_blank" rel="noreferrer">
        LinkedIn
      </a>
    </p>
  );
}
