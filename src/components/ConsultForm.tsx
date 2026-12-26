import { useRef, useState, type FormEvent } from "react";
import { type Lang } from "../i18n";
import { useLeadSend } from "../hooks/useLeadSend";
import { useRefused } from "../hooks/useRefused";
import { consultMessage } from "../lib/consult";
import {
  consultErrors,
  hintId,
  MIN_CONSULT_CHARS,
  wiring,
  type FieldProps,
} from "../lib/formFields";
import { ContactFields, ErrorLine, LeadAlternatives, LeadFormEnd, LeadSent } from "./LeadFormParts";

/**
 * The free-consultation form, shared by /kontakt and every service and area
 * page, so a reader can ask about a service without leaving the page they are
 * reading. It goes out through the chat's lead path (submitLead → Resend), the
 * one known to deliver; `source` is the page it sat on and ends up in the
 * email header, so Kamil sees which service brought the request. The AI services
 * ask their own questions instead: ServiceForm.tsx.
 *
 * A field that is missing is said under it, in the language of the page (the
 * browser's own bubbles speak the browser's), and gets the focus.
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

const EMPTY = { name: "", email: "", company: "", message: "" };

function readValues(form: HTMLFormElement): typeof EMPTY {
  const f = new FormData(form);
  const one = (k: string) => String(f.get(k) ?? "");
  return {
    name: one("name"),
    email: one("email"),
    company: one("company"),
    message: one("message"),
  };
}

export function ConsultForm({ lang, source, idPrefix }: Props) {
  const c = COPY[lang];
  const { status, send } = useLeadSend(source);
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(EMPTY);
  const { refused, refuse } = useRefused(formRef);
  const field: FieldProps = {
    lang,
    idPrefix,
    errors: refused ? consultErrors(values, lang) : new Map<string, string>(),
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const now = readValues(e.currentTarget);
    setValues(now);
    if (consultErrors(now, lang).size > 0) {
      refuse();
      return;
    }
    void send({
      name: now.name,
      email: now.email,
      message: consultMessage({ company: now.company, message: now.message, lang, source }),
      transcript: [],
      source,
      hp: String(new FormData(e.currentTarget).get("website") ?? ""),
    });
  };

  if (status.state === "sent") return <LeadSent title={c.sent} body={c.sentBody} />;

  return (
    <>
      {/* post: sent before the script is ready, a plain form would put the answers into the address */}
      <form
        className="kontakt-form"
        method="post"
        noValidate
        ref={formRef}
        onSubmit={onSubmit}
        onChange={(e) => setValues(readValues(e.currentTarget))}
      >
        <ContactFields field={field} />
        <label>
          <span>{c.message}</span>
          <textarea
            name="message"
            required
            minLength={MIN_CONSULT_CHARS}
            maxLength={3500}
            rows={5}
            {...wiring(field, "message", true)}
          />
          <small id={hintId(idPrefix, "message")}>{c.messageHint}</small>
          <ErrorLine field={field} name="message" />
        </label>
        <LeadFormEnd lang={lang} status={status}>
          {c.send}
        </LeadFormEnd>
      </form>
      <LeadAlternatives lang={lang} />
    </>
  );
}
