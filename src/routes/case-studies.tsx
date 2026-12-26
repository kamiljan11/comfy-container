import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { hashToId, openStudy } from "../lib/caseStudyHash";
import { useEffect, useState, type MouseEvent } from "react";
import { CASE_STUDIES, FEATURED, SECONDARY, type CaseStudy } from "../data/caseStudies";
import { usePageLang } from "../hooks/usePageLang";
import { type Lang } from "../i18n";
import { pageMeta } from "../lib/seo";
import { STUDY_TOPICS, type StudyTopic } from "../lib/studyTopics";

/** Approximate reading time from all prose fields (~200 wpm). */
function readMins(cs: CaseStudy): number {
  const words = [
    cs.problem,
    cs.context,
    cs.myRole,
    cs.build,
    cs.evals,
    cs.limitations,
    cs.results,
    cs.principle,
    ...cs.decisions.flatMap((d) => [d.decision, d.why, d.rejected, d.tradeoff]),
  ]
    .join(" ")
    .split(/\s+/).length;
  return Math.max(3, Math.round(words / 200));
}

const CS_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Kamil Jan Włodarczyk | Engineering Case Studies",
  url: "https://kamiljan.com/case-studies",
  hasPart: FEATURED.map((cs) => ({
    "@type": "Article",
    headline: cs.title,
    url: `https://kamiljan.com/case-studies#${cs.slug}`,
    author: { "@type": "Person", name: "Kamil Jan Włodarczyk" },
  })),
};

export const Route = createFileRoute("/case-studies")({
  head: () => ({
    meta: [
      ...pageMeta({
        title: "Kamil Jan Włodarczyk | Case Studies",
        description:
          "Engineering case studies by Kamil Jan Włodarczyk, AI automation & implementation engineer. How real production systems were built: the problem, the decisions and rejected alternatives, how I knew it worked, and the honest trade-offs.",
        url: "https://kamiljan.com/case-studies",
        image: "https://kamiljan.com/og/case-studies.png",
      }),
    ],
    links: [{ rel: "canonical", href: "https://kamiljan.com/case-studies" }],
  }),
  component: CaseStudiesPage,
});

/** Everything on the page that is not study copy. The studies themselves come
 *  from CASE_STUDIES[lang]; the route's meta stays English because the slug is. */
const UI: Record<
  Lang,
  {
    h1: string;
    intro: string;
    problem: string;
    context: string;
    role: string;
    decisions: string;
    why: string;
    rejected: string;
    tradeoff: string;
    build: string;
    evals: string;
    limitations: string;
    results: string;
    principle: string;
    min: string;
    backTop: string;
    close: string;
    topics: string;
    all: string;
    shown: string;
    more: string;
    moreSub: string;
    footTitle: string;
    footText: string;
    footCta: string;
    footMail: string;
  }
> = {
  en: {
    h1: "Case studies",
    intro:
      "Twenty-seven projects, each written up the same way: the problem, the decisions I made and the alternatives I rejected, how I knew it worked, and what I'd do differently. Open any one to read it in full.",
    problem: "The problem",
    context: "Context & constraints",
    role: "My role.",
    decisions: "The decisions that mattered",
    why: "Why",
    rejected: "Rejected",
    tradeoff: "Trade-off",
    build: "Building & deploying it",
    evals: "How I knew it worked",
    limitations: "What didn't work",
    results: "Results & impact",
    principle: "What I'd carry forward",
    min: "min",
    backTop: "↑ Back to top",
    close: "Close this one",
    topics: "Show only",
    all: "All",
    shown: "Projects on the list:",
    more: "More work",
    moreSub: "Shorter write-ups: same honesty, less depth.",
    footTitle: "Does one of these look like your company?",
    footText: "Tell me which one, and we will go through your process in a free 30-minute call.",
    footCta: "Book a free consultation",
    footMail: "or write to",
  },
  pl: {
    h1: "Realizacje",
    intro:
      "Dwadzieścia siedem projektów, każdy opisany tak samo: problem, decyzje, które podjąłem, i alternatywy, które odrzuciłem, skąd wiedziałem, że działa, i co zrobiłbym inaczej. Otwórz dowolny, żeby przeczytać całość.",
    problem: "Problem",
    context: "Kontekst i ograniczenia",
    role: "Moja rola.",
    decisions: "Decyzje, które miały znaczenie",
    why: "Dlaczego",
    rejected: "Odrzucone",
    tradeoff: "Kompromis",
    build: "Budowa i wdrożenie",
    evals: "Skąd wiedziałem, że działa",
    limitations: "Co nie zadziałało",
    results: "Wyniki i wpływ",
    principle: "Co zabieram dalej",
    min: "min",
    backTop: "↑ Do góry",
    close: "Zwiń ten opis",
    topics: "Pokaż tylko",
    all: "Wszystkie",
    shown: "Projekty na liście:",
    more: "Więcej prac",
    moreSub: "Krótsze opisy: ta sama szczerość, mniej głębi.",
    footTitle: "Któryś z tych projektów przypomina Twoją firmę?",
    footText: "Napisz który, a przejdziemy przez Twój proces na bezpłatnej, 30-minutowej rozmowie.",
    footCta: "Umów bezpłatną konsultację",
    footMail: "albo napisz na",
  },
};

