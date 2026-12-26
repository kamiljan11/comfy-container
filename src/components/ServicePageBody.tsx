import { useEffect, useRef, useState, type ReactElement, type RefObject } from "react";
import { Link } from "@tanstack/react-router";
import { type Lang } from "../i18n";
import { type Service, type ServiceStep } from "../data/services";
import { pageFaq } from "../data/sharedFaq";
import { Illustration } from "./illustrations";
import { ConsultForm } from "./ConsultForm";
import { ServiceForm } from "./ServiceForm";
import { NotForSection, ProofSection } from "./ServicePageExtras";
import { serviceForm } from "../data/serviceForms";
import { normalizeText } from "../lib/text";
import { hashToId, openStudy } from "../lib/caseStudyHash";
import { thumbCtaShown } from "../lib/thumbCta";
import { useIsMobile } from "../hooks/use-mobile";
import { SwipeDots } from "./kurs/SwipeDots";

/**
 * The body of one service (/uslugi/$slug) or area (/obszary/$slug) page. Both
 * kinds share the Service shape and the same sections; the route only decides
 * the data source and where the "other pages" links point.
 *
 * Pacing follows how a buyer reads: what this is → what hurts → how it is
 * answered → proof it runs somewhere → what working together looks like →
 * the objections → one way to act. Every section is a different visual shape
 * (chips, icon cards, a timeline, metric tiles, a step rail, an accordion)
 * because six stacked card grids read as one long grey block.
 *
 * Landmarks: the hero is a <section>, not a <header>. A <header> here would be
 * a direct descendant of <body> (RootComponent renders <SiteHeader/><Outlet/>
 * with no wrapper) and would therefore register as a second "banner" landmark
 * next to the site bar. The <main> stays: grep of src/ finds no other <main>
 * on these routes, so this supplies the one the page is currently missing.
 *
 * Everything that is not in `s` lives in COPY below, in both languages — a
 * page must never fall back to Polish strings on the English toggle. A page with
 * `collab` brings its own words about working together (the AI services: the
 * shared ones speak of one process and its quote), and one listed in
 * src/data/serviceForms.ts its own form.
 *
 * Motion is progressive enhancement, in the stylesheet alone: `data-rise`
 * (site.css) brings a block in as it is scrolled to, and a browser without
 * scroll-driven animations, or a reader who asked for less motion, has the
 * plain page.
 */

type Copy = {
  ctaPrimary: string;
  processEyebrow: string;
  processTitle: string;
  processLead: string;
  steps: ServiceStep[];
  faqEyebrow: string;
  usesEyebrow: string;
  usesTitle: string;
  usesLead: string;
  midTitle: string;
  midButton: string;
  finalTitle: string;
  finalLead: string;
  finalNote: string;
  casesLink: string;
  swipe: string;
};

