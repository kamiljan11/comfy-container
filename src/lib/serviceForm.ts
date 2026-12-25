import { type Lang } from "../i18n";
import { serviceForm, type FormField, type ServiceFormDef } from "../data/serviceForms";
import { getService } from "../data/services";

/**
 * The rules of the dedicated service forms, pure: which fields are asked, whether the answers hold,
 * and the message they become. The browser uses them to show what is missing, the server
 * (src/server/lead.server.ts) runs the same check on what really arrived.
 */

/** Raw answers by field id: a text, or the ids of the chosen options. */
export type Answers = Record<string, string | string[]>;

/** What the form sends next to name and e-mail. */
export type ServiceFormInput = { slug: string; lang: Lang; company: string; answers: Answers };

export type FieldError = "missing" | "bad-link" | "unknown-option";

/** The free text says something: "ok" is no description. */
export const MIN_AREA_CHARS = 10;
export const MAX_COMPANY_CHARS = 120;

const list = (v: string | string[] | undefined): string[] =>
  (Array.isArray(v) ? v : v ? [v] : []).filter((x) => x !== "");
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();
const text = (v: string | string[] | undefined, max: number, lines: boolean) => {
  const raw = Array.isArray(v) ? "" : (v ?? "");
  return (lines ? raw.trim() : oneLine(raw)).slice(0, max);
};

function isLink(s: string): boolean {
  if (/\s/.test(s)) return false;
  try {
    return /^https?:$/.test(new URL(s).protocol);
  } catch {
    return false; // not an address at all, which is the answer
  }
}

/** Whether this field is asked, given the answers so far (the town only for a training on site). */
export function isAsked(field: FormField, answers: Answers): boolean {
  if (field.kind === "choice" || !field.onlyIf) return true;
  const { field: other, is } = field.onlyIf;
  return list(answers[other]).some((a) => is.includes(a));
}

function check(field: FormField, answers: Answers): FieldError | null {
  if (field.kind === "choice") {
    const chosen = list(answers[field.id]);
    if (chosen.length === 0) return field.required ? "missing" : null;
    if (!field.many && chosen.length > 1) return "unknown-option";
    return chosen.every((id) => field.options.some((o) => o.id === id)) ? null : "unknown-option";
  }
  const value = text(answers[field.id], field.max, field.kind === "area");
  if (!value) return field.required ? "missing" : null;
  if (field.kind === "area" && value.length < MIN_AREA_CHARS) return "missing";
  if (field.kind === "link" && !isLink(value)) return "bad-link";
  return null;
}

/** What is wrong, by field id; empty when the form can go. */
export function answerErrors(
  def: ServiceFormDef,
  answers: Answers,
): Partial<Record<string, FieldError>> {
  return Object.fromEntries(
    def.fields.flatMap((f) => {
      const error = isAsked(f, answers) ? check(f, answers) : null;
      return error ? [[f.id, error]] : [];
    }),
  );
}

function answerText(field: FormField, answers: Answers, lang: Lang): string {
  if (field.kind !== "choice") return text(answers[field.id], field.max, field.kind === "area");
  const chosen = list(answers[field.id]);
  return field.options
    .filter((o) => chosen.includes(o.id))
    .map((o) => o.label[lang])
    .join(", ");
}

/** The question as a line of the mail: "Ile osób?" -> "Ile osób?", "Miejscowość" -> "Miejscowość:". */
const asked = (label: string) => (label.endsWith("?") ? label : `${label}:`);

export type ServiceBrief = { service: string; source: string; message: string };

/**
 * The answers as readable text with the name of the service, or null when the form is unknown or an
 * answer does not hold. Questions and options come from the data, never from the request.
 */
export function serviceBrief(input: ServiceFormInput): ServiceBrief | null {
  const { lang, answers } = input;
  const def = serviceForm(input.slug);
  const service = getService(lang, input.slug)?.navLabel;
  if (!def || !service || Object.keys(answerErrors(def, answers)).length > 0) return null;
  const source = `/uslugi/${def.slug}`;
  const company = oneLine(input.company).slice(0, MAX_COMPANY_CHARS);
  const head = lang === "pl" ? `Formularz usługi: ${service}` : `Service form: ${service}`;
  const rows = def.fields.flatMap((f) => {
    const answer = isAsked(f, answers) ? answerText(f, answers, lang) : "";
    if (!answer) return [];
    const question = asked(f.label[lang]);
    return [f.kind === "area" ? `\n${question}\n${answer}` : `${question} ${answer}`];
  });
  return {
    service,
    source,
    message: [
      `${head} (${source})`,
      ...(company ? [`${lang === "pl" ? "Firma" : "Company"}: ${company}`] : []),
      "",
      ...rows,
    ].join("\n"),
  };
}

const record = (v: unknown): Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {};

/** Longest single value read from a request; every field's own limit is below it (tested). */
export const MAX_RAW_CHARS = 2000;
const MAX_CHOICES = 20;

/** Coerces the `form` part of a request: only the ids this form really has, strings and lists of strings. */
export function toServiceFormInput(data: unknown): ServiceFormInput | undefined {
  if (typeof data !== "object" || data === null) return undefined;
  const { slug, lang, company, answers } = record(data);
  const def = serviceForm(typeof slug === "string" ? slug : "");
  const given = record(answers);
  const read = (v: unknown): string | string[] =>
    Array.isArray(v)
      ? v
          .filter((x): x is string => typeof x === "string")
          .slice(0, MAX_CHOICES)
          .map((x) => x.slice(0, MAX_RAW_CHARS))
      : typeof v === "string"
        ? v.slice(0, MAX_RAW_CHARS)
        : "";
  return {
    // an unknown form stays visible as one, so that the server refuses it instead of mailing a blank
    slug: def?.slug ?? "",
    lang: lang === "en" ? "en" : "pl",
    company: typeof company === "string" ? company.slice(0, MAX_RAW_CHARS) : "",
    answers: Object.fromEntries((def?.fields ?? []).map((f) => [f.id, read(given[f.id])])),
  };
}
