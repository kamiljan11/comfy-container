import { SOCIAL } from "@/lib/social";
import { useEffect, useRef, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { T, type Lang } from "../i18n";
import { SERVICES } from "../data/services";
import { AREAS } from "../data/areas";
import { ABOUT_ITEMS, KNOWLEDGE_ITEMS } from "../data/siteMap";
import { useMedia } from "../hooks/useMedia";
import { usePageLang } from "../hooks/usePageLang";

/**
 * One footer for every route, rendered by __root next to SiteHeader. It used
 * to exist only on the homepage, so every subpage ended in nothing.
 *
 * The link lists come from the same data as the header menu (SERVICES, AREAS,
 * KNOWLEDGE_ITEMS, ABOUT_ITEMS), so a page added there shows up here without a second edit.
 * The tagline is the homepage hero line, for the same reason.
 */

type Copy = {
  services: string;
  allServices: string;
  areas: string;
  allAreas: string;
  knowledge: string;
  about: string;
  cases: string;
  blog: string;
  contact: string;
  cta: string;
  place: string;
  privacy: string;
};

const COPY: Record<Lang, Copy> = {
  en: {
    services: "Services",
    allServices: "All services",
    areas: "Areas",
    allAreas: "All areas",
    knowledge: "Knowledge",
    about: "About",
    cases: "Case studies",
    blog: "Blog",
    contact: "Contact",
    cta: "Free consultation",
    place: "Reykjavík, Iceland · remote-first",
    privacy: "Privacy policy",
  },
  pl: {
    services: "Usługi",
    allServices: "Wszystkie usługi",
    areas: "Obszary",
    allAreas: "Wszystkie obszary",
    knowledge: "Wiedza",
    about: "O mnie",
    cases: "Realizacje",
    blog: "Blog",
    contact: "Kontakt",
    cta: "Bezpłatna konsultacja",
    place: "Reykjavík, Islandia · praca zdalna",
    privacy: "Polityka prywatności",
  },
};

/** From this width the groups stand side by side; same breakpoint as `.sf-fold` in site.css. */
const COLUMNS = "(min-width: 769px)";

/**
 * One group of links. On a phone it is a fold: with every list open the footer was two and a half
 * screens long at the end of every page. The links are always in the HTML. From COLUMNS up the CSS
 * shows the list whatever the fold says, so nothing jumps before the script runs; the script then
 * opens it for browsers without ::details-content and for screen readers.
 */
function LinkGroup({ title, children }: { title: string; children: ReactNode }) {
  const fold = useRef<HTMLDetailsElement>(null);
  const columns = useMedia(COLUMNS);
  useEffect(() => {
    if (fold.current && columns !== undefined) fold.current.open = columns;
  }, [columns]);
  return (
    <nav className="sf-col" aria-label={title}>
      <details className="sf-fold" ref={fold}>
        <summary tabIndex={columns ? -1 : undefined}>
          <h2 className="sf-h">{title}</h2>
          <svg className="sf-chev" width="12" height="12" viewBox="0 0 10 10" aria-hidden="true">
            <path
              d="M2 3.5 5 6.5 8 3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </summary>
        <ul>{children}</ul>
      </details>
    </nav>
  );
}

export function SiteFooter() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [lang] = usePageLang();
  const t = COPY[lang];
  // the "About" menu also has #anchors into /o-mnie; the footer lists pages only
  const aboutPages = ABOUT_ITEMS[lang].filter((a) => !a.hash);

  // The page of the books is for readers sent by a friend: after "who wrote it" come a name, a mail
  // address and the privacy page, not the menu of the business (shelf.css). The header still has it.
  if (pathname === "/ksiazki") {
    return (
      <footer className="sf sf-quiet">
        <div className="sf-bottom">
          <span>&copy; {new Date().getFullYear()} Kamil Jan Włodarczyk</span>
          <a href="mailto:hello@kamiljan.com">hello@kamiljan.com</a>
          <Link to="/polityka-prywatnosci">{t.privacy}</Link>
        </div>
      </footer>
    );
  }

  return (
    <footer className="sf">
      <div className="sf-grid">
        <div className="sf-brand">
          <Link to="/" aria-label="Kamil Jan">
            <img src="/signature.webp" alt="" className="sf-sig" loading="lazy" decoding="async" />
          </Link>
          <p className="sf-tag">{T[lang].hero.sub}</p>
          <Link to="/kontakt" className="btn-primary sf-cta">
            {t.cta}
          </Link>
        </div>

        <LinkGroup title={t.services}>
          {SERVICES[lang].map((s) => (
            <li key={s.slug}>
              <Link to="/uslugi/$slug" params={{ slug: s.slug }}>
                {s.navLabel}
              </Link>
            </li>
          ))}
          <li>
            <Link to="/uslugi" className="sf-all">
              {t.allServices} →
            </Link>
          </li>
        </LinkGroup>

        <LinkGroup title={t.areas}>
          {AREAS[lang].map((a) => (
            <li key={a.slug}>
              <Link to="/obszary/$slug" params={{ slug: a.slug }}>
                {a.navLabel}
              </Link>
            </li>
          ))}
          <li>
            <Link to="/obszary" className="sf-all">
              {t.allAreas} →
            </Link>
          </li>
        </LinkGroup>

        <LinkGroup title={t.knowledge}>
          {KNOWLEDGE_ITEMS[lang].map((k) => (
            <li key={k.to}>
              <Link to={k.to}>{k.label}</Link>
            </li>
          ))}
        </LinkGroup>

        <LinkGroup title={t.about}>
          {aboutPages.map((a) => (
            <li key={a.to}>
              <Link to={a.to}>{a.label}</Link>
            </li>
          ))}
          <li>
            <Link to="/case-studies">{t.cases}</Link>
          </li>
          <li>
            <Link to="/blog">{t.blog}</Link>
          </li>
        </LinkGroup>

        <div className="sf-col sf-contact">
          <h2 className="sf-h">{t.contact}</h2>
          <ul>
            <li>
              <a href="mailto:hello@kamiljan.com">hello@kamiljan.com</a>
            </li>
            <li>
              <a href="https://wa.me/3548888901" target="_blank" rel="noreferrer">
                WhatsApp +354 8888901
              </a>
            </li>
            <li>
              <a href={SOCIAL.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={SOCIAL.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href={SOCIAL.youtube} target="_blank" rel="noreferrer">
                YouTube
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="sf-bottom">
        <span>&copy; {new Date().getFullYear()} Kamil Jan Włodarczyk</span>
        <Link to="/polityka-prywatnosci">{t.privacy}</Link>
        <span>{t.place}</span>
      </div>
    </footer>
  );
}