const COPY: Record<Lang, Copy> = {
  pl: {
    ctaPrimary: "Umów bezpłatną konsultację",
    processEyebrow: "WSPÓŁPRACA",
    processTitle: "Jak wygląda współpraca",
    processLead:
      "Cztery kroki. Pierwszy jest bezpłatny i często wystarcza, żeby wiedzieć, czy w ogóle jest o czym rozmawiać.",
    steps: [
      {
        meta: "30 minut · bez zobowiązań",
        title: "Bezpłatna konsultacja",
        body: "Rozmawiamy o jednym procesie: co się w nim dzieje, ile razy w miesiącu i gdzie ucieka czas. Jeśli nie ma tu czego automatyzować, powiem to na tej rozmowie.",
      },
      {
        meta: "Bez zobowiązania do budowy",
        title: "Mapa procesu i wycena",
        body: "Dostajesz proces opisany z zaznaczonymi miejscami strat, proponowany zakres, widełki kosztu i szacowany czas, razem z listą rzeczy, których nie warto ruszać.",
      },
      {
        meta: "Korzyść po każdym etapie",
        title: "Budowa etapami",
        body: "Każdy etap kończy się czymś, co da się włączyć do pracy i ocenić w liczbach, zanim ruszy kolejny. Zamiast kwartału ciszy i jednego dużego uruchomienia.",
      },
      {
        meta: "Materiały zostają u Was",
        title: "Szkolenie, przekazanie i wsparcie",
        body: "Zespół uczy się na Waszych danych, dokumentacja i dostępy zostają po Waszej stronie. Jestem przy pierwszych nietypowych przypadkach, bo te pojawiają się po starcie, nie w dniu uruchomienia.",
      },
    ],
    faqEyebrow: "WĄTPLIWOŚCI",
    finalTitle: "Zacznijmy od jednego procesu",
    finalLead:
      "Trzydzieści minut wystarczy, żeby powiedzieć, czy jest tu co automatyzować. Jeśli nie ma, usłyszysz to wprost, zanim powstanie jakakolwiek oferta.",
    finalNote: "Bez zobowiązań. Bez oferty, zanim zrozumiem proces.",
    casesLink: "Zobacz, co już zbudowałem",
    swipe: "przesuń",
    usesEyebrow: "PRZYKŁADY",
    usesTitle: "Co da się tu zautomatyzować",
    usesLead:
      "Kilka typowych zastosowań w tym obszarze. Twój proces może wyglądać inaczej, dlatego zaczynam od rozmowy o nim.",
    midTitle: "Widzisz tu coś ze swojej firmy? Opisz to w dwóch zdaniach.",
    midButton: "Przejdź do formularza",
  },
  en: {
    ctaPrimary: "Book a free consultation",
    processEyebrow: "WORKING TOGETHER",
    processTitle: "How we work together",
    processLead:
      "Four steps. The first one is free and is often enough to know whether there is anything here worth doing.",
    steps: [
      {
        meta: "30 minutes · no obligation",
        title: "A free consultation",
        body: "We go through one process: what happens in it, how many times a month, and where the time goes. If there is nothing here worth automating, I will say so on that call.",
      },
      {
        meta: "No obligation to build",
        title: "Process map and a quote",
        body: "You get the process written down with the losses marked, a proposed scope, a cost range and a time estimate, together with the list of things not worth touching.",
      },
      {
        meta: "A benefit after every stage",
        title: "Built in stages",
        body: "Every stage ends with something that can go into use and be judged in numbers before the next one starts. Instead of a quiet quarter and one large launch.",
      },
      {
        meta: "The materials stay with you",
        title: "Training, handover and support",
        body: "Your team learns on your own data; documentation and access stay on your side. I am there for the first unusual cases, because they show up after launch, not on launch day.",
      },
    ],
    faqEyebrow: "SECOND THOUGHTS",
    finalTitle: "Let us start with one process",
    finalLead:
      "Thirty minutes is enough to tell you whether there is anything here worth automating. If there is not, you will hear it plainly, before any proposal exists.",
    finalNote: "No obligation. No proposal before I understand the process.",
    casesLink: "See what I have built",
    swipe: "swipe",
    usesEyebrow: "EXAMPLES",
    usesTitle: "What can be automated here",
    usesLead:
      "A few typical uses in this area. Your process may look different, which is why I start by talking it through.",
    midTitle: "See something from your own company here? Describe it in two sentences.",
    midButton: "Go to the form",
  },
};

/* ── Icons ──────────────────────────────────────────────────────────────
   One small line icon per problem tag. Tags come from the data files and are
   a closed set per language (services.ts), but an area page may invent one,
   so an unmapped tag falls back to the neutral mark rather than a gap. */

