import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import slwCss from "../slowniczek.css?url";
import { getEntry } from "../content/slowniczek";
import { SITE_URL, TITLE } from "../content/slowniczek/pl";
import { pageMeta } from "../lib/seo";
import { EntryView } from "../components/slowniczek/EntryView";
import { InstallButton, SlowniczekPwa } from "../components/slowniczek/SlowniczekPwa";
import { EnglishNote } from "../components/slowniczek/EnglishNote";
import { useDict } from "../components/slowniczek/useDict";
import { pwaHead } from "../lib/slowniczek/pwa";

/** /slowniczek/<slug>: one entry of the dictionary, with neighbours in A-Z order. */
export const Route = createFileRoute("/slowniczek/$slug")({
  loader: ({ params }) => {
    if (!getEntry(params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const e = getEntry(params.slug);
    const url = `${SITE_URL}/slowniczek/${params.slug}`;
    return {
      meta: e
        ? [
            ...pageMeta({
              title: `${e.haslo}: co to znaczy | ${TITLE}`,
              description: `${e.krotko} ${e.poCo}`.slice(0, 300),
              url,
              locale: "pl_PL",
              // a card with the headword, English name and one-line definition (scripts/slowniczek-og.mjs)
              image: `${SITE_URL}/og/slowniczek/${e.slug}.jpg`,
              imageAlt: `${e.haslo}: ${e.krotko}`,
            }),
            ...pwaHead.meta,
          ]
        : [{ title: `${TITLE} | Kamil Jan` }],
      links: [
        { rel: "stylesheet", href: slwCss },
        { rel: "canonical", href: url },
        ...pwaHead.links,
      ],
    };
  },
  component: EntryPage,
});

function EntryPage() {
  const { slug } = Route.useParams();
  const d = useDict();
  const ui = d.t.ui;
  const e = d.get(slug);
  if (!e) return null; // the loader already threw notFound
  const i = d.entries.findIndex((x) => x.slug === slug);
  const prev = d.entries[i - 1];
  const next = d.entries[i + 1];
  return (
    <main className="slw-page" lang={d.t.lang}>
      <EnglishNote />
      <SlowniczekPwa />
      <div className="slw-wrap slw-entry-page">
        <p className="slw-crumbs">
          <Link to="/slowniczek">← {ui.back}</Link> · {d.t.title}
        </p>
        <EntryView e={e} />
        <p className="slw-report">
          <Link to="/slowniczek" search={{ zglos: "blad", haslo: e.slug }} hash="zglos">
            {ui.reportError}
          </Link>
        </p>
        <InstallButton compact />
        <nav className="slw-pager" aria-label={ui.pagerNav}>
          {prev ? (
            <Link to="/slowniczek/$slug" params={{ slug: prev.slug }} rel="prev">
              ← {prev.haslo}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link to="/slowniczek/$slug" params={{ slug: next.slug }} rel="next">
              {next.haslo} →
            </Link>
          )}
        </nav>
      </div>
    </main>
  );
}
