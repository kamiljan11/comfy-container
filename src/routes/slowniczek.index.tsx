import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import slwCss from "../slowniczek.css?url";
import { meta, SITE_URL, TITLE } from "../content/slowniczek/pl";
import { SOCIAL } from "../lib/social";
import { CATEGORY_IDS, type CategoryId, type Level } from "../lib/slowniczek/entry";
import {
  countByCategory,
  dayKey,
  groupAZ,
  listFilter,
  pickRandom,
  searchEntries,
  wordOfDay,
  type Filter,
} from "../lib/slowniczek/logic";
import { pageMeta } from "../lib/seo";
import { EntryMeta } from "../components/slowniczek/EntryView";
import { SearchJump } from "../components/slowniczek/SearchJump";
import { SuggestForm } from "../components/slowniczek/SuggestForm";
import { InstallButton, SlowniczekPwa } from "../components/slowniczek/SlowniczekPwa";
import { EnglishNote } from "../components/slowniczek/EnglishNote";
import { useDict } from "../components/slowniczek/useDict";
import { pwaHead } from "../lib/slowniczek/pwa";
import type { SuggestKind } from "../server/slowniczekSuggest.server";

/**
 * /slowniczek: the dictionary of hard AI and IT words (ADR 0013). Word of the day, random word,
 * search, category and level filters, A-Z, and the "Współtwórz słowniczek" form (#zglos).
 * ?zglos=blad&haslo=<slug> opens the form as an error report for that entry.
 */
