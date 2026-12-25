import { createFileRoute, Link } from "@tanstack/react-router";
import { type Lang } from "../i18n";
import { ssrLangFor } from "../hooks/useLang";
import { usePageLang } from "../hooks/usePageLang";
import { SERVICES } from "../data/services";
import { OG_LOCALE, pageMeta } from "../lib/seo";

/** Index of the service pages — "Wszystkie usługi" in the header's Usługi menu. */

const COPY = {
  en: {
    eyebrow: "SERVICES",
    h1: "What I build for companies",
    lead: "Six kinds of work. Each page says what I build, where it stops making sense and when I would tell you not to build it.",
    cta: "Talk it through",
    button: "Book a free consultation",
    ctaLead:
      "One conversation is usually enough to see whether there is anything worth automating.",
  },
  pl: {
    eyebrow: "USŁUGI",
    h1: "Co buduję dla firm",
    lead: "Sześć rodzajów pracy. Na każdej stronie piszę, co buduję, gdzie kończy się sens i kiedy odradzam wdrożenie.",
    cta: "Porozmawiajmy",
    button: "Umów bezpłatną konsultację",
    ctaLead: "Jedna rozmowa zwykle wystarcza, żeby zobaczyć, czy jest tu w ogóle co automatyzować.",
  },
} as const;

/** Title and description follow the language in the address; without one they are Polish, like the page. */
const META: Record<Lang, { title: string; description: string }> = {
  pl: {
    title: "Usługi: automatyzacja, AI i systemy dla firm | Kamil Jan",
    description:
      "Systemy wewnętrzne, automatyzacja procesów, AI w procesach, integracje, doradztwo i wdrożenia. Co buduję, gdzie kończy się sens i kiedy odradzam wdrożenie.",
  },
  en: {
    title: "Services: automation, AI and systems for companies | Kamil Jan",
    description:
      "Internal systems, process automation, AI in your process, integrations, advisory and rollouts. What I build, where it stops making sense and when I advise against it.",
  },
};

export const Route = createFileRoute("/uslugi/")({
  head: ({ match }) => {
    const lang = ssrLangFor("/uslugi", match.search);
    return {
      meta: [
        ...pageMeta({
          ...META[lang],
          url: "https://kamiljan.com/uslugi",
          image: "https://kamiljan.com/og/uslugi.jpg",
          locale: OG_LOCALE[lang],
        }),
      ],
      links: [{ rel: "canonical", href: "https://kamiljan.com/uslugi" }],
    };
  },
  component: ServicesIndex,
});

function ServicesIndex() {
  const [lang] = usePageLang();
  const c = COPY[lang];
  const list = SERVICES[lang];

  return (
    <main className="svc-page">
      <div className="container">
        <header className="svc-head">
          <span className="svc-eyebrow">{c.eyebrow}</span>
          <h1>{c.h1}</h1>
          <p className="svc-lead">{c.lead}</p>
        </header>

        <div className="svc-index-grid">
          {list.map((s, i) => (
            <Link
              key={s.slug}
              to="/uslugi/$slug"
              params={{ slug: s.slug }}
              className="svc-index-card"
            >
              <span className="svc-index-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="svc-index-body">
                <span className="svc-index-title">{s.navLabel}</span>
                <span className="svc-index-sub">{s.h1}</span>
              </span>
            </Link>
          ))}
        </div>

        <section className="svc-cta">
          <h2>{c.cta}</h2>
          <p>{c.ctaLead}</p>
          <Link className="btn-primary" to="/kontakt">
            {c.button}
          </Link>
        </section>
      </div>
    </main>
  );
}
