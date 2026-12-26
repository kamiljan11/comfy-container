import { type Lang } from "../i18n";
import { isValidEmail } from "./emailShape";
import { LEAD_FORM_COPY } from "./leadFormCopy";

/** What a field needs besides its question: the page's language, its message, the ids that tie them. */
export type FieldProps = { lang: Lang; idPrefix: string; errors: ReadonlyMap<string, string> };

export const errorId = (idPrefix: string, name: string) => `${idPrefix}-${name}-error`;
export const hintId = (idPrefix: string, name: string) => `${idPrefix}-${name}-hint`;

/** What ties an input to its message and its hint. */
export function wiring({ idPrefix, errors }: FieldProps, name: string, hint = false) {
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

/** The messages for who is writing: name and address, by the name of their input, in page order. */
export function contactErrors(v: { name: string; email: string }, lang: Lang): [string, string][] {
  const words = LEAD_FORM_COPY[lang].errors;
  const rows: [string, string][] = [];
  if (!v.name.trim()) rows.push(["name", words.name]);
  if (!isValidEmail(v.email.trim())) rows.push(["email", words.email]);
  return rows;
}

/** The consultation form asks for a sentence, not a word. */
export const MIN_CONSULT_CHARS = 10;

export function consultErrors(
  v: { name: string; email: string; message: string },
  lang: Lang,
): Map<string, string> {
  const words = LEAD_FORM_COPY[lang].errors;
  const length = v.message.trim().length;
  const message = length === 0 ? words.missing : length < MIN_CONSULT_CHARS ? words.short : null;
  return new Map([...contactErrors(v, lang), ...(message ? [["message", message] as const] : [])]);
}
