import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import slwCss from "../slowniczek.css?url";
import { ENTRIES } from "../content/slowniczek";
import {
  form,
  hero,
  LEVEL_NAMES,
  LEVELS,
  meta,
  SITE_URL,
  TITLE,
  ui,
} from "../content/slowniczek/pl";
import { SOCIAL } from "../lib/social";
import { CATEGORIES, CATEGORY_IDS, type CategoryId, type Level } from "../lib/slowniczek/entry";
import {
  dayKey,
  groupAZ,
  pickRandom,
  searchEntries,
  wordOfDay,
  type Filter,
} from "../lib/slowniczek/logic";
import { pageMeta } from "../lib/seo";
import { EntryMeta } from "../components/slowniczek/EntryView";
import { SuggestForm } from "../components/slowniczek/SuggestForm";
import { InstallButton, NoEnglishYet, SlowniczekPwa } from "../components/slowniczek/SlowniczekPwa";
import { pwaHead } from "../lib/slowniczek/pwa";
import type { SuggestKind } from "../server/slowniczekSuggest.server";

/**
 * /slowniczek: the dictionary of hard AI and IT words (ADR 0013). Word of the day, random word,
 * search, category and level filters, A-Z, and the "Współtwórz słowniczek" form (#zglos).
 * ?zglos=blad&haslo=<slug> opens the form as an error report for that entry.
 */
export const Route = createFileRoute("/slowniczek/")({
  validateSearch: (s: Record<string, unknown>): { zglos?: SuggestKind; haslo?: string } => ({
    ...(s.zglos === "blad" ? { zglos: "blad" as const } : {}),
    ...(typeof s.haslo === "string" && /^[a-z0-9-]{1,60}$/.test(s.haslo) ? { haslo: s.haslo } : {}),
  }),
  // the day is fixed on the server and shipped with the page, so the first client render matches it
  loader: () => ({ day: dayKey(new Date()) }),
  head: () => ({
    meta: [
      ...pageMeta({
        title: meta.title,
        description: meta.description,
        url: `${SITE_URL}/slowniczek`,
        locale: "pl_PL",
      }),
      ...pwaHead.meta,
    ],
    links: [
      { rel: "stylesheet", href: slwCss },
      { rel: "canonical", href: `${SITE_URL}/slowniczek` },
      ...pwaHead.links,
    ],
  }),
  component: SlowniczekPage,
});

const ALL: Filter = { q: "", category: "all", level: "all" };