export const Route = createFileRoute("/slowniczek/")({
  validateSearch: (
    s: Record<string, unknown>,
  ): { zglos?: SuggestKind; haslo?: string; dzial?: CategoryId } => ({
    ...(s.zglos === "blad" ? { zglos: "blad" as const } : {}),
    // the open category lives in the address, so the phone's back button returns to the tiles
    ...(CATEGORY_IDS.includes(s.dzial as CategoryId) ? { dzial: s.dzial as CategoryId } : {}),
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
        image: `${SITE_URL}/og/slowniczek/index.jpg`,
        imageAlt: `${TITLE}: trudne słowa z AI i IT po ludzku`,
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

type Narrow = { q: string; level: Level | "all" };
const NONE: Narrow = { q: "", level: "all" };

function SlowniczekPage() {
  const { day } = Route.useLoaderData();
  const { zglos, haslo, dzial } = Route.useSearch();
  const navigate = Route.useNavigate();
  const d = useDict();
  const ENTRIES = d.entries;
  const {
    ui,
    hero,
    form,
    mapa,
    levels: LEVELS,
    levelNames: LEVEL_NAMES,
    categories: CATEGORIES,
    title: TITLE_SHOWN,
  } = d.t;
  // the shown word is kept as a slug, so a language switch shows the same word in the other language
  const [currentSlug, setCurrentSlug] = useState(() => wordOfDay(ENTRIES, day)?.slug);
  const current = currentSlug ? d.get(currentSlug) : undefined;
  const [isToday, setIsToday] = useState(true);
  const [n, setN] = useState<Narrow>(NONE);
  const f: Filter = { ...n, category: dzial ?? "all" };
  const listRef = useRef<HTMLHeadingElement>(null);

  // a page kept open past midnight, or opened offline from an old copy, moves to today's word
  useEffect(() => {
    const today = dayKey(new Date());
    if (today !== day) setCurrentSlug(wordOfDay(ENTRIES, today)?.slug);
  }, [day, ENTRIES]);

  // tiles first, a list only for a typed query or an open category (listFilter)
  const shown = listFilter(f);
  const results = useMemo(() => {
    const s = listFilter({ q: n.q, level: n.level, category: dzial ?? "all" });
    return s ? searchEntries(ENTRIES, s) : [];
  }, [n.q, n.level, dzial, ENTRIES]);
  const counts = useMemo(() => countByCategory(ENTRIES, n.level), [n.level, ENTRIES]);
  // with a typed query the list is one block in order of relevance (best match first); otherwise A-Z
  const searching = n.q.trim() !== "";
  const groups = useMemo(
    () => (searching ? [{ letter: "", entries: results }] : groupAZ(results)),
    [results, searching],
  );

  const tilesRef = useRef<HTMLHeadingElement>(null);
  // the clicked tile or back button disappears, so focus moves to the new view's heading
  // (keyboard and screen reader users would otherwise land on <body>)
  function openCategory(c: CategoryId | undefined) {
    void navigate({ search: (s) => ({ ...s, dzial: c }), resetScroll: false });
    setN({ ...n, q: "" });
    requestAnimationFrame(() => {
      const target = c ? listRef.current : tilesRef.current;
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start" });
    });
  }

  const reportFor = haslo ? (ENTRIES.find((e) => e.slug === haslo)?.haslo ?? "") : "";

  // categories the random word is drawn from; all of them until the reader unticks some
  const [drawFrom, setDrawFrom] = useState<ReadonlySet<CategoryId>>(() => new Set(CATEGORY_IDS));
  function toggleDraw(c: CategoryId) {
    const next = new Set(drawFrom);
    if (next.has(c)) next.delete(c);
    else next.add(c);
    setDrawFrom(next);
  }
  function onRandom() {
    const pool = ENTRIES.filter((e) => drawFrom.has(e.kategoria));
    const next = pickRandom(pool, current?.slug, Math.random());
    if (!next) return;
    setCurrentSlug(next.slug);
    setIsToday(false);
  }

  return (
    <main className="slw-page" lang={d.t.lang}>
      <EnglishNote />
      <SlowniczekPwa />
      <header className="slw-mast">
        <div className="slw-wrap">
          <p className="slw-vol">
            {ui.volume} · {ui.count(ENTRIES.length)}
          </p>
          <h1 className="slw-title">{TITLE_SHOWN}</h1>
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
              <button
                type="button"
                className="slw-btn"
                onClick={onRandom}
                disabled={drawFrom.size === 0}
              >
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
            <fieldset className="slw-draw">
              <legend>{ui.drawFrom}</legend>
              <div className="slw-chips">
                {CATEGORY_IDS.map((c) => (
                  <label key={c} className="slw-chip">
                    <input
                      type="checkbox"
                      checked={drawFrom.has(c)}
                      onChange={() => toggleDraw(c)}
                    />
                    <span>{CATEGORIES[c].label}</span>
                  </label>
                ))}
              </div>
              {drawFrom.size === 0 && <small className="slw-hint">{ui.drawNone}</small>}
            </fieldset>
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
        <h2 id="slw-az" className="slw-h2" ref={tilesRef} tabIndex={-1}>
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
              onChange={(e) => setN({ ...n, q: e.target.value })}
              autoComplete="off"
              enterKeyHint="search"
            />
          </label>
          <label className="slw-select">
            <span>{ui.levelLabel}</span>
            <select
              id="slw-lvl"
              value={String(n.level)}
              onChange={(e) =>
                setN({
                  ...n,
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
        <div className="slw-tools">
          <details className="slw-levels" id="poziomy">
            <summary>{LEVELS.title}</summary>
            <ul>
              {([1, 2, 3] as const).map((l) => (
                <li key={l}>{LEVELS[l]}</li>
              ))}
            </ul>
            <p>{LEVELS.order}</p>
          </details>
          <p className="slw-map-link">
            <Link className="slw-btn slw-btn-2" to="/slowniczek/mapa">
              {mapa.linkFromIndex} →
            </Link>
          </p>
        </div>
        {!shown ? (
          <ul className="slw-tiles fill-rows" aria-label={ui.categoriesNav}>
            {CATEGORY_IDS.map((c) => (
              <li key={c}>
                <button type="button" className="slw-tile" onClick={() => openCategory(c)}>
                  <span className="slw-tile-name">{CATEGORIES[c].label}</span>
                  <span className="slw-tile-count">{ui.count(counts[c])}</span>
                  <span className="slw-tile-hint">{CATEGORIES[c].hint}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <div className="slw-listhead">
              <h3 className="slw-h3" ref={listRef} tabIndex={-1}>
                {searching ? ui.results : CATEGORIES[f.category as CategoryId].label}
              </h3>
              <p className="slw-count" aria-live="polite">
                {ui.count(results.length)}
              </p>
              {!searching && (
                <button type="button" className="slw-back" onClick={() => openCategory(undefined)}>
                  {ui.allCategories}
                </button>
              )}
            </div>
            {results.length === 0 ? (
              <p className="slw-empty">
                {ui.empty} <a href="#zglos">{form.title}</a>
              </p>
            ) : (
              <>
                {!searching && groups.length > 3 && (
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
                          <Link
                            to="/slowniczek/$slug"
                            params={{ slug: e.slug }}
                            className="slw-item"
                          >
                            <span className="slw-item-head">{e.haslo}</span>
                            <span className="slw-item-meta">
                              {d.t.partOfSpeech[e.czescMowy]} · {CATEGORIES[e.kategoria].label} ·{" "}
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
      <SearchJump inputId="slw-q" endId="zglos" label={ui.searchLabel} />
    </main>
  );
}