const ICONS: Record<string, ReactElement> = {
  data: (
    <>
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
      <path d="M4.5 5.5v13c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-13" />
      <path d="M4.5 12c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8" />
    </>
  ),
  speed: (
    <>
      <path d="M3.2 18a8.8 8.8 0 1 1 17.6 0" />
      <path d="M12 18l4.2-5.4" />
      <path d="M3.2 18h3M17.8 18h3" />
    </>
  ),
  flow: (
    <>
      <circle cx="5.2" cy="6" r="2.2" />
      <circle cx="5.2" cy="18" r="2.2" />
      <circle cx="18.8" cy="12" r="2.2" />
      <path d="M7.4 6h4.4a3 3 0 0 1 3 3v.8" />
      <path d="M7.4 18h4.4a3 3 0 0 0 3-3v-.8" />
    </>
  ),
  risk: (
    <>
      <path d="M12 3.6 2.9 19.6h18.2L12 3.6Z" />
      <path d="M12 9.6v4.2" />
      <path d="M12 17.2h.01" />
    </>
  ),
  tool: (
    <>
      <path d="M15.4 3.4a5.2 5.2 0 0 0-6.6 6.6L3 15.8V21h5.2l5.8-5.8a5.2 5.2 0 0 0 6.6-6.6l-3.3 3.3-2.9-.7-.7-2.9 3.3-3.3Z" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8" r="3.3" />
      <path d="M2.6 20.2a6.4 6.4 0 0 1 12.8 0" />
      <path d="M16.2 5.2a3.3 3.3 0 0 1 0 5.9" />
      <path d="M17.6 14.4a6.4 6.4 0 0 1 3.8 5.8" />
    </>
  ),
  team: (
    <>
      <circle cx="12" cy="6.4" r="2.9" />
      <circle cx="5" cy="16.4" r="2.6" />
      <circle cx="19" cy="16.4" r="2.6" />
      <path d="M9.6 8.6 6.6 13.9M14.4 8.6l3 5.3M7.6 17.6h8.8" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <circle cx="12" cy="12" r="4.4" />
      <path d="M12 12h.01" />
    </>
  ),
  book: (
    <>
      <path d="M4 4.6h5.2a2.8 2.8 0 0 1 2.8 2.8V21a2.4 2.4 0 0 0-2.4-2.4H4V4.6Z" />
      <path d="M20 4.6h-5.2A2.8 2.8 0 0 0 12 7.4V21a2.4 2.4 0 0 1 2.4-2.4H20V4.6Z" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3.4 13.9 9 19.6 12 13.9 15 12 20.6 10.1 15 4.4 12l5.7-3L12 3.4Z" />
    </>
  ),
};

/** Tag → icon. Both languages, because one component serves both toggles. */
const TAG_ICONS: Record<string, string> = {
  dane: "data",
  data: "data",
  efektywnosc: "speed",
  efficiency: "speed",
  procesy: "flow",
  process: "flow",
  ryzyko: "risk",
  risk: "risk",
  technologia: "tool",
  technology: "tool",
  tooling: "tool",
  narzedzia: "tool",
  zasoby: "people",
  resources: "people",
  people: "people",
  ludzie: "people",
  zespol: "team",
  team: "team",
  strategia: "target",
  strategy: "target",
  wiedza: "book",
  knowledge: "book",
};

/** Diacritics off (`normalizeText`, shared with the command palette) so
 *  "Efektywność" and "Zespół" hit the same keys as plain ASCII would. */
const normalizeTag = (tag: string) => normalizeText(tag).trim();

function TagIcon({ tag }: { tag: string }) {
  const key = TAG_ICONS[normalizeTag(tag)] ?? "spark";
  return (
    <svg
      className="sl-ico"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[key] ?? ICONS.spark}
    </svg>
  );
}

function Chevron() {
  return (
    <svg
      className="sl-chev"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/**
 * A link that points at one question (the command palette sends people here
 * after answering it in place) has to open that question, not drop the reader
 * at a collapsed list. Same opener the case-study page uses.
 */
function useFaqHash() {
  useEffect(() => {
    const openFromHash = () => {
      openStudy(hashToId(window.location.hash), document);
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => {
      window.removeEventListener("hashchange", openFromHash);
    };
  }, []);
}

/**
 * Whether the answer is folded: on a phone, decided once the script runs and only while the answer is still
 * below the screen. Whoever has scrolled that far already, or came by a link into the page, keeps it open:
 * folding it then would pull the text they read from under them.
 */
function useAnswerFold(phone: boolean, listRef: RefObject<HTMLElement | null>) {
  const [fold, setFold] = useState(false);
  useEffect(() => {
    const top = listRef.current?.getBoundingClientRect().top ?? 0;
    setFold(phone && !window.location.hash && top >= window.innerHeight);
  }, [phone, listRef]);
  return fold;
}

/** Reading progress. Decorative, so it is aria-hidden and costs one rAF. */
function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const paint = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${ratio})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="sl-prog" aria-hidden="true">
      <span ref={barRef} className="sl-prog-bar" />
    </div>
  );
}

