import { type Lang } from "../i18n";

/** What the consultation form and the dedicated service forms say in the same words. */
export type LeadFormCopy = {
  name: string;
  email: string;
  company: string;
  sending: string;
  failed: string;
  unconfigured: string;
  limited: string;
  or: string;
  privacy: string;
  privacyLink: string;
  /** Under a field that does not hold. */
  errors: { name: string; email: string; missing: string; short: string };
};

export const LEAD_FORM_COPY: Record<Lang, LeadFormCopy> = {
  pl: {
    name: "Imię i nazwisko",
    email: "E-mail",
    company: "Firma (opcjonalnie)",
    sending: "Wysyłam…",
    failed: "Nie udało się wysłać formularza. Napisz proszę bezpośrednio:",
    unconfigured: "Formularz chwilowo nie działa. Napisz proszę bezpośrednio:",
    limited: "Za dużo zgłoszeń z tego adresu w krótkim czasie. Spróbuj za kilka minut albo napisz:",
    or: "albo napisz na",
    privacy:
      "Administratorem danych jest Kamil Jan Włodarczyk. Dane z formularza służą tylko do odpowiedzi na zgłoszenie.",
    privacyLink: "Polityka prywatności",
    errors: {
      name: "Wpisz imię.",
      email: "Sprawdź adres e-mail, na niego odpiszę.",
      missing: "Uzupełnij to pole.",
      short: "Napisz trochę więcej, choćby jedno zdanie.",
    },
  },
  en: {
    name: "Name",
    email: "Email",
    company: "Company (optional)",
    sending: "Sending…",
    failed: "The form could not be sent. Please write directly:",
    unconfigured: "The form is unavailable right now. Please write directly:",
    limited:
      "Too many requests from this address in a short time. Try again in a few minutes or write to:",
    or: "or write to",
    privacy:
      "Your data is controlled by Kamil Jan Włodarczyk and used only to reply to your request.",
    privacyLink: "Privacy policy",
    errors: {
      name: "Please enter your name.",
      email: "Please check the email address, my reply goes there.",
      missing: "Please fill this in.",
      short: "Please write a little more, one sentence is fine.",
    },
  },
};