/** Whitelisted proof domains mentioned in study prose, mapped to a URL that actually resolves. */
const PROOF_LINKS: Record<string, string> = {
  "journeyiceland.is": "https://www.journeyiceland.is",
  "flyt.is": "https://flyt.is",
  "quickfix.is": "https://quickfix.is",
  "reykjawwwik.is": "https://reykjawwwik.is",
  "garage.mountaincar.is": "https://garage.mountaincar.is",
  "mountaincar.is": "https://mountaincar.is",
  "kamiljan.com/case-studies": "https://kamiljan.com/case-studies",
  "kamiljan.com/slowniczek": "https://kamiljan.com/slowniczek",
  "github.com/kamiljan11/code-reading-quest": "https://github.com/kamiljan11/code-reading-quest",
  "github.com/kamiljan11/predict-then-verify": "https://github.com/kamiljan11/predict-then-verify",
  "github.com/kamiljan11/coding-higher-mind": "https://github.com/kamiljan11/coding-higher-mind",
  "github.com/kamiljan11/worktime-open": "https://github.com/kamiljan11/worktime-open",
  "github.com/kamiljan11/video-pipeline": "https://github.com/kamiljan11/video-pipeline",
  "github.com/kamiljan11/recording-studio": "https://github.com/kamiljan11/recording-studio",
  "github.com/kamiljan11/waiting-for-you": "https://github.com/kamiljan11/waiting-for-you",
};
const PROOF_RE = new RegExp(
  `(${Object.keys(PROOF_LINKS)
    .sort((a, b) => b.length - a.length)
    .map((d) => d.replace(/[.\\/]/g, "\\$&"))
    .join("|")})`,
  "g",
);

/** Render a prose chunk with whitelisted domains turned into live proof links. */
function linkify(p: string, key: number) {
  const segs = p.split(PROOF_RE);
  if (segs.length === 1) return <p key={key}>{p}</p>;
  return (
    <p key={key}>
      {segs.map((seg, i) =>
        PROOF_LINKS[seg] ? (
          <a key={i} href={PROOF_LINKS[seg]} target="_blank" rel="noopener noreferrer">
            {seg}
          </a>
        ) : (
          seg
        ),
      )}
    </p>
  );
}

/** Render a long field that may contain blank-line-separated paragraphs. */
function Paras({ text }: { text: string }) {
  const parts = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return <>{parts.map((p, i) => linkify(p, i))}</>;
}

/** A tag without the note in brackets, and the note: a closed card on a phone has room for the name only. */
function Tag({ text }: { text: string }) {
  const note = / \(.*\)$/.exec(text)?.[0] ?? "";
  return (
    <span className="cs-tag">
      {note ? text.slice(0, -note.length) : text}
      {note && <span className="cs-tag-note">{note}</span>}
    </span>
  );
}

/** Close a study from its end and stay at it: its card, not whatever slides up into its place. */
function closeStudy(e: MouseEvent<HTMLButtonElement>) {
  const study = e.currentTarget.closest("details");
  if (!study) return;
  study.open = false;
  study.scrollIntoView({ block: "start", behavior: "instant" });
  study.querySelector("summary")?.focus({ preventScroll: true });
}

