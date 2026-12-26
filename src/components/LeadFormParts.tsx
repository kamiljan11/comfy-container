import { useCallback, type ReactNode } from "react";
import { type Lang } from "../i18n";
import { type LeadStatus } from "../hooks/useLeadSend";
import { useScriptReady } from "../hooks/useScriptReady";
import { errorId, wiring, type FieldProps } from "../lib/formFields";
import { LEAD_FORM_COPY } from "../lib/leadFormCopy";
import { MAX_COMPANY_CHARS } from "../lib/serviceForm";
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

/** Under a field: what is wrong with it. */
export function ErrorLine({ field, name }: { field: FieldProps; name: string }) {
  const text = field.errors.get(name);
  if (!text) return null;
  return (
    <span className="svf-error" id={errorId(field.idPrefix, name)}>
      {text}
    </span>
  );
}

/** Who is writing: the first three fields of every form. A phone offers to fill them in and does not
 *  put a capital letter at the start of an address or correct it. */
export function ContactFields({ field }: { field: FieldProps }) {
  const c = LEAD_FORM_COPY[field.lang];
  return (
    <>
      <label>
        <span>{c.name}</span>
        <input
          name="name"
          required
          maxLength={120}
          autoComplete="name"
          autoCapitalize="words"
          {...wiring(field, "name")}
        />
        <ErrorLine field={field} name="name" />
      </label>
      <label>
        <span>{c.email}</span>
        <input
          name="email"
          type="email"
          inputMode="email"
          required
          maxLength={160}
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          {...wiring(field, "email")}
        />
        <ErrorLine field={field} name="email" />
      </label>
      <label>
        <span>{c.company}</span>
        <input name="company" maxLength={MAX_COMPANY_CHARS} autoComplete="organization" />
      </label>
    </>
  );
}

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
      <span>{LEAD_FORM_COPY[lang].or}</span>{" "}
      <a href="mailto:hello@kamiljan.com">hello@kamiljan.com</a>
      <i aria-hidden="true"> · </i>
      <a href={`https://${CONTACT.whatsapp}`} target="_blank" rel="noreferrer">
        WhatsApp
      </a>
      <i aria-hidden="true"> · </i>
      <a href={SOCIAL.linkedin} target="_blank" rel="noreferrer">
        LinkedIn
      </a>
    </p>
  );
}
