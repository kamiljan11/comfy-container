import { useEffect, useRef, useState, type FormEvent } from "react";
import { type Lang } from "../i18n";
import { type ChoiceField, type FormField, type ServiceFormDef } from "../data/serviceForms";
import { useLeadSend } from "../hooks/useLeadSend";
import { isValidEmail } from "../lib/emailShape";
import { LEAD_FORM_COPY } from "../lib/leadFormCopy";
import {
  answerErrors,
  isAsked,
  MAX_COMPANY_CHARS,
  type Answers,
  type FieldError,
} from "../lib/serviceForm";
import { LeadAlternatives, LeadFormEnd, LeadSent } from "./LeadFormParts";

/**
 * Draws any dedicated service form from its definition (src/data/serviceForms.ts). The answers go
 * out by the same path as the consultation form (useLeadSend -> submitLead), as ids and texts; the
 * server checks them again and writes the message (src/lib/serviceForm.ts).
 *
 * The checks are our own instead of the browser's: a browser speaks its own language, not the
 * page's, and cannot require "at least one of these".
 */

type Copy = {
  optional: string;
  many: string;
  sent: string;
  sentBody: string;
  errors: Record<FieldError | "choose" | "name" | "email" | "short", string>;
};

const COPY: Record<Lang, Copy> = {
  pl: {
    optional: "opcjonalnie",
    many: "możesz zaznaczyć kilka",
    sent: "Dziękuję, formularz dotarł",
    sentBody: "Przeczytam odpowiedzi i odpiszę na podany e-mail.",
    errors: {
      missing: "Uzupełnij to pole.",
      choose: "Zaznacz odpowiedź.",
      short: "Napisz trochę więcej, choćby jedno zdanie.",
      "bad-link": "Wklej cały adres, zaczyna się od https://",
      "unknown-option": "Zaznacz odpowiedź jeszcze raz.",
      name: "Wpisz imię.",
      email: "Sprawdź adres e-mail, na niego odpiszę.",
    },
  },
  en: {
    optional: "optional",
    many: "tick as many as you like",
    sent: "Thank you, the form arrived",
    sentBody: "I will read your answers and reply to the email you gave.",
    errors: {
      missing: "Please fill this in.",
      choose: "Please choose an answer.",
      short: "Please write a little more, one sentence is fine.",
      "bad-link": "Paste the whole address, it starts with https://",
      "unknown-option": "Please choose again.",
      name: "Please enter your name.",
      email: "Please check the email address, my reply goes there.",
    },
  },
};

type Values = { name: string; email: string; answers: Answers };

const EMPTY: Values = { name: "", email: "", answers: {} };

/** Field names in the page; the prefix keeps a question called "name" away from the person's name. */
const inputName = (id: string) => `q-${id}`;

function readValues(form: HTMLFormElement, def: ServiceFormDef): Values {
  const f = new FormData(form);
  const one = (k: string) => String(f.get(k) ?? "");
  return {
    name: one("name"),
    email: one("email"),
    answers: Object.fromEntries(
      def.fields.map((q) => [
        q.id,
        q.kind === "choice" ? f.getAll(inputName(q.id)).map(String) : one(inputName(q.id)),
      ]),
    ),
  };
}

/** The words under each field that does not hold, by the name of its input, in page order. */
function errorsOf(def: ServiceFormDef, v: Values, words: Copy["errors"]): Map<string, string> {
  const wrong = answerErrors(def, v.answers);
  const rows: [string, string | undefined][] = [
    ["name", v.name.trim() ? undefined : words.name],
    ["email", isValidEmail(v.email.trim()) ? undefined : words.email],
    ...def.fields.map((q): [string, string | undefined] => {
      const error = wrong[q.id];
      if (error !== "missing") return [inputName(q.id), error && words[error]];
      const begun = q.kind === "area" && String(v.answers[q.id] ?? "").trim() !== "";
      const key = q.kind === "choice" ? "choose" : begun ? "short" : "missing";
      return [inputName(q.id), words[key]];
    }),
  ];
  return new Map(rows.flatMap(([k, text]) => (text ? [[k, text] as const] : [])));
}

/** What a field needs besides its question: the page's language, its message, the ids that tie them. */
type FieldProps = { lang: Lang; idPrefix: string; errors: Map<string, string> };

const errorId = (idPrefix: string, name: string) => `${idPrefix}-${name}-error`;
const hintId = (idPrefix: string, name: string) => `${idPrefix}-${name}-hint`;

/** What ties an input to its message and its hint. */
function wiring({ idPrefix, errors }: FieldProps, name: string, hint = false) {
  const wrong = errors.has(name);
  const ids = [wrong && errorId(idPrefix, name), hint && hintId(idPrefix, name)]
    .filter(Boolean)
    .join(" ");
  return {
    "aria-invalid": wrong || undefined,
    "aria-describedby": ids || undefined,
    "data-wrong": wrong || undefined,
  };
}

