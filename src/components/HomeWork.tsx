import type { FocusEvent } from "react";
import { HOME_WORK } from "../content/homeWork";
import {
  HOME_SYSTEMS,
  HOME_TOOLS,
  PROJECTS,
  type SystemProject,
  type ToolProject,
} from "../data/projects";
import { T, type Lang } from "../i18n";
import { caseStudyHref, repoName, toolLinks } from "../lib/homeLinks";
import { langHref } from "../lib/langHref";
import { SOCIAL } from "../lib/social";
import { localizeYears } from "../lib/years";
import { SectionHead } from "./SectionHead";

/**
 * The projects on the homepage, in two kinds that look different on purpose: systems built for
 * companies are rows that lead to their case study, public tools are cards with a picture and a link
 * to the thing itself. Which project is which: `home` in src/data/projects.json.
 */

const external = { target: "_blank", rel: "noreferrer" } as const;

/** In the swipe rows of a phone the browser leaves a focused card half outside; this brings it in whole. */
const showFocused = (e: FocusEvent<HTMLElement>) => {
  if (e.target.matches(":focus-visible"))
    e.target.closest(".work-row, .tool")?.scrollIntoView({ inline: "center", block: "nearest" });
};

function SystemRow({ p, lang }: { p: SystemProject; lang: Lang }) {
  const t = HOME_WORK[lang];
  const inner = (
    <>
      <div className="work-logo">
        <img src={p.logo} alt="" loading="lazy" decoding="async" width="36" height="36" />
      </div>
      <div>
        <div className="work-head">
          <h4 className="work-name">{t.names[p.id] ?? p.name}</h4>
          <div className="work-year">{localizeYears(p.year, lang)}</div>
        </div>
        <p className="work-outcome">{T[lang].projects[p.id].outcome}</p>
      </div>
      <svg
        className="work-arrow"
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2 7h10M8 3l4 4-4 4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </>
  );
  return p.caseStudy ? (
    <a className="work-row work-row-link" href={caseStudyHref(p.caseStudy, lang)}>
      {inner}
    </a>
  ) : (
    <div className="work-row">{inner}</div>
  );
}

function ToolCard({ p, lang }: { p: ToolProject; lang: Lang }) {
  const t = HOME_WORK[lang];
  const name = t.names[p.id] ?? p.name;
  const open = t.open[p.id];
  // a tool without a page of its own is opened on GitHub, so that link says what to do there
  const words = { open, code: p.site ? t.code : open, caseStudy: t.caseStudy };
  const shot = t.shots[p.id];
  return (
    <li className="tool">
      <img
        className="tool-shot"
        src={shot.src}
        alt={shot.alt}
        loading="lazy"
        decoding="async"
        width="960"
        height="540"
      />
      <div className="tool-text">
        <h4 className="work-name">{name}</h4>
        <p className="work-outcome">{T[lang].projects[p.id].outcome}</p>
        <p className="tool-links">
          {toolLinks(p, lang).map((l) => (
            <a
              key={l.kind}
              href={l.href}
              aria-label={`${words[l.kind]}: ${name}`}
              {...(l.external ? external : {})}
            >
              {words[l.kind]}
            </a>
          ))}
        </p>
      </div>
    </li>
  );
}

export function HomeWork({ lang }: { lang: Lang }) {
  const t = HOME_WORK[lang];
  const more = PROJECTS.flatMap((p) => {
    const text = t.more.items[p.id];
    return text && p.writeUp ? [{ id: p.id, href: p.writeUp, text }] : [];
  });
  return (
    <section className="work" id="work">
      <div className="container">
        <SectionHead station="work" label={t.label} title={t.title} lead={t.lead} />

        <div className="work-kind">
          <h3>{t.systems.title}</h3>
          <p>{t.systems.note}</p>
          <a href={langHref("/case-studies", lang)}>{t.systems.all} →</a>
        </div>
        <div className="work-table" onFocus={showFocused}>
          {HOME_SYSTEMS.map((p) => (
            <SystemRow key={p.id} p={p} lang={lang} />
          ))}
        </div>

        <div className="work-swipe-hint" aria-hidden="true">
          {t.tools.swipe} →
        </div>

        <div className="work-kind">
          <h3>{t.tools.title}</h3>
          <p>{t.tools.note}</p>
        </div>
        <ul className="tools" onFocus={showFocused}>
          {HOME_TOOLS.map((p) => (
            <ToolCard key={p.id} p={p} lang={lang} />
          ))}
        </ul>
        <div className="work-swipe-hint" aria-hidden="true">
          {t.tools.swipe} →
        </div>
        <div className="work-more">
          <h4>{t.more.title}</h4>
          <ul>
            {more.map((m) => (
              <li key={m.id}>
                <a href={m.href} {...external}>
                  <b>{repoName(m.href)}</b> {m.text}
                </a>
              </li>
            ))}
            <li>
              <a href={SOCIAL.github} {...external} className="work-more-all">
                {t.more.all} →
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