/**
 * One point of the answer. On a phone six of them were three screens of small print, so there each is its
 * title with the text folded under it, the first one open; the browser's own search opens the rest.
 */
function StepText({
  title,
  body,
  fold,
  open,
}: {
  title: string;
  body: string;
  fold: boolean;
  open: boolean;
}) {
  const heading = <h3 className="sl-step-h3">{title}</h3>;
  const text = <p className="sl-step-p">{body}</p>;
  if (!fold)
    return (
      <div className="sl-step-body">
        {heading}
        {text}
      </div>
    );
  return (
    <details className="sl-step-body" open={open}>
      <summary>
        {heading}
        <Chevron />
      </summary>
      {text}
    </details>
  );
}

/**
 * A phone: the way to the form at the bottom edge, under the thumb, while no other button to it is on the
 * screen (src/lib/thumbCta.ts). It goes when the form comes, so it never lies over the form or the footer.
 */
function ThumbCta({ label }: { label: string }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const hero = document.querySelector(".sl-hero .sl-btn");
    const mid = document.querySelector(".sl-mid");
    const form = document.getElementById("sl-cta");
    if (!hero || !mid || !form) {
      console.warn("ThumbCta: the page's own ways to the form are missing", { hero, mid, form });
      return;
    }
    const read = () => {
      setShown(
        thumbCtaShown(
          [hero, mid, form].map((el) => el.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect],
          window.innerHeight,
        ),
      );
    };
    const io = new IntersectionObserver(read);
    for (const el of [hero, mid, form]) io.observe(el);
    return () => {
      io.disconnect();
    };
  }, []);

  return (
    <div className="sl-thumb" data-shown={shown || undefined}>
      <a href="#sl-cta" className="sl-btn">
        {label}
      </a>
    </div>
  );
}

const pad2 = (n: number) => String(n).padStart(2, "0");

/* ── Page ───────────────────────────────────────────────────────────────── */

type Props = {
  s: Service;
  lang: Lang;
  /** Sibling pages for the "other …" block at the end. */
  others: Service[];
  othersTitle: string;
  /** "/uslugi/$slug" or "/obszary/$slug" — the route pattern of the siblings. */
  othersTo: "/uslugi/$slug" | "/obszary/$slug";
};

