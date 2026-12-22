import { createFileRoute, Link } from "@tanstack/react-router";
import slwCss from "../slowniczek.css?url";
import { mapa, SITE_URL, TITLE, ui } from "../content/slowniczek/pl";
import { pageMeta } from "../lib/seo";
import { MapView } from "../components/slowniczek/MapView";
import { NoEnglishYet, SlowniczekPwa } from "../components/slowniczek/SlowniczekPwa";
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
        title: mapa.metaTitle,
        description: mapa.metaDescription,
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
  return (
    <main className="slw-page" lang="pl">
      <NoEnglishYet />
      <SlowniczekPwa />
      <div className="slw-wrap slw-entry-page">
        <p className="slw-crumbs">
          <Link to="/slowniczek">← {ui.back}</Link> · {TITLE}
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
      </div>
    </main>
  );
}
