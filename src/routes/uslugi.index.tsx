import { createFileRoute, Link } from "@tanstack/react-router";
import { type Lang } from "../i18n";
import { ssrLangFor } from "../hooks/useLang";
import { usePageLang } from "../hooks/usePageLang";
import { SERVICE_GROUPS } from "../data/services";
import { OG_LOCALE, pageMeta } from "../lib/seo";

/** Index of the service pages — "Wszystkie usługi" in the header's Usługi menu. */

const COPY = {
  en: {
    eyebrow: "SERVICES",
    h1: "What I can do for your company",
    lead: "I build systems for companies and teach people to work with AI. Each page says what you get, where it stops making sense and when I advise against it.",
    cta: "Talk it through",
    button: "Book a free consultation",
    ctaLead: "Not sure which one fits? Tell me about one task, and I will say where I would start.",
  },
  pl: {
    eyebrow: "USŁUGI",
    h1: "Co mogę zrobić dla Twojej firmy",
    lead: "Buduję systemy dla firm i uczę ludzi pracy z AI. Na każdej stronie piszę, co dostajesz, gdzie kończy się sens i kiedy odradzam.",
    cta: "Porozmawiajmy",
    button: "Umów bezpłatną konsultację",
    ctaLead:
      "Nie wiesz, która usługa pasuje? Opowiedz mi o jednym zadaniu, a powiem, od czego bym zaczął.",
  },
} as const;

/** Title and description follow the language in the address; without one they are Polish, like the page. */
const META: Record<Lang, { title: string; description: string }> = {
  pl: {
    title: "Usługi: systemy, automatyzacja i AI dla firm | Kamil Jan",
    description:
      "Systemy, automatyzacja i integracje oraz szkolenia z AI, ustawienie AI na miarę, własne modele i silniki treści. Przy każdej usłudze piszę też, kiedy ją odradzam.",
  },
  en: {
    title: "Services: automation, AI and systems for companies | Kamil Jan",
    description:
      "Systems, automation and integrations, plus AI training, an AI set-up made to measure, own models and content engines. For each I also say when I advise against it.",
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
  const groups = SERVICE_GROUPS[lang];

  return (
    <main className="svc-page">
      <div className="container">
        <header className="svc-head">
          <span className="svc-eyebrow">{c.eyebrow}</span>
          <h1>{c.h1}</h1>
          <p className="svc-lead">{c.lead}</p>
        </header>

        {groups.map((g, gi) => {
          // one count through both parts, as on the homepage
          const before = groups.slice(0, gi).reduce((n, x) => n + x.list.length, 0);
          return (
            <section key={g.id} className="svc-group" aria-labelledby={`svc-group-${g.id}`}>
              <h2 id={`svc-group-${g.id}`}>{g.title}</h2>
              <p>{g.lead}</p>
              <div className="svc-index-grid fill-rows">
                {g.list.map((s, i) => (
                  <Link
                    key={s.slug}
                    to="/uslugi/$slug"
                    params={{ slug: s.slug }}
                    className="svc-index-card"
                  >
                    <span className="svc-index-num">{String(before + i + 1).padStart(2, "0")}</span>
                    <span className="svc-index-body">
                      <span className="svc-index-title">{s.navLabel}</span>
                      <span className="svc-index-sub">{s.h1}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}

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
