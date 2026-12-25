import { type FormEvent } from "react";
import { type Lang } from "../i18n";
import { useLeadSend } from "../hooks/useLeadSend";
import { consultMessage } from "../lib/consult";
import { LEAD_FORM_COPY } from "../lib/leadFormCopy";
import { LeadAlternatives, LeadFormEnd, LeadSent } from "./LeadFormParts";

/**
 * The free-consultation form, shared by /kontakt and every service and area
 * page, so a reader can ask about a service without leaving the page they are
 * reading. It goes out through the chat's lead path (submitLead → Resend), the
 * one known to deliver; `source` is the page it sat on and ends up in the
 * email header, so Kamil sees which service brought the request. The AI services
 * ask their own questions instead: ServiceForm.tsx.
 *
 * Every failure is logged with its reason (useLeadSend) and shown with the
 * e-mail address as a way out (LeadFormParts), never swallowed.
 */

type FormCopy = {
  message: string;
  messageHint: string;
  send: string;
  sent: string;
  sentBody: string;
};

const COPY: Record<Lang, FormCopy> = {
  pl: {
    message: "Jaki proces chcesz pokazać?",
    messageHint:
      "2–3 zdania wystarczą. Odpiszę w ciągu jednego dnia roboczego z propozycją terminu.",
    send: "Wyślij zgłoszenie",
    sent: "Dziękuję, zgłoszenie dotarło",
    sentBody: "Odpiszę na podany e-mail z propozycją terminu.",
  },
  en: {
    message: "Which process do you want to show me?",
    messageHint:
      "Two or three sentences are enough. I reply within one working day with a proposed time.",
    send: "Send request",
    sent: "Thank you, your request arrived",
    sentBody: "I will reply to the email you gave with a proposed time.",
  },
};

type Props = {
  lang: Lang;
  /** The page the form sits on, e.g. "/kontakt" or "/uslugi/integracje". */
  source: string;
  /** Prefix for the field ids, so two forms can never share one on a page. */
  idPrefix: string;
};

export function ConsultForm({ lang, source, idPrefix }: Props) {
  const c = COPY[lang];
  const shared = LEAD_FORM_COPY[lang];
  const { status, send } = useLeadSend(source);
  const hintId = `${idPrefix}-hint`;

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const field = (k: string) => String(f.get(k) ?? "");
    void send({
      name: field("name"),
      email: field("email"),
      message: consultMessage({
        company: field("company"),
        message: field("message"),
        lang,
        source,
      }),
      transcript: [],
      source,
      hp: field("website"),
    });
  };

  if (status.state === "sent") return <LeadSent title={c.sent} body={c.sentBody} />;

  return (
    <>
      {/* post: sent before the script is ready, a plain form would put the answers into the address */}
      <form className="kontakt-form" method="post" onSubmit={onSubmit}>
        <label>
          <span>{shared.name}</span>
          <input name="name" required maxLength={120} autoComplete="name" />
        </label>
        <label>
          <span>{shared.email}</span>
          <input name="email" type="email" required maxLength={160} autoComplete="email" />
        </label>
        <label>
          <span>{shared.company}</span>
          <input name="company" maxLength={120} autoComplete="organization" />
        </label>
        <label>
          <span>{c.message}</span>
          <textarea
            name="message"
            required
            minLength={10}
            maxLength={3500}
            rows={5}
            aria-describedby={hintId}
          />
          <small id={hintId}>{c.messageHint}</small>
        </label>
        <LeadFormEnd lang={lang} status={status}>
          {c.send}
        </LeadFormEnd>
      </form>
      <LeadAlternatives lang={lang} />
    </>
  );
}
