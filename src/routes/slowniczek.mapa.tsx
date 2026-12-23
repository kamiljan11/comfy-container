import { createFileRoute, Link } from "@tanstack/react-router";
import slwCss from "../slowniczek.css?url";
import { mapa as mapaPl, SITE_URL, TITLE } from "../content/slowniczek/pl";
import { pageMeta } from "../lib/seo";
import { MapView } from "../components/slowniczek/MapView";
import { InstallButton, SlowniczekPwa } from "../components/slowniczek/SlowniczekPwa";
import { EnglishNote } from "../components/slowniczek/EnglishNote";
import { useDict } from "../components/slowniczek/useDict";
import { pwaHead } from "../lib/slowniczek/pwa";

/**
 * /slowniczek/mapa: every entry as a point, every `powiazane` as a line, coloured by the number of
 * steps from the core (lib/slowniczek/graph.ts). ?haslo=<slug> opens with that entry picked.
 */
export const Route = createFileRoute("/slowniczek/mapa")({
  validateSearch: (s: Record<string, unknown>): { haslo?: string } =>
    typeof s.haslo === "string" && /^[a-z0-9-]{1,60}$/.test(s.haslo) ? { haslo: s.haslo } : {},
  head: () => ({
    meta: [
      ...pageMeta({
        title: mapaPl.metaTitle,
        description: mapaPl.metaDescription,
        url: `${SITE_URL}/slowniczek/mapa`,
        locale: "pl_PL",
        image: `${SITE_URL}/og/slowniczek/index.jpg`,
        imageAlt: `${TITLE}: trudne słowa z AI i IT po ludzku`,
      }),
      ...pwaHead.meta,
    ],
    links: [
      { rel: "stylesheet", href: slwCss },
      { rel: "canonical", href: `${SITE_URL}/slowniczek/mapa` },
      ...pwaHead.links,
    ],
  }),
  component: MapPage,
});

function MapPage() {
  const { haslo } = Route.useSearch();
  const { t } = useDict();
  const { ui, mapa } = t;
  return (
    <main className="slw-page" lang={t.lang}>
      <EnglishNote />
      <SlowniczekPwa />
      <div className="slw-wrap slw-entry-page">
        <p className="slw-crumbs">
          <Link to="/slowniczek">← {ui.back}</Link> · {t.title}
        </p>
        <h1 className="slw-head">{mapa.title}</h1>
        <p className="slw-lead">{mapa.lead}</p>
        <MapView
          initial={haslo}
          entryLink={(slug, label) => (
            <Link className="slw-btn" to="/slowniczek/$slug" params={{ slug }}>
              {label}
            </Link>
          )}
          backLink={<Link to="/slowniczek">← {ui.back}</Link>}
        />
        <InstallButton compact />
      </div>
    </main>
  );
}
