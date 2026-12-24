import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import slwCss from "../slowniczek.css?url";
import { SITE_URL, spis as spisPl, TITLE } from "../content/slowniczek/pl";
import { pageMeta } from "../lib/seo";
import { InstallButton, SlowniczekPwa } from "../components/slowniczek/SlowniczekPwa";
import { EnglishNote } from "../components/slowniczek/EnglishNote";
import { useDict } from "../components/slowniczek/useDict";
import { groupAZ } from "../lib/slowniczek/logic";
import { pwaHead } from "../lib/slowniczek/pwa";

/**
 * /slowniczek/spis: every headword from A to Z as a plain link. The start page shows tiles, because all words
 * on one scroll are too long there; a search engine reads no tiles, so this is how it finds the entries.
 */
export const Route = createFileRoute("/slowniczek/spis")({
  head: () => ({
    meta: [
      ...pageMeta({
        title: spisPl.metaTitle,
        description: spisPl.metaDescription,
        url: `${SITE_URL}/slowniczek/spis`,
        locale: "pl_PL",
        image: `${SITE_URL}/og/slowniczek/index.jpg`,
        imageAlt: `${TITLE}: trudne słowa z AI i IT po ludzku`,
      }),
      ...pwaHead.meta,
    ],
    links: [
      { rel: "stylesheet", href: slwCss },
      { rel: "canonical", href: `${SITE_URL}/slowniczek/spis` },
      ...pwaHead.links,
    ],
  }),
  component: IndexPage,
});

function IndexPage() {
  const { t, entries } = useDict();
  const { ui, spis } = t;
  const groups = useMemo(() => groupAZ(entries), [entries]);
  return (
    <main className="slw-page" lang={t.lang}>
      <EnglishNote />
      <SlowniczekPwa />
      <div className="slw-wrap slw-entry-page">
        <p className="slw-crumbs">
          <Link to="/slowniczek">← {ui.back}</Link> · {t.title}
        </p>
        <h1 className="slw-head">{spis.title}</h1>
        <p className="slw-lead">{spis.lead}</p>
        <nav className="slw-letters" aria-label={ui.lettersNav}>
          {groups.map((g) => (
            <a key={g.letter} href={`#litera-${g.letter}`}>
              {g.letter}
            </a>
          ))}
        </nav>
        {groups.map((g) => (
          <section key={g.letter} className="slw-group" id={`litera-${g.letter}`}>
            <h2 className="slw-letter">{g.letter}</h2>
            <ul className="slw-names">
              {g.entries.map((e) => (
                <li key={e.slug}>
                  <Link to="/slowniczek/$slug" params={{ slug: e.slug }}>
                    {e.haslo}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <InstallButton compact />
      </div>
    </main>
  );
}
