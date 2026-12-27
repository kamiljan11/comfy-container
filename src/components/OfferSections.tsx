import {
  Fragment,
  lazy,
  Suspense,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { HOME_WORK } from "../content/homeWork";
import { T, type Lang } from "../i18n";
import { SERVICE_GROUPS, SERVICES, pickHomePains } from "../data/services";
import { useMedia } from "../hooks/useMedia";
import { langHref } from "../lib/langHref";
import { HEADER } from "../lib/pageFold";
import { scrollToShow, solutionOrder } from "../lib/solutionOrder";
import { PainIcon } from "./PainIcon";
import { SectionHead } from "./SectionHead";
import { SwipeRow } from "./SwipeRow";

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
        <SwipeRow hint={HOME_WORK[lang].tools.swipe}>
          <div className="pains-grid">
            {pains.map((p) => (
              <a key={p.slug} data-card className="pain-card" href={serviceHref(p.slug, lang)}>
                <span className="pain-head">
                  <PainIcon slug={p.slug} />
                  <span className="pain-tag">{p.tag}</span>
                </span>
                <h3 className="pain-title">{p.title}</h3>
                <p className="pain-body">{p.body}</p>
              </a>
            ))}
          </div>
        </SwipeRow>
      </div>
    </section>
  );
}

const STEP: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

/** The drawings of the service pages, fetched only where one is shown. */
const Illustration = lazy(() =>
  import("./illustrations").then((m) => ({ default: m.Illustration })),
);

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

  // on a phone the text opens under the row that was tapped (`order` in site.css). It leaves another row in
  // the same moment, so the tapped name is kept where the finger is, and then the whole text is brought
  // into sight.
  const order = solutionOrder(SERVICE_GROUPS[lang].map((g) => g.list.length));
  const panel = useRef<HTMLDivElement>(null);
  const tapped = useRef<{ el: HTMLElement; top: number } | null>(null);
  const tap = (i: number, el: HTMLElement) => {
    if (window.matchMedia(NARROW).matches && i !== active)
      tapped.current = { el, top: el.getBoundingClientRect().top };
    setActive(i);
  };
  useLayoutEffect(() => {
    const from = tapped.current;
    tapped.current = null;
    if (!from || !panel.current) return;
    window.scrollBy({ top: from.el.getBoundingClientRect().top - from.top, behavior: "instant" });
    const by = scrollToShow({
      top: from.el.getBoundingClientRect().top,
      bottom: panel.current.getBoundingClientRect().bottom,
      from: HEADER,
      to: window.innerHeight,
    });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (by > 0) window.scrollBy({ top: by, behavior: still ? "instant" : "smooth" });
  }, [active]);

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
                  <span
                    className="sol-group"
                    aria-hidden="true"
                    style={{ "--at": order.tabs[i] - 1 } as CSSProperties}
                  >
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
                  style={{ "--at": order.tabs[i] } as CSSProperties}
                  onClick={(e) => tap(i, e.currentTarget)}
                >
                  <span className="sol-num">{String(i + 1).padStart(2, "0")}</span>
                  {s.navLabel}
                </button>
              </Fragment>
            ))}
          </div>
          <div
            ref={panel}
            className="sol-panel"
            style={{ "--at": order.panel[active] } as CSSProperties}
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
            {/* a new key for each service: on a phone its words come in softly after the tap */}
            <div className="sol-words" key={current.slug}>
              <h3 className="sol-h">{current.h1}</h3>
              <p className="sol-lead">{current.lead}</p>
              <a className="btn-ghost sol-cta" href={serviceHref(current.slug, lang)}>
                {t.more}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
