import { Fragment, lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { T, type Lang } from "../i18n";
import { SERVICE_GROUPS, SERVICES, pickHomePains } from "../data/services";
import { langHref } from "../lib/langHref";
import { PainIcon } from "./PainIcon";
import { SectionHead } from "./SectionHead";

/**
 * The homepage's offer block, in the order a buyer thinks: first the problem
 * they recognise, then the ways it gets solved. Both read from SERVICES, so
 * the /uslugi pages stay the single source of the copy — editing a service
 * there updates the card and the tab here.
 *
 * Links carry ?lang= because the homepage can be in a language that was only
 * set by the URL and never saved, and /uslugi would otherwise fall back to the
 * browser language.
 */

const serviceHref = (slug: string, lang: Lang) => langHref(`/uslugi/${slug}`, lang);

export function PainGrid({ lang }: { lang: Lang }) {
  const t = T[lang].pains;
  // "Problems I get called in for": true of the systems, not yet of the AI services (services.ts)
  const pains = SERVICE_GROUPS[lang]
    .filter((g) => g.id === "systems")
    .flatMap((g) => pickHomePains(g.list));
  return (
    <section className="pains" id="problems">
      <div className="container">
        <SectionHead station="problems" {...t} />
        <div className="pains-grid">
          {pains.map((p) => (
            <a key={p.slug} className="pain-card" href={serviceHref(p.slug, lang)}>
              <span className="pain-head">
                <PainIcon slug={p.slug} />
                <span className="pain-tag">{p.tag}</span>
              </span>
              <h3 className="pain-title">{p.title}</h3>
              <p className="pain-body">{p.body}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEP: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

/** The drawings of the service pages, fetched only where one is shown. */
const Illustration = lazy(() =>
  import("./illustrations").then((m) => ({ default: m.Illustration })),
);

/** Whether the window fits the query; nothing until the browser has said so (the server cannot know). */
function useMedia(query: string): boolean | undefined {
  const [fits, setFits] = useState<boolean>();
  useEffect(() => {
    const mq = window.matchMedia(query);
    const sync = () => setFits(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [query]);
  return fits;
}

/** Same breakpoint as the CSS that turns the tab column into rows of chips. */
const NARROW = "(max-width: 900px)";
/** Same breakpoint as the CSS of the pages on a computer ("One composed page" in site.css). */
const WIDE = "(min-width: 1001px)";

export function SolutionTabs({ lang }: { lang: Lang }) {
  const t = T[lang].solutions;
  const list = SERVICES[lang];
  const groupStart = new Map(SERVICE_GROUPS[lang].map((g) => [g.list[0]?.slug, g.title]));
  const [active, setActive] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  // a column on desktop and rows of chips below 900px: aria-orientation has to say which, or a screen
  // reader announces a vertical list to somebody who moves through it sideways
  const orientation = useMedia(NARROW) ? "horizontal" : "vertical";
  // beside ten rows the text alone left half of the panel's height empty; a phone does not fetch it
  const withDrawing = useMedia(WIDE);
  // both languages list the same services (services.test.ts), so an index is always valid here
  const current = list[active] ?? list[0];

  const select = (i: number) => {
    setActive(i);
    tabs.current[i]?.focus();
  };

  // roving tabindex: arrows move between tabs (both axes, so the chip row on
  // a phone works too), Home/End jump to the ends, Tab leaves the list
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = list.length - 1;
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      select(e.key === "Home" ? 0 : last);
      return;
    }
    const step = STEP[e.key];
    if (!step) return;
    e.preventDefault();
    select((active + step + list.length) % list.length);
  };

  return (
    <section className="solutions" id="solutions">
      <div className="container">
        <SectionHead station="solutions" {...t} />
        <div className="sol-wrap">
          <div className="sol-tabs" role="tablist" aria-orientation={orientation} onKeyDown={onKey}>
            {list.map((s, i) => (
              <Fragment key={s.slug}>
                {/* a tab list may hold only tabs, so the name of the part is for the eye */}
                {groupStart.has(s.slug) && (
                  <span className="sol-group" aria-hidden="true">
                    {groupStart.get(s.slug)}
                  </span>
                )}
                <button
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`sol-tab-${s.slug}`}
                  aria-selected={i === active}
                  aria-controls="sol-panel"
                  tabIndex={i === active ? 0 : -1}
                  className={`sol-tab${i === active ? " active" : ""}`}
                  onClick={() => setActive(i)}
                >
                  <span className="sol-num">{String(i + 1).padStart(2, "0")}</span>
                  {s.navLabel}
                </button>
              </Fragment>
            ))}
          </div>
          <div
            className="sol-panel"
            role="tabpanel"
            id="sol-panel"
            aria-labelledby={`sol-tab-${current.slug}`}
          >
            {withDrawing && (
              <div className="sol-art">
                <Suspense fallback={null}>
                  <Illustration slug={current.slug} lang={lang} />
                </Suspense>
              </div>
            )}
            <h3 className="sol-h">{current.h1}</h3>
            <p className="sol-lead">{current.lead}</p>
            <a className="btn-ghost sol-cta" href={serviceHref(current.slug, lang)}>
              {t.more}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