function SlowniczekPage() {
  const { day } = Route.useLoaderData();
  const { zglos, haslo } = Route.useSearch();
  const [current, setCurrent] = useState(() => wordOfDay(ENTRIES, day));
  const [isToday, setIsToday] = useState(true);
  const [f, setF] = useState<Filter>(ALL);

  // a page kept open past midnight, or opened offline from an old copy, moves to today's word
  useEffect(() => {
    const today = dayKey(new Date());
    if (today !== day) setCurrent(wordOfDay(ENTRIES, today));
  }, [day]);

  const results = useMemo(() => searchEntries(ENTRIES, f), [f]);
  const filtering = f.q.trim() !== "" || f.category !== "all" || f.level !== "all";
  // with a typed query the list is one block in order of relevance (best match first); otherwise A-Z
  const searching = f.q.trim() !== "";
  const groups = useMemo(
    () => (searching ? [{ letter: "", entries: results }] : groupAZ(results)),
    [results, searching],
  );
  const reportFor = haslo ? (ENTRIES.find((e) => e.slug === haslo)?.haslo ?? "") : "";

  function onRandom() {
    setCurrent(pickRandom(ENTRIES, current?.slug, Math.random()));
    setIsToday(false);
  }

  return (
    <main className="slw-page" lang="pl">
      <NoEnglishYet />
      <SlowniczekPwa />
      <header className="slw-mast">
        <div className="slw-wrap">
          <p className="slw-vol">
            {ui.volume} · {ui.count(ENTRIES.length)}
          </p>
          <h1 className="slw-title">{TITLE}</h1>
          <p className="slw-sub">{hero.sub}</p>
          <p className="slw-plain">{hero.plain}</p>
        </div>
      </header>

      <section className="slw-wrap slw-top" aria-label={ui.dayLabel}>
        {current && (
          <div className="slw-day" key={current.slug}>
            <p className="slw-day-label">{isToday ? ui.dayLabel : ui.randomLabel}</p>
            <h2 className="slw-head">
              <Link to="/slowniczek/$slug" params={{ slug: current.slug }}>
                {current.haslo}
              </Link>
            </h2>
            <EntryMeta e={current} />
            <p className="slw-short">{current.krotko}</p>
            <div className="slw-pair slw-pair-day">
              <p className="slw-weak">
                <b>{ui.weak}:</b> {current.prompty[0].slabo}
              </p>
              <p className="slw-better">
                <b>{ui.better}:</b> {current.prompty[0].lepiej}
              </p>
            </div>
            <div className="slw-actions">
              <button type="button" className="slw-btn" onClick={onRandom}>
                {ui.random}
              </button>
              <Link
                className="slw-btn slw-btn-2"
                to="/slowniczek/$slug"
                params={{ slug: current.slug }}
              >
                {ui.open}
              </Link>
            </div>
          </div>
        )}
        <div className="slw-intro">
          <p className="slw-lead">{hero.lead}</p>
          <p>{hero.more}</p>
          <p className="slw-series">
            {hero.series} {hero.followBefore}
            <a href={SOCIAL.youtube} target="_blank" rel="noopener noreferrer">
              {hero.followLink}
            </a>
            {hero.followAfter}
          </p>
          <InstallButton />
        </div>
      </section>

      <section className="slw-wrap slw-browse" aria-labelledby="slw-az">
        <h2 id="slw-az" className="slw-h2">
          {ui.azLabel}
        </h2>
        <div className="slw-filters">
          <label className="slw-search">
            <span>{ui.searchLabel}</span>
            <input
              id="slw-q"
              type="search"
              value={f.q}
              placeholder={ui.searchPlaceholder}
              onChange={(e) => setF({ ...f, q: e.target.value })}
              autoComplete="off"
              enterKeyHint="search"
            />
          </label>
          <label className="slw-select">
            <span>{ui.categoryLabel}</span>
            <select
              id="slw-cat"
              value={f.category}
              onChange={(e) => setF({ ...f, category: e.target.value as CategoryId | "all" })}
            >
              <option value="all">{ui.all}</option>
              {CATEGORY_IDS.map((c) => (
                <option key={c} value={c}>
                  {CATEGORIES[c].label}
                </option>
              ))}
            </select>
          </label>
          <label className="slw-select">
            <span>{ui.levelLabel}</span>
            <select
              id="slw-lvl"
              value={String(f.level)}
              onChange={(e) =>
                setF({
                  ...f,
                  level: e.target.value === "all" ? "all" : (Number(e.target.value) as Level),
                })
              }
            >
              <option value="all">{ui.all}</option>
              {([1, 2, 3] as const).map((l) => (
                <option key={l} value={l}>
                  {LEVEL_NAMES[l]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <details className="slw-levels" id="poziomy">
          <summary>{LEVELS.title}</summary>
          <ul>
            {([1, 2, 3] as const).map((l) => (
              <li key={l}>{LEVELS[l]}</li>
            ))}
          </ul>
          <p>{LEVELS.order}</p>
        </details>
        <p className="slw-count" aria-live="polite">
          {ui.count(results.length)}
        </p>
        {results.length === 0 ? (
          <p className="slw-empty">
            {ui.empty} <a href="#zglos">{form.title}</a>
          </p>
        ) : (
          <>
            {!filtering && (
              <nav className="slw-letters" aria-label={ui.lettersNav}>
                {groups.map((g) => (
                  <a key={g.letter} href={`#litera-${g.letter}`}>
                    {g.letter}
                  </a>
                ))}
              </nav>
            )}
            {groups.map((g) => (
              <section
                key={g.letter || "wyniki"}
                className="slw-group"
                id={g.letter ? `litera-${g.letter}` : undefined}
              >
                {g.letter && <h3 className="slw-letter">{g.letter}</h3>}
                <ul className="slw-list">
                  {g.entries.map((e) => (
                    <li key={e.slug}>
                      <Link to="/slowniczek/$slug" params={{ slug: e.slug }} className="slw-item">
                        <span className="slw-item-head">{e.haslo}</span>
                        <span className="slw-item-meta">
                          {e.czescMowy} · {CATEGORIES[e.kategoria].label} ·{" "}
                          <abbr title={LEVELS[e.poziom]}>{ui.levelShort(e.poziom)}</abbr>
                        </span>
                        <span className="slw-item-short">{e.krotko}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </section>

      <section className="slw-wrap slw-contrib" id="zglos" aria-labelledby="slw-form-h">
        <h2 id="slw-form-h" className="slw-h2">
          {form.title}
        </h2>
        <p>{form.lead}</p>
        <SuggestForm kind={zglos ?? "slowo"} word={reportFor} />
      </section>
    </main>
  );
}
