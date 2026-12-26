import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { Fragment, useLayoutEffect, type MouseEvent } from "react";
import { ContentsBar } from "../components/claude/ContentsBar";
import { SkillsTab } from "../components/claude/SkillsTab";
import { ExplainedFigure } from "../components/claude/Explain";
import { Faq } from "../components/claude/Faq";
import { Figure } from "../components/claude/Figure";
import { FoldSection } from "../components/claude/Fold";
import type { Content, Item, Section } from "../components/claude/types";
import { en } from "../content/claude/en";
import { pl } from "../content/claude/pl";
import { RELEASE } from "../content/claude/release";
import { REPO_URL } from "../lib/skillsCatalog";
import { useFoldMode, type FoldMode } from "../hooks/useFoldMode";
import { useLang } from "../hooks/useLang";
import { type Lang } from "../i18n";
import { hashToId } from "../lib/caseStudyHash";
import { holdPlace } from "../lib/holdPlace";
import {
  asQuestions,
  COLUMN_FIGURES,
  firstSentence,
  gistOf,
  isLongList,
  revealId,
} from "../lib/pageFold";
import { pageMeta } from "../lib/seo";

export const Route = createFileRoute("/claude")({
  head: () => ({
    meta: [
      ...pageMeta({
        title: "Kamil Jan | Coding Higher Mind: the AI system behind the work",
        description: `The meta layer under every project Kamil Jan builds with AI: hardened prompts, automatic checks at every step, reviewer departments with fresh context, and a loop that turns failures into checks. PG ${RELEASE.version}, counted rather than estimated, with charts. Open source.`,
        url: "https://kamiljan.com/claude",
        image: "https://kamiljan.com/og/claude.png",
      }),
    ],
    links: [{ rel: "canonical", href: "https://kamiljan.com/claude" }],
  }),
  // ?tab=skills: the Skills and agents catalogue is a shareable link, not hidden state. `lang` is declared
  // here too, so switching tabs keeps ?lang= in the address bar (a shared link opens in the sender's language).
  validateSearch: (s: Record<string, unknown>): { tab?: "skills"; lang?: Lang } => ({
    ...(s.tab === "skills" ? { tab: "skills" as const } : {}),
    ...(s.lang === "en" || s.lang === "pl" ? { lang: s.lang } : {}),
  }),
  component: ClaudePage,
});

const CONTENT: Record<Lang, Content> = { en, pl };

// Interface words of the page itself; the article lives in src/content/claude.
type Ui = {
  system: string;
  skills: string;
  label: string;
  part: string;
  toMap: string;
  withChart: string;
  chartSr: string;
  counts: string;
  shortLabel: string;
  /** the sections a reader with little time wants, by id (content/claude/tell.*.ts) */
  short: Array<{ id: string; label: string }>;
  /** on a phone the 30 seconds stand on the first screens, and these are the ways on from there */
  longerLabel: string;
  longer: Array<{ id: string; label: string }>;
  /** title of the fold that holds the introduction on a phone */
  today: string;
};

const TABS: Record<Lang, Ui> = {
  en: {
    system: "The system",
    skills: "Skills and agents",
    label: "Page sections",
    part: "Part",
    toMap: "Back to the page map",
    withChart: "with a chart",
    chartSr: " (chart)",
    counts: "System counts",
    shortLabel: "Short on time?",
    short: [
      { id: "in-30-seconds", label: "In 30 seconds" },
      { id: "faq-clients", label: "Questions from clients" },
      { id: "faq-recruiters", label: "Questions from recruiters" },
    ],
    longerLabel: "Have more time?",
    longer: [
      { id: "in-3-minutes", label: "In 3 minutes" },
      { id: "in-15-minutes", label: "In 15 minutes" },
      { id: "faq-clients", label: "Questions from clients" },
      { id: "faq-recruiters", label: "Questions from recruiters" },
    ],
    today: "What runs today, and what does not yet",
  },
  pl: {
    system: "System",
    skills: "Skille i agenci",
    label: "Sekcje strony",
    part: "Część",
    toMap: "Wróć do mapy strony",
    withChart: "z wykresem",
    chartSr: " (wykres)",
    counts: "Liczby systemu",
    shortLabel: "Mało czasu?",
    short: [
      { id: "in-30-seconds", label: "W 30 sekund" },
      { id: "faq-clients", label: "Pytania klientów" },
      { id: "faq-recruiters", label: "Pytania rekruterów" },
    ],
    longerLabel: "Masz więcej czasu?",
    longer: [
      { id: "in-3-minutes", label: "W 3 minuty" },
      { id: "in-15-minutes", label: "W 15 minut" },
      { id: "faq-clients", label: "Pytania klientów" },
      { id: "faq-recruiters", label: "Pytania rekruterów" },
    ],
    today: "Co działa dziś, a co jeszcze nie",
  },
};