export function ServicePageBody({ s, lang, others, othersTitle, othersTo }: Props) {
  const phone = useIsMobile();
  // a phone swipes these rows (site.css), so a keyboard has to reach them there
  const swipe = { "data-swipe": "", tabIndex: phone ? 0 : undefined };
  const shared = COPY[lang];
  const own = s.collab;
  const t: Copy = own ? { ...shared, ...own, ctaPrimary: own.cta, midButton: own.cta } : shared;
  const form = serviceForm(s.slug);
  const formProps = {
    lang,
    source: othersTo.replace("$slug", s.slug),
    idPrefix: `consult-${s.slug}`,
  };
  // two columns on a computer, each with its own heights; read and tabbed down the first, then the second
  const faq = pageFaq(s, lang);
  const half = Math.ceil(faq.length / 2);
  const faqColumns = [
    { from: 0, items: faq.slice(0, half) },
    { from: half, items: faq.slice(half) },
  ];
  const answerRef = useRef<HTMLOListElement>(null);
  const fold = useAnswerFold(phone, answerRef);
  useFaqHash();

  return (
    <div className="sl">
      <ReadingProgress />

      {/* section, not header: see the landmark note at the top of this file */}
      <section className="sl-hero" aria-labelledby="sl-hero-h">
        {/* The heading spans the full width, above the two columns: squeezed
            into the copy column (437 px at 1280) a long Polish word such as
            "automatyzację," (558 px in Syne 800) had nowhere to go. */}
        <div className="sl-wrap sl-hero-head">
          <span className="sl-eyebrow">{s.eyebrow}</span>
          <h1 className="sl-h1" id="sl-hero-h">
            {s.h1}
          </h1>
        </div>
        <div className="sl-wrap sl-hero-grid">
          <div className="sl-hero-copy">
            <p className="sl-lead">{s.lead}</p>

            <ul className="sl-chips">
              {s.micro.map((m, i) => (
                <li key={`${String(i)}-${m}`} className="sl-chip">
                  <span className="sl-chip-dot" aria-hidden="true" />
                  {m}
                </li>
              ))}
            </ul>

            <div className="sl-actions">
              {/* the form is on this page now (#sl-cta), so the button scrolls to
                  it instead of sending the reader away to /kontakt */}
              <a href="#sl-cta" className="sl-btn">
                {t.ctaPrimary}
                <span className="sl-btn-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </div>
          </div>

          {/* the before/after drawing for this page; a page without one
              just renders the copy full-width */}
          <Illustration slug={s.slug} lang={lang} />
        </div>
      </section>

      <main className="sl-main">
        <section className="sl-sec" id="sl-problems" aria-labelledby="sl-problems-h">
          <div className="sl-wrap">
            <div className="sl-sec-head" data-rise>
              <span className="sl-eyebrow">{s.problemsEyebrow}</span>
              <h2 className="sl-h2" id="sl-problems-h">
                {s.problemsTitle}
              </h2>
              <p className="sl-sec-lead">{s.problemsLead}</p>
            </div>

            <div className="sl-grid" data-rise {...swipe}>
              {s.problems.map((p, i) => (
                <article key={`${String(i)}-${p.tag}`} className="sl-card">
                  <div className="sl-card-top">
                    <span className="sl-ico-box" aria-hidden="true">
                      <TagIcon tag={p.tag} />
                    </span>
                    <span className="sl-card-n" aria-hidden="true">
                      {pad2(i + 1)}
                    </span>
                  </div>
                  <span className="sl-tag">{p.tag}</span>
                  <h3 className="sl-card-h3">{p.title}</h3>
                  <p className="sl-card-p">{p.body}</p>
                </article>
              ))}
            </div>
            <SwipeDots label={t.swipe} />
          </div>
        </section>

        <section className="sl-sec" id="sl-answer" aria-labelledby="sl-answer-h">
          <div className="sl-wrap">
            <div className="sl-sec-head" data-rise>
              <span className="sl-eyebrow">{s.answerEyebrow}</span>
              <h2 className="sl-h2" id="sl-answer-h">
                {s.answerTitle}
              </h2>
              <p className="sl-sec-lead">{s.answerLead}</p>
            </div>

            <ol className="sl-flow fill-rows" ref={answerRef}>
              {s.points.map((p, i) => (
                <li key={`${String(i)}-${p.title}`} className="sl-step" data-rise>
                  <span className="sl-step-badge" aria-hidden="true">
                    {pad2(i + 1)}
                  </span>
                  <StepText title={p.title} body={p.body} fold={fold} open={i === 0} />
                </li>
              ))}
            </ol>
          </div>
        </section>

        {s.uses && s.uses.length > 0 && (
          <section className="sl-sec" id="sl-uses" aria-labelledby="sl-uses-h">
            <div className="sl-wrap">
              <div className="sl-sec-head" data-rise>
                <span className="sl-eyebrow">{t.usesEyebrow}</span>
                <h2 className="sl-h2" id="sl-uses-h">
                  {t.usesTitle}
                </h2>
                <p className="sl-sec-lead">{t.usesLead}</p>
              </div>
              <ul className="sl-uses">
                {s.uses.map((u) => (
                  <li key={u.title} className="sl-use" data-rise>
                    <h3 className="sl-use-h3">{u.title}</h3>
                    <p className="sl-use-p">{u.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <ProofSection proof={s.proof} lang={lang} />

        {/* a way out halfway down, for the reader who has already recognised
            their problem and does not need the rest of the page */}
        <aside className="sl-mid" aria-label={t.midButton}>
          <div className="sl-wrap sl-mid-in">
            <p className="sl-mid-p">{t.midTitle}</p>
            <a href="#sl-cta" className="sl-btn">
              {t.midButton}
            </a>
          </div>
        </aside>

        <section className="sl-sec" id="sl-process" aria-labelledby="sl-process-h">
          <div className="sl-wrap">
            <div className="sl-sec-head" data-rise>
              <span className="sl-eyebrow">{t.processEyebrow}</span>
              <h2 className="sl-h2" id="sl-process-h">
                {t.processTitle}
              </h2>
              <p className="sl-sec-lead">{t.processLead}</p>
            </div>

            <ol className="sl-proc-grid" data-rise {...swipe}>
              {t.steps.map((step, i) => (
                <li key={`${String(i)}-${step.title}`} className="sl-proc">
                  <span className="sl-proc-badge" aria-hidden="true">
                    {pad2(i + 1)}
                  </span>
                  <span className="sl-proc-meta">{step.meta}</span>
                  <h3 className="sl-proc-h3">{step.title}</h3>
                  <p className="sl-proc-p">{step.body}</p>
                </li>
              ))}
            </ol>
            <SwipeDots label={t.swipe} />
          </div>
        </section>

        <NotForSection notFor={s.notFor} />

        <section className="sl-sec" id="sl-faq" aria-labelledby="sl-faq-h">
          <div className="sl-wrap">
            <div className="sl-sec-head" data-rise>
              <span className="sl-eyebrow">{t.faqEyebrow}</span>
              <h2 className="sl-h2" id="sl-faq-h">
                {s.faqTitle}
              </h2>
            </div>

            <div className="sl-faq">
              {faqColumns.map((column) => (
                <div key={column.from} className="sl-faq-col">
                  {column.items.map((f, i) => (
                    <details
                      key={f.q}
                      id={`faq-${String(column.from + i + 1)}`}
                      className="sl-faq-item"
                      open={column.from + i === 0}
                      data-rise
                    >
                      {/* a real h3 so the questions show up in a screen reader's
                          heading list like every other section's subheads */}
                      <summary className="sl-faq-q">
                        <h3 className="sl-faq-q-text">{f.q}</h3>
                        <Chevron />
                      </summary>
                      <p className="sl-faq-a">{f.a}</p>
                    </details>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sl-sec sl-sec-last" id="sl-cta" aria-labelledby="sl-cta-h">
          <div className="sl-wrap">
            <div className="sl-cta sl-cta-form" data-rise>
              <div className="sl-cta-copy">
                <h2 className="sl-cta-h2" id="sl-cta-h">
                  {t.finalTitle}
                </h2>
                <p className="sl-cta-p">{t.finalLead}</p>
                <p className="sl-cta-note">{t.finalNote}</p>
                {/* the page no longer ends in metric tiles; the evidence is one
                    click away rather than gone */}
                <Link to="/case-studies" className="sl-cta-cases">
                  {t.casesLink} →
                </Link>
              </div>
              <div className="kontakt-card sl-cta-card">
                {form ? (
                  <ServiceForm key={s.slug} {...formProps} def={form} button={t.ctaPrimary} />
                ) : (
                  <ConsultForm key={s.slug} {...formProps} />
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <ThumbCta label={t.ctaPrimary} />

      {/* outside <main> on purpose: it is navigation between sibling pages,
          not part of this page's content */}
      <nav className="sl-more" aria-label={othersTitle}>
        <div className="sl-wrap">
          <h2 className="sl-more-h2">{othersTitle}</h2>
          <div className="sl-more-grid">
            {others.map((o) => (
              <Link key={o.slug} to={othersTo} params={{ slug: o.slug }} className="sl-more-link">
                {o.navLabel}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}