function CaseStudiesPage() {
  // English slug, so the server renders English unless the address says ?lang=pl; the reader's
  // saved choice (or the header toggle) switches the studies and the labels together.
  const [lang] = usePageLang();
  const t = UI[lang];
  const studies = CASE_STUDIES[lang];

  // Open a collapsed study when it's linked from the TOC, a shared #hash or the
  // command palette. A router navigation re-renders with the new hash BEFORE it
  // pushes the URL (and pushState fires no hashchange), so the router's hash is
  // read here; the hashchange listener covers native jumps (plain #links, the
  // address bar).
  const hash = useRouterState({ select: (s) => s.location.hash });

  // a phone: the topic chosen above the list; a link to a study shows it whatever was chosen
  const [topic, setTopic] = useState<StudyTopic | null>(null);
  const chosen = STUDY_TOPICS.find((x) => x.id === topic);
  const [linked, setLinked] = useState({ id: "" });

  // once the whole list is there again: a study left out by the topic could not be scrolled to
  useEffect(() => {
    openStudy(linked.id, document);
  }, [linked]);

  useEffect(() => {
    const open = (id: string) => {
      if (!id) return;
      setTopic(null);
      setLinked({ id });
    };
    open(hashToId(hash));
    const onHashChange = () => {
      open(hashToId(window.location.hash));
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [hash]);

  return (
    <main className="cv-page">
      <div className="read-progress" aria-hidden="true" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(CS_SCHEMA) }}
      />
      <header className="cs-head">
        <h1>{t.h1}</h1>
        <p className="cs-intro">{t.intro}</p>
      </header>

      <div className="cs-topics" role="group" aria-label={t.topics}>
        <button type="button" aria-pressed={!chosen} onClick={() => setTopic(null)}>
          {t.all} <span>{studies.length}</span>
        </button>
        {STUDY_TOPICS.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === topic}
            onClick={() => setTopic(x.id === topic ? null : x.id)}
          >
            {x.label[lang]} <span>{x.slugs.size}</span>
          </button>
        ))}
        <p role="status">{chosen && `${t.shown} ${String(chosen.slugs.size)}`}</p>
      </div>

      {studies.map((cs, i) => (
        <details
          key={cs.slug}
          id={cs.slug}
          className="cs-fold"
          hidden={chosen ? !chosen.slugs.has(cs.slug) : undefined}
        >
          {/* Collapsed, this is one card: title, preview and a few tags are
              always visible: the same info the old separate TOC cards
              showed, so twenty-seven of these scan in a screen or two without a
              second, duplicate list above them. Everything else waits until
              it is opened. */}
          <summary className="cs-fold-sum">
            <span className="cs-fold-num">{String(i + 1).padStart(2, "0")}</span>
            <span className="cs-fold-headline">
              <h2>{cs.title}</h2>
              <p className="cs-fold-preview-inline">{cs.resultsPreview}</p>
              <span className="cs-fold-meta">
                <span className="cs-fold-tags">
                  {cs.stack.slice(0, 3).map((s) => (
                    <Tag key={s} text={s} />
                  ))}
                </span>
                <span className="cs-fold-time">
                  {readMins(cs)} {t.min}
                </span>
              </span>
            </span>
            <span className="cs-chev" aria-hidden="true">
              ▾
            </span>
          </summary>

          <div className="cs-fold-body">
            <div className="cs-stack cs-fold-stack">
              {cs.stack.map((s) => (
                <span key={s} className="cs-tag">
                  {s}
                </span>
              ))}
            </div>

            <section className="cs-sec">
              <h3>{t.problem}</h3>
              <Paras text={cs.problem} />
            </section>

            <section className="cs-sec">
              <h3>{t.context}</h3>
              <Paras text={cs.context} />
              <p className="cs-role">
                <b>{t.role}</b> {cs.myRole}
              </p>
            </section>

            <section className="cs-sec">
              <h3>{t.decisions}</h3>
              <ol className="cs-decisions">
                {cs.decisions.map((d, i) => (
                  <li key={i} className="cs-decision">
                    <p className="cs-d-head">{d.decision}</p>
                    <p className="cs-d-line">
                      <span className="cs-d-label">{t.why}</span> {d.why}
                    </p>
                    <p className="cs-d-line">
                      <span className="cs-d-label cs-d-rej">{t.rejected}</span> {d.rejected}
                    </p>
                    <p className="cs-d-line">
                      <span className="cs-d-label cs-d-trade">{t.tradeoff}</span> {d.tradeoff}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="cs-sec">
              <h3>{t.build}</h3>
              <Paras text={cs.build} />
            </section>

            <section className="cs-sec">
              <h3>{t.evals}</h3>
              <Paras text={cs.evals} />
            </section>

            <section className="cs-sec">
              <h3>{t.limitations}</h3>
              <Paras text={cs.limitations} />
            </section>

            <section className="cs-sec">
              <h3>{t.results}</h3>
              <Paras text={cs.results} />
            </section>

            <section className="cs-sec">
              <h3>{t.principle}</h3>
              <Paras text={cs.principle} />
            </section>

            <button type="button" className="cs-close" onClick={closeStudy}>
              {t.close}
            </button>
            <a
              href="#top"
              className="cs-back-top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              {t.backTop}
            </a>
          </div>
        </details>
      ))}

      {SECONDARY.length > 0 && (
        <section className="cs-more">
          <h2 className="cs-more-h">{t.more}</h2>
          <p className="cs-more-sub">{t.moreSub}</p>
          <div className="cs-more-grid">
            {SECONDARY.map((s) => (
              <div key={s.slug} className="cs-card">
                <h3>{s.title}</h3>
                <p>{s.summary}</p>
                <div className="cs-stack">
                  {s.stack.map((t) => (
                    <span key={t} className="cs-tag">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="svc-cta cs-cta">
        <h2>{t.footTitle}</h2>
        <p>{t.footText}</p>
        <Link className="btn-primary" to="/kontakt">
          {t.footCta}
        </Link>
        <p className="cs-cta-mail">
          {t.footMail} <a href="mailto:hello@kamiljan.com">hello@kamiljan.com</a>
        </p>
      </section>
    </main>
  );
}