function ErrorLine({ field, name }: { field: FieldProps; name: string }) {
  const text = field.errors.get(name);
  if (!text) return null;
  return (
    <span className="svf-error" id={errorId(field.idPrefix, name)}>
      {text}
    </span>
  );
}

function Choice({ q, field }: { q: ChoiceField; field: FieldProps }) {
  const { lang } = field;
  const name = inputName(q.id);
  const { "data-wrong": wrong, "aria-invalid": invalid, ...described } = wiring(field, name);
  return (
    <fieldset
      className="svf-group"
      // "invalid" belongs to a radiogroup; a plain group of checkboxes has only the description
      {...(q.many
        ? described
        : { ...described, role: "radiogroup", "aria-invalid": invalid, "aria-required": true })}
    >
      <legend>
        {q.label[lang]}
        {q.many && <small> ({COPY[lang].many})</small>}
      </legend>
      <div className="svf-options">
        {q.options.map((o) => (
          <label key={o.id} className="svf-option">
            <input
              type={q.many ? "checkbox" : "radio"}
              name={name}
              value={o.id}
              data-wrong={wrong}
            />
            <span>{o.label[lang]}</span>
          </label>
        ))}
      </div>
      <ErrorLine field={field} name={name} />
    </fieldset>
  );
}

function Question({ q, field }: { q: FormField; field: FieldProps }) {
  if (q.kind === "choice") return <Choice q={q} field={field} />;
  const { lang, idPrefix } = field;
  const name = inputName(q.id);
  const common = {
    name,
    maxLength: q.max,
    required: q.required,
    ...wiring(field, name, Boolean(q.hint)),
  };
  return (
    <label>
      <span>
        {q.label[lang]}
        {!q.required && ` (${COPY[lang].optional})`}
      </span>
      {q.kind === "area" ? (
        <textarea {...common} rows={4} />
      ) : (
        <input {...common} {...(q.kind === "link" ? { type: "url", inputMode: "url" } : {})} />
      )}
      {q.hint && <small id={hintId(idPrefix, name)}>{q.hint[lang]}</small>}
      <ErrorLine field={field} name={name} />
    </label>
  );
}

type Props = {
  def: ServiceFormDef;
  lang: Lang;
  /** What the button says: the page's one call to action. */
  button: string;
  source: string;
  idPrefix: string;
};

export function ServiceForm({ def, lang, button, source, idPrefix }: Props) {
  const c = COPY[lang];
  const shared = LEAD_FORM_COPY[lang];
  const { status, send } = useLeadSend(source);
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(EMPTY);
  // counts the refused tries: errors show from the first one on, and each moves the focus once
  const [refused, setRefused] = useState(0);

  const errors = refused > 0 ? errorsOf(def, values, c.errors) : new Map<string, string>();

  // the first field to correct gets the focus, after its message is in the page to be read out
  useEffect(() => {
    if (refused === 0) return;
    formRef.current?.querySelector<HTMLElement>('[data-wrong="true"]')?.focus();
  }, [refused]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const now = readValues(e.currentTarget, def);
    setValues(now);
    if (errorsOf(def, now, c.errors).size > 0) {
      setRefused((n) => n + 1);
      return;
    }
    const f = new FormData(e.currentTarget);
    void send({
      name: now.name,
      email: now.email,
      source,
      hp: String(f.get("website") ?? ""),
      form: { slug: def.slug, lang, company: String(f.get("company") ?? ""), answers: now.answers },
    });
  };

  if (status.state === "sent") return <LeadSent title={c.sent} body={c.sentBody} />;

  const field: FieldProps = { lang, idPrefix, errors };

  return (
    <>
      {/* post: sent before the script is ready, a plain form would put the answers into the address */}
      <form
        className="kontakt-form svf"
        method="post"
        noValidate
        ref={formRef}
        onSubmit={onSubmit}
        onChange={(e) => setValues(readValues(e.currentTarget, def))}
      >
        <label>
          <span>{shared.name}</span>
          <input
            name="name"
            required
            maxLength={120}
            autoComplete="name"
            {...wiring(field, "name")}
          />
          <ErrorLine field={field} name="name" />
        </label>
        <label>
          <span>{shared.email}</span>
          <input
            name="email"
            type="email"
            required
            maxLength={160}
            autoComplete="email"
            {...wiring(field, "email")}
          />
          <ErrorLine field={field} name="email" />
        </label>
        <label>
          <span>{shared.company}</span>
          <input name="company" maxLength={MAX_COMPANY_CHARS} autoComplete="organization" />
        </label>
        {def.fields
          .filter((q) => isAsked(q, values.answers))
          .map((q) => (
            <Question key={q.id} q={q} field={field} />
          ))}
        <LeadFormEnd lang={lang} status={status}>
          {button}
        </LeadFormEnd>
      </form>
      <LeadAlternatives lang={lang} />
    </>
  );
}
