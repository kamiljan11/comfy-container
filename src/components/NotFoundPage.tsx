import { Link, useRouterState } from "@tanstack/react-router";
import { type Lang } from "../i18n";
import { ssrLangFor, useLang } from "../hooks/useLang";
import { MessagePage } from "./MessagePage";

/**
 * Every address that leads nowhere (router notFoundComponent). It used to be the English template
 * screen on white; now it speaks the reader's language and offers the pages people look for most.
 */

type Target = "/uslugi" | "/case-studies" | "/blog" | "/slowniczek" | "/kontakt";
type Copy = {
  code: string;
  title: string;
  text: string;
  home: string;
  linksLabel: string;
  links: Array<{ to: Target; label: string; hint: string }>;
};

const COPY: Record<Lang, Copy> = {
  pl: {
    code: "Błąd 404",
    title: "Tej strony tu nie ma",
    text: "Adres mógł się zmienić albo wkradła się w nim literówka. Poniżej są miejsca, których najczęściej szukają odwiedzający.",
    home: "Strona główna",
    linksLabel: "Dokąd dalej",
    links: [
      { to: "/uslugi", label: "Usługi", hint: "Co buduję dla firm" },
      { to: "/case-studies", label: "Realizacje", hint: "Opisane projekty" },
      { to: "/blog", label: "Blog", hint: "Teksty i poradniki" },
      { to: "/slowniczek", label: "Słowniczek AI", hint: "Trudne słowa o AI po ludzku" },
      { to: "/kontakt", label: "Kontakt", hint: "Bezpłatna konsultacja, 30 minut" },
    ],
  },
  en: {
    code: "Error 404",
    title: "This page is not here",
    text: "The address may have changed, or there is a typo in it. Below are the places visitors usually look for.",
    home: "Home page",
    linksLabel: "Where to next",
    links: [
      { to: "/uslugi", label: "Services", hint: "What I build for companies" },
      { to: "/case-studies", label: "Case studies", hint: "Projects written up" },
      { to: "/blog", label: "Blog", hint: "Articles and guides" },
      { to: "/slowniczek", label: "AI dictionary", hint: "Hard AI words explained simply" },
      { to: "/kontakt", label: "Contact", hint: "Free 30-minute consultation" },
    ],
  },
};

export function NotFoundPage() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [lang] = useLang(ssrLangFor(pathname));
  const c = COPY[lang];
  return (
    <MessagePage code={c.code} title={c.title} text={c.text}>
      <nav className="msg-links" aria-label={c.linksLabel}>
        {c.links.map((l) => (
          <Link key={l.to} to={l.to} className="msg-link">
            <strong>{l.label}</strong>
            <span>{l.hint}</span>
          </Link>
        ))}
      </nav>
      <Link to="/" className="btn-primary">
        {c.home}
      </Link>
    </MessagePage>
  );
}
