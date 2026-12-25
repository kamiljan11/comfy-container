import { Link } from "@tanstack/react-router";
import type { Lang } from "../../../i18n";
import { ABOUT_ITEMS, KNOWLEDGE_ITEMS } from "../../../data/siteMap";

const COPY: Record<
  Lang,
  {
    home: string;
    services: string;
    areas: string;
    cases: string;
    contact: string;
    knowledge: string;
    about: string;
  }
> = {
  pl: {
    home: "Strona główna",
    services: "Usługi",
    areas: "Obszary",
    cases: "Realizacje",
    contact: "Kontakt",
    knowledge: "Wiedza",
    about: "O mnie",
  },
  en: {
    home: "Home page",
    services: "Services",
    areas: "Areas",
    cases: "Case studies",
    contact: "Contact",
    knowledge: "Knowledge",
    about: "About",
  },
};

/** The pages of the site, in the same words as in its header, for somebody who is inside a book. */
export function SiteMenu({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  return (
    <nav className="rd-sheet-scroll rd-more" aria-label="kamiljan.com">
      <ul role="list">
        <li>
          <Link to="/" reloadDocument>
            {c.home}
          </Link>
        </li>
        <li>
          <Link to="/uslugi">{c.services}</Link>
        </li>
        <li>
          <Link to="/obszary">{c.areas}</Link>
        </li>
        <li>
          <Link to="/case-studies">{c.cases}</Link>
        </li>
        <li>
          <Link to="/blog">Blog</Link>
        </li>
        <li>
          <Link to="/kontakt">{c.contact}</Link>
        </li>
      </ul>
      <h3>{c.knowledge}</h3>
      <ul role="list">
        {KNOWLEDGE_ITEMS[lang].map((k) => (
          <li key={k.to}>
            <Link to={k.to}>{k.label}</Link>
          </li>
        ))}
      </ul>
      <h3>{c.about}</h3>
      <ul role="list">
        {ABOUT_ITEMS[lang].map((a) => (
          <li key={a.label}>
            <Link to={a.to} hash={a.hash}>
              {a.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