// The router marks the active tab (aria-current="page"). `tab: undefined` plus explicitUndefined makes
// "The system" inactive on ?tab=skills; without it both links matched the same /claude path.
const TAB_ACTIVE = { includeSearch: true, explicitUndefined: true } as const;

function ClaudeTabs({ lang }: { lang: Lang }) {
  const t = TABS[lang];
  return (
    <nav className="hm-tabs" aria-label={t.label}>
      <Link
        to="/claude"
        search={(prev) => ({ ...prev, tab: undefined })}
        activeOptions={TAB_ACTIVE}
        className="hm-tab"
      >
        {t.system}
      </Link>
      <Link
        to="/claude"
        search={(prev) => ({ ...prev, tab: "skills" as const })}
        activeOptions={TAB_ACTIVE}
        className="hm-tab"
      >
        {t.skills}
      </Link>
    </nav>
  );
}

function ClaudeHead({ title, role, lang }: { title: string; role: string; lang: Lang }) {
  return (
    <>
      <header className="cv-head">
        <h1>{title}</h1>
        <p className="cv-role">{role}</p>
      </header>
      <ClaudeTabs lang={lang} />
    </>
  );
}

function ItemList({ items }: { items: Item[] }) {
  return (
    <ul className="cv-list">
      {items.map((it) => (
        <li key={it.label}>
          <b>{it.label}</b> {it.body}
        </li>
      ))}
    </ul>
  );
}

/** The small square that marks a section with a chart, in the page map and beside a folded title. */
function ChartMark({ lang }: { lang: Lang }) {
  return (
    <span className="pm-fig" title={TABS[lang].withChart}>
      <span className="sr-only">{TABS[lang].chartSr}</span>
    </span>
  );
}

/**
 * The page map: every part as a card, every section in it as a link. On a wide screen it is the table of
 * contents and the overview in one. On a phone the folded article shows that shape by itself, so the map
 * folds too.
 */
function PageMap({ c, lang, mode }: { c: Content; lang: Lang; mode: FoldMode }) {
  return (
    <FoldSection
      mode={mode}
      lang={lang}
      id="page-map"
      title={c.mapTitle}
      gist={firstSentence(c.mapLead)}
    >
      <p className="ai-lead">{c.mapLead}</p>
      <nav aria-label={c.tocLabel}>
        <ol className="pm-grid">
          {c.parts.map((p, i) => {
            const secs = c.sections.filter((s) => s.part === i);
            return (
              <li key={p.title} className="pm-card">
                <a className="pm-head" href={`#part-${i + 1}`}>
                  <span className="pm-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="pm-title">{p.title}</span>
                </a>
                <p className="pm-blurb">{p.blurb}</p>
                <ol className="pm-links">
                  {secs.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`}>{s.title}</a>
                      {s.figure && <ChartMark lang={lang} />}
                    </li>
                  ))}
                </ol>
              </li>
            );
          })}
        </ol>
      </nav>
    </FoldSection>
  );
}

function PartDivider({ c, i, lang, mode }: { c: Content; i: number; lang: Lang; mode: FoldMode }) {
  const t = TABS[lang];
  // the words of the band come in as it does; the band itself stays, so no hole shows behind it
  const rise = mode === "phone" ? "" : undefined;
  return (
    <div className="pm-divider" id={`part-${i + 1}`}>
      <span className="pm-divider-n">
        {t.part} {i + 1} / {c.parts.length}
      </span>
      <h2 className="pm-divider-t" data-rise={rise}>
        {c.parts[i].title}
      </h2>
      {mode !== "wide" && (
        <p className="pm-divider-b" data-rise={rise}>
          {c.parts[i].blurb}
        </p>
      )}
      <a className="pm-divider-up" href="#page-map" aria-label={t.toMap}>
        ↑
      </a>
    </div>
  );
}

function SectionBlock({
  s,
  next,
  c,
  lang,
  mode,
}: {
  s: Section;
  next?: Section;
  c: Content;
  lang: Lang;
  mode: FoldMode;
}) {
  const explained = s.figure ? c.explain[s.figure] : undefined;
  // the HTML before the script carries both shapes of a wide drawing and the CSS shows the right one
  const figure =
    s.figure &&
    (mode === "server" && COLUMN_FIGURES.has(s.figure) ? (
      <>
        <div className="fold-wide">
          <Figure k={s.figure} f={c.figures} />
        </div>
        <div className="fold-narrow">
          <Figure k={s.figure} f={c.figures} phone />
        </div>
      </>
    ) : (
      <Figure k={s.figure} f={c.figures} phone={mode === "phone"} />
    ));
  return (
    <FoldSection
      mode={mode}
      lang={lang}
      id={s.id}
      title={s.title}
      gist={gistOf(s, s.figure && c.figures[s.figure].caption)}
      mark={s.figure && <ChartMark lang={lang} />}
      next={next}
      className="cv-sec ai-sec"
    >
      {s.lead && <p className="ai-lead">{s.lead}</p>}
      {explained?.length ? (
        <ExplainedFigure items={explained} ui={c.explainUi}>
          {figure}
        </ExplainedFigure>
      ) : (
        figure
      )}
      {s.paragraphs?.map((p, i) => (
        // static copy, never reordered: the position is a stable key
        <p key={`${s.id}-${String(i)}`}>{p}</p>
      ))}
      {s.code && (
        <ul className="cv-list">
          {s.code.map((line) => (
            <li key={line}>
              <code>{line}</code>
            </li>
          ))}
        </ul>
      )}
      {s.items &&
        (mode === "phone" && isLongList(s.items) ? (
          <Faq items={asQuestions(s.items)} />
        ) : (
          <ItemList items={s.items} />
        ))}
      {s.faq && <Faq items={s.faq} />}
      {s.link && (
        <p>
          <a href={s.link.href} target="_blank" rel="noopener noreferrer">
            {s.link.text}
          </a>
        </p>
      )}
    </FoldSection>
  );
}

/** What the page is about, with the counts. On a phone the long text folds and the counts stay. */
function Intro({ c, lang, mode }: { c: Content; lang: Lang; mode: FoldMode }) {
  const rest = (
    <>
      <p>
        <a className="ai-repo" href={REPO_URL} target="_blank" rel="noopener noreferrer">
          {c.repoCta}
        </a>
      </p>
      <div className="ai-stats ai-stats-8" role="group" aria-label={TABS[lang].counts}>
        {c.stats.map((s) => (
          <div key={s.label} className="ai-stat" data-rise={mode === "phone" ? "" : undefined}>
            <span className="ai-stat-n">{s.n}</span>
            <span className="ai-stat-l">{s.label}</span>
          </div>
        ))}
      </div>
      <p className="ai-stats-note">{c.statsNote}</p>
    </>
  );
  if (mode === "wide") {
    return (
      <>
        <p className="ai-lead">{c.versionLine}</p>
        <section className="cv-sec ai-sec">
          <p>{c.intro}</p>
          {rest}
        </section>
      </>
    );
  }
  return (
    <>
      <FoldSection
        mode={mode}
        lang={lang}
        id="what-runs-today"
        title={TABS[lang].today}
        gist={firstSentence(c.intro)}
        className="fold-quiet"
      >
        <p className="ai-lead">{c.versionLine}</p>
        <p>{c.intro}</p>
      </FoldSection>
      <section className="cv-sec ai-sec">{rest}</section>
    </>
  );
}

/** Phone only: the whole system in 30 seconds on the first two screens, then the longer ways to tell it. */
function PhoneStart({ c, lang }: { c: Content; lang: Lang }) {
  const t = TABS[lang];
  const short = c.sections.find((s) => s.id === "in-30-seconds");
  return (
    <div className="ph-start">
      {short && (
        <section className="ph-short" aria-labelledby="short-title">
          <h2 id="short-title">{short.title}</h2>
          {short.paragraphs?.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </section>
      )}
      <nav className="ph-paths" aria-label={t.longerLabel}>
        <span>{t.longerLabel}</span>
        {t.longer.map((x) => (
          <a key={x.id} href={`#${x.id}`}>
            {x.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

/**
 * A link into a folded section opens it: a shared address, the page map, the contents, the command palette.
 * The router's hash is read as well, because its navigation fires no hashchange (as on /case-studies).
 */
function useOpenLinked(mode: FoldMode) {
  const hash = useRouterState({ select: (s) => s.location.hash });
  // before the next paint: until now the CSS held the linked section open (.fold-wait in site.css)
  useLayoutEffect(() => {
    if (mode !== "phone") return;
    const id = hashToId(hash);
    const title = document.getElementById(id)?.closest("summary");
    const letGo = revealId(id, document) && title ? holdPlace(title) : undefined;
    const onHashChange = () => {
      revealId(hashToId(window.location.hash), document, { focus: true });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => {
      letGo?.();
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [hash, mode]);

  // the same link a second time changes no address, so nothing above hears it
  return (e: MouseEvent) => {
    const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
    const to = link?.getAttribute("href");
    if (mode === "phone" && to && to === window.location.hash) {
      revealId(hashToId(to), document, { focus: true });
    }
  };
}

function ClaudePage() {
  const { tab, lang: asked } = Route.useSearch();
  // a language in the address counts on the server already: its text does not change under the reader
  const [lang] = useLang(asked ?? "en");
  const mode = useFoldMode();
  const onLink = useOpenLinked(mode);
  const c = CONTENT[lang];

  if (tab === "skills") {
    return (
      <main className="cv-page" lang={lang}>
        <article className="cv-paper" onClick={onLink}>
          <ClaudeHead title={c.title} role={c.role} lang={lang} />
          <SkillsTab lang={lang} mode={mode} />
        </article>
      </main>
    );
  }

  return (
    <main className="cv-page" lang={lang}>
      <div className="read-progress" aria-hidden="true" />
      <article className="cv-paper" onClick={onLink}>
        <ClaudeHead title={c.title} role={c.role} lang={lang} />
        {mode !== "wide" && <PhoneStart c={c} lang={lang} />}
        {mode !== "phone" && (
          <nav className="ai-short" aria-label={TABS[lang].shortLabel}>
            <span>{TABS[lang].shortLabel}</span>
            {TABS[lang].short.map((x) => (
              <a key={x.id} href={`#${x.id}`}>
                {x.label}
              </a>
            ))}
          </nav>
        )}
        <Intro c={c} lang={lang} mode={mode} />

        <PageMap c={c} lang={lang} mode={mode} />

        {c.sections.map((s, idx) => (
          <Fragment key={s.id}>
            {(idx === 0 || c.sections[idx - 1].part !== s.part) && (
              <PartDivider c={c} i={s.part} lang={lang} mode={mode} />
            )}
            <SectionBlock s={s} next={c.sections[idx + 1]} c={c} lang={lang} mode={mode} />
          </Fragment>
        ))}

        <p className="ai-colophon">{c.colophon}</p>
        <ContentsBar c={c} lang={lang} mode={mode} />
      </article>
    </main>
  );
}
