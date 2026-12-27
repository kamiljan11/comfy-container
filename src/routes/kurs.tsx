import { createFileRoute, Link } from "@tanstack/react-router";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import kursCss from "../kurs.css?url";
import { PHONE_MAX_WIDTH, builtParts } from "../lib/kursIntro";
import { heroCommands } from "../lib/heroXray";
import { BUGS, scoreLine } from "../lib/lensGame";
import { HeroXray } from "../components/kurs/HeroXray";
import {
  INTRO_GATE_SCRIPT,
  INTRO_SKIP_ATTR,
  shouldSkipIntro,
  READER_MOVED_ATTR,
  startsAtTop,
} from "../lib/kursIntroGate";
import {
  author,
  CTA,
  filmTexts,
  FORM_ID,
  hero,
  intro,
  later,
  lessonAnatomy,
  compare,
  faqTitle,
  lessonRef,
  metaDescription,
  isStartLesson,
  levels,
  myths,
  polishOnly,
  problem,
  programNote,
  programTotals,
  sectionLabels,
  sectionNumber,
  signup,
  subscription,
  swipeLabel,
  threadBotRewind,
  threadBotChangedMind,
  threadBotMyth,
  threadBotLevel,
  threadBotSurprise,
  topicsLabel,
  type SectionKey,
} from "../content/kurs/pl";
import { ArrowDoodle, MarkerUnderline, Sketch, type SketchName } from "../components/kurs/Sketches";
import { HeroTerminal } from "../components/kurs/HeroTerminal";
import { KursIntro } from "../components/kurs/KursIntro";
import { WaitlistForm } from "../components/kurs/WaitlistForm";
import { faqJsonLd } from "../lib/faqJsonLd";
import { isFreeFilmOut } from "../lib/freeFilm";
import { hashToId } from "../lib/caseStudyHash";
import { pageMeta } from "../lib/seo";
import { useFreeFilmOut } from "../hooks/useFreeFilmOut";
import { useLang } from "../hooks/useLang";
import { useScrollProgress } from "../hooks/useScrollProgress";
import { PageThread } from "../components/kurs/PageThread";
import { SwipeDots } from "../components/kurs/SwipeDots";
import { ThreadBot, type BotMood } from "../components/kurs/ThreadBot";
import { ClaudeDancer } from "../components/kurs/ClaudeDancer";
import {
  BOT_MS_PER_CHAR,
  revealDelay,
  sectionsToReveal,
  aheadOfThread,
  FLICK_WINDOW,
  isFlick,
} from "../lib/threadBot";

/**
 * /kurs: waitlist landing for the paid Claude course (edition 1). Light page on a dark site: kurs.css
 * switches the site's colour tokens while this page is mounted (html:has(.kurs-page)), so the header
 * and footer turn light here only. Copy and program live in src/content/kurs/pl.ts.
 * Section order follows the research in docs/kurs-landing/copy.md: promise, problem, program, how a
 * lesson works, who teaches (voice disclosure), free start as proof, who it is for, subscription,
 * FAQ, signup.
 */

const HERO_CTA_ID = "kurs-hero-cta";
const TERM_ID = "kurs-term";

/**
 * Hero stages. intro: the build session plays over a hidden hero (server render starts here, so
 * there is no flash). built: the hero terminal types and each printed line builds its part of the
 * hero (data-built: title, facts, actions).
 * still: everything shown at once (reduced motion, a #hash link, intro skipped). Without
 * JavaScript kurs.css shows the finished page (@media (scripting: none)).
 */
type Stage = "intro" | "built" | "still";

/**
 * Headline letters as spans, so the build stage can type them in (kurs.css .kurs-typed); the h1
 * keeps its text in aria-label. `from` = index of the first letter in the whole headline.
 */
function Typed({ text, from }: { text: string; from: number }) {
  return (
    <span aria-hidden="true">
      {[...text].map((ch, i) => (
        <span key={i} className="kurs-ch" style={{ "--c": from + i } as CSSProperties}>
          {ch}
        </span>
      ))}
    </span>
  );
}

/** Stagger index for one rising hero element. */
const rise = (i: number) => ({ "--rise": i }) as CSSProperties;

/** "01 · Problem" over a section heading: where the reader is on the page (decoration, the h2 names it). */
function SectionLabel({ id }: { id: SectionKey }) {
  return (
    <p className="kurs-eyebrow" aria-hidden="true">
      <span className="kurs-eyebrow-n">{sectionNumber(id)}</span> {sectionLabels[id]}
    </p>
  );
}

export const Route = createFileRoute("/kurs")({
  // asked on every request, never at build time: the page changes by itself at the premiere
  loader: () => ({ filmOut: isFreeFilmOut(Date.now()) }),
  head: ({ loaderData }) => ({
    meta: [
      ...pageMeta({
        title: "Kurs Claude od zera do pracy za ciebie | Kamil Jan",
        description: metaDescription(),
        url: "https://kamiljan.com/kurs",
        image: "https://kamiljan.com/og/kurs.png",
        locale: "pl_PL",
      }),
    ],
    links: [
      { rel: "stylesheet", href: kursCss },
      { rel: "canonical", href: "https://kamiljan.com/kurs" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: faqJsonLd(filmTexts(loaderData?.filmOut ?? false).faq),
      },
      // before the first paint: a returning visitor never sees the intro flash (kursIntroGate.ts)
      { children: INTRO_GATE_SCRIPT },
    ],
  }),
  component: KursPage,
});

function Cta({ id }: { id?: string }) {
  return (
    <a className="kurs-btn" href={`#${FORM_ID}`} id={id}>
      {CTA}
    </a>
  );
}

const SKIP_KEYS = new Set([
  "Escape",
  " ",
  "Enter",
  "Tab",
  "PageDown",
  "PageUp",
  "ArrowDown",
  "ArrowUp",
  "End",
  "Home",
]);

/** Set on the first mount of /kurs in this document: a later mount is a navigation inside the site. */
let mountedBefore = false;

function KursPage() {
  const levelsRef = useRef<HTMLDivElement>(null);
  useScrollProgress(levelsRef, ".kurs-level");
  // one thread through the whole page under the hero (PageThread)
  const threadRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<HTMLDivElement>(null);
  const totals = programTotals();
  const filmOut = useFreeFilmOut(Route.useLoaderData().filmOut);
  const film = useMemo(() => filmTexts(filmOut), [filmOut]);
  const [lang] = useLang("pl");
  const [stage, setStage] = useState<Stage>("intro");
  const [live, setLive] = useState(false);
  /** what the robot types: the line for the section the thread is drawing (kept past one without) */
  const [botLine, setBotLine] = useState<string | null>(null);
  // A section shows when the thread reaches it (data-said, kurs.css); the robot types its line
  // alongside (onThreadSection below).
  // the section the thread's tip is drawing (index in the thread), for the fast-scroll check below
  const tipSection = useRef(-1);
  const typedIds = useRef(new Set<string>());
  // Back up the page the robot eats its way along (onThreadRewind). Turning back from the signup
  // button it was dancing around, it first asks where you are going, then turns into the eater
  // (red eyes); turning down again it is pleased (blue eyes) and rebuilds.
  const rewinding = useRef(false);
  const surpriseTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(surpriseTimer.current), []);
  const [botMood, setBotMood] = useState<BotMood>(null);
  const moodTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(moodTimer.current), []);
  // robot lines queue (busyUntil): a level or myth line waits until the current line is typed
  const busyUntil = useRef(0);
  const sayTimers = useRef<number[]>([]);
  useEffect(() => () => sayTimers.current.forEach((t) => window.clearTimeout(t)), []);
  const onThreadRewind = useCallback((back: boolean) => {
    const wasBack = rewinding.current;
    rewinding.current = back;
    window.clearTimeout(surpriseTimer.current);
    window.clearTimeout(moodTimer.current);
    // a turn drops what was queued for the robot to say: it is about the turn now
    sayTimers.current.forEach((t) => window.clearTimeout(t));
    sayTimers.current = [];
    busyUntil.current = 0;
    if (!back) {
      // turned down again after eating its way up: pleased, it rebuilds, then calms down
      if (!wasBack) return;
      setBotMood("happy");
      setBotLine(threadBotChangedMind);
      busyUntil.current =
        performance.now() + revealDelay(threadBotChangedMind, BOT_MS_PER_CHAR) + 1500;
      moodTimer.current = window.setTimeout(() => setBotMood(null), 4000);
      return;
    }
    setBotMood("eater");
    const fromEnd = threadRef.current?.querySelector('[data-thread="end"][data-lit]') != null;
    if (!fromEnd) {
      setBotLine(threadBotRewind);
      return;
    }
    setBotLine(threadBotSurprise);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    surpriseTimer.current = window.setTimeout(
      () => {
        if (rewinding.current) setBotLine(threadBotRewind);
      },
      revealDelay(threadBotSurprise, still ? 0 : BOT_MS_PER_CHAR) + 900,
    );
  }, []);
  const onThreadSection = useCallback(
    (id: string | null) => {
      const host = threadRef.current;
      if (!id) setBotLine(null);
      if (!id || !host) return;
      // a section the robot has already typed is not typed again (nor while the thread runs back); kept
      // apart from data-said, which a fast scroll sets before the robot gets there
      if (!typedIds.current.has(id) && !rewinding.current) {
        typedIds.current.add(id);
        setBotLine((last) => film.robot[id] ?? last);
        // a new section's line comes first: what was queued for the last one is dropped
        sayTimers.current.forEach((t) => window.clearTimeout(t));
        sayTimers.current = [];
        busyUntil.current = performance.now() + revealDelay(film.robot[id], BOT_MS_PER_CHAR) + 700;
      }
      const sections = [...host.querySelectorAll<HTMLElement>(":scope > .kurs-section")];
      const byId = (h: string) => sections.find((el) => el.getAttribute("aria-labelledby") === h);
      const order = sections.map((el) => el.getAttribute("aria-labelledby") ?? "");
      tipSection.current = order.indexOf(id);
      // sections the tip has passed count as typed, also one it skipped in a single frame of a fast
      // catch-up; so do sections it passes while running back: none is typed later out of turn
      for (const h of order.slice(0, Math.max(0, order.indexOf(id)))) typedIds.current.add(h);
      if (rewinding.current) typedIds.current.add(id);
      for (const h of sectionsToReveal(order, id)) byId(h)?.setAttribute("data-said", "");
    },
    [film],
  );
  // Finer than a section: the line reaching a level or a myth makes the robot say it (data-say), once
  // each, never while it runs back up.
  // They queue behind the line being typed (busyUntil), so a section's line is finished first.
  const onThreadLight = useCallback((el: HTMLElement) => {
    const say = el.dataset.say;
    if (!say || rewinding.current) return;
    const key = `say:${say}`;
    if (typedIds.current.has(key)) return;
    const now = performance.now();
    const at = Math.max(now, busyUntil.current);
    busyUntil.current = at + revealDelay(say, BOT_MS_PER_CHAR) + 700;
    sayTimers.current.push(
      window.setTimeout(() => {
        if (rewinding.current) return;
        // said only when it is actually typed: dropped from the queue by a new section, it can
        // still be said when the line reaches it again
        typedIds.current.add(key);
        setBotLine(say);
      }, at - now),
    );
  }, []);
  const [printed, setPrinted] = useState(0);
  const heroTop = useRef<HTMLElement>(null);
  const [bugsCaught, setBugsCaught] = useState(0);
  // where the last bug was caught: the portal the dancing Claudes jump out of
  const [portalAt, setPortalAt] = useState<{ x: number; y: number } | null>(null);
  const onCatch = useCallback((n: number, at: { x: number; y: number }) => {
    setBugsCaught(n);
    if (n >= BUGS.length) setPortalAt(at);
  }, []);
  const [lensTouch, setLensTouch] = useState(false);
  const [phone, setPhone] = useState(false);
  const heroLines = intro.heroLines;
  // on a phone the rows of cards are swiped (kurs.css): a keyboard reaches them by Tab
  const swipeTab = phone ? 0 : undefined;
  const xrayCommands = useMemo(() => heroCommands(heroLines), [heroLines]);
  const parts = builtParts(heroLines, printed);
  // a phone: the terminal is below the copy, so the robot types the command the hero is being built
  // by now (ThreadBot is out from the first screen there; Kamil 2026-12-19)
  const heroBotLine =
    phone && stage === "built" && printed < heroLines.length ? heroLines[printed].cmd : null;
  // out of the terminal once it has printed its last line (or the build was skipped)
  const threadReady = stage === "still" || (stage === "built" && printed >= heroLines.length);
  // a #link leads into a section: that one waits for nothing
  useEffect(() => {
    const show = () => {
      const target = document.getElementById(hashToId(window.location.hash));
      target?.closest(".kurs-section")?.setAttribute("data-said", "");
    };
    show();
    window.addEventListener("hashchange", show);
    return () => {
      window.removeEventListener("hashchange", show);
    };
  }, []);
  // A fast scroll outruns the thread (it flows at a steady pace): what the reader has reached shows at
  // once instead of waiting blank for the thread and the robot (Kamil 2026-12-18, aheadOfThread).
  useEffect(() => {
    const host = threadRef.current;
    if (!host || !threadReady) return;
    let frame = 0;
    // scroll positions over the last FLICK_WINDOW ms: the speed is measured over that, not per frame
    let samples: { y: number; t: number }[] = [];
    const check = () => {
      frame = 0;
      const sections = [...host.querySelectorAll<HTMLElement>(":scope > .kurs-section")];
      const eye = window.innerHeight * 0.8;
      let reader = -1;
      sections.forEach((el, i) => {
        if (el.getBoundingClientRect().top < eye) reader = i;
      });
      const order = sections.map((el) => el.getAttribute("aria-labelledby") ?? "");
      for (const id of aheadOfThread(order, tipSection.current, reader)) {
        sections[order.indexOf(id)]?.setAttribute("data-said", "");
      }
      // a flick: whatever is on screen shows now, it does not wait for the thread or the robot
      const now = performance.now();
      samples = [
        ...samples.filter((p) => now - p.t <= FLICK_WINDOW),
        { y: window.scrollY, t: now },
      ];
      const first = samples[0];
      if (now - first.t >= FLICK_WINDOW / 2 && isFlick(window.scrollY - first.y, now - first.t)) {
        sections.forEach((el) => {
          if (el.getBoundingClientRect().top < window.innerHeight) el.setAttribute("data-said", "");
        });
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [threadReady]);
  // phone = the same width as kurs.css @media (max-width: 720px); it follows a turn of the phone
  useLayoutEffect(() => {
    const query = window.matchMedia(`(max-width: ${PHONE_MAX_WIDTH}px)`);
    const follow = () => setPhone(query.matches);
    follow();
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, []);
  // Before paint: the intro plays on every load, never with reduced motion or on a #hash link.
  useLayoutEffect(() => {
    const skip = shouldSkipIntro({
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      hash: window.location.hash,
      // only on the first mount: later the attribute is a leftover of the page the visit began with
      shownAlready:
        !mountedBefore && document.documentElement.getAttribute(INTRO_SKIP_ATTR) === "skip",
    });
    setLive(true); // from here React decides; the head script's html[data-kurs-intro] no longer applies
    if (skip) setStage("still");
  }, []);
  // A reload starts at the top (Kamil, 2026-12-18), also when the browser or the router remembered
  // the middle: the router restores scroll after mount, so the top is set again on the next frames.
  // A #hash link keeps its section; coming back inside the site keeps the router's place
  // (startsAtTop). Intro skipping listens to wheel/touch/keys, not to this scroll.
  useEffect(() => {
    const firstMount = !mountedBefore;
    mountedBefore = true;
    const moved = document.documentElement.hasAttribute(READER_MOVED_ATTR);
    if (!startsAtTop({ hash: window.location.hash, firstMount, moved })) return;
    const top = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
    };
    top();
    let f2 = 0;
    const f1 = requestAnimationFrame(() => {
      top();
      f2 = requestAnimationFrame(top);
    });
    return () => {
      cancelAnimationFrame(f1);
      cancelAnimationFrame(f2);
    };
  }, []);
  const built = useCallback(() => setStage("built"), []);
  const still = useCallback(() => setStage("still"), []);

  // While anything still animates (the intro, then the page building), Esc, a click, a scroll or a
  // scrolling/focus key shows the finished page at once.
  // the build ends with the terminal's last line (Kamil 2026-12-19: no stairs drawing after it)
  const buildDone = printed >= heroLines.length;
  const animating = stage === "intro" || (stage === "built" && !buildDone);
  useEffect(() => {
    if (!animating) return;
    const onKey = (e: KeyboardEvent) => {
      if (SKIP_KEYS.has(e.key)) still();
    };
    const opts = { passive: true } as const;
    window.addEventListener("keydown", onKey);
    // click, not pointerdown: a skip on press moves the hero mid-click, so the click (a CTA, a form
    // choice) landed on another element and went nowhere
    window.addEventListener("click", still, opts);
    window.addEventListener("wheel", still, opts);
    window.addEventListener("touchmove", still, opts);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", still);
      window.removeEventListener("wheel", still);
      window.removeEventListener("touchmove", still);
    };
  }, [animating, still]);
  return (
    <main
      className="kurs-page"
      lang="pl"
      data-stage={stage}
      data-live={live ? "" : undefined}
      data-built={stage === "built" ? parts.join(" ") : undefined}
      data-done={stage === "still" || buildDone ? "" : undefined}
    >
      {stage === "intro" && <KursIntro targetId={TERM_ID} onDone={built} onSkip={still} />}
      {/* 1. promise */}
      <section className="kurs-hero" ref={heroTop}>
        {/* the lens works over the whole top of the page, like the reference (krokowski.pl), and nowhere else */}
        <HeroXray
          area={heroTop}
          commands={xrayCommands}
          enabled={!animating && portalAt === null}
          onCatch={onCatch}
          portal={portalAt !== null}
          touch={lensTouch}
          secret={scoreLine(0, BUGS.length, intro.lensGame)}
        />
        <div className="kurs-guides" aria-hidden="true">
          <span className="is-h" style={{ top: "22%" }} />
          <span className="is-h" style={{ top: "78%" }} />
          <span className="is-v" style={{ left: "8%" }} />
          <span className="is-v" style={{ left: "52%" }} />
          <span className="is-v" style={{ left: "92%" }} />
        </div>
        <div className="kurs-wrap kurs-hero-grid">
          <div className="kurs-hero-copy">
            {lang === "en" && (
              <div className="kurs-lang-note" lang="en" role="note">
                <span className="kurs-flag" aria-hidden="true" />
                <strong>{polishOnly.en.title}</strong>
                <span>{polishOnly.en.text}</span>
              </div>
            )}
            <p className="kurs-edition kurs-rise" data-part="facts" style={rise(0)}>
              {hero.edition}
            </p>
            <h1 className="kurs-h1 kurs-typed" aria-label={`${hero.title} ${hero.titleMarked}`}>
              <Typed text={`${hero.title} `} from={0} />
              <span className="kurs-mark">
                <Typed text={hero.titleMarked} from={hero.title.length + 1} />
                <MarkerUnderline />
              </span>
            </h1>
            <p className="kurs-lead kurs-rise" data-part="facts" style={rise(0)}>
              {hero.lead}
            </p>
            <ul
              className="kurs-facts kurs-rise"
              data-part="facts"
              style={rise(1)}
              aria-label="Kurs w liczbach"
            >
              {hero.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <div className="kurs-hero-actions kurs-rise" data-part="actions" style={rise(0)}>
              <Cta id={HERO_CTA_ID} />
              <a className="kurs-link" href="#program">
                {hero.secondary}
              </a>
              <ArrowDoodle className="kurs-hero-arrow" />
            </div>
          </div>
          <div className="kurs-hero-side">
            <HeroTerminal
              id={TERM_ID}
              ref={termRef}
              title={intro.bar}
              lines={heroLines}
              running={stage === "built"}
              onProgress={setPrinted}
            />
            {/* under the terminal (Kamil 2026-12-19: the stairs drawing that stood here added
                nothing; the status and the x-ray badge fill its place) */}
            <p className="kurs-status kurs-rise" data-part="actions" style={rise(1)}>
              {hero.status}
            </p>
            {/* a label of its own, not part of the copy: a lens badge; the game's invitation is
                hidden under the lens (HeroXray `secret`), the score shows once a bug is caught */}
            <p className="kurs-xray-hint">
              <svg className="kurs-xray-hint-icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10" cy="10" r="6.5" />
                <path d="M15 15l6 6" />
              </svg>
              {/* a mouse: a hint; a touch screen: a switch for the x-ray (kurs.css shows one) */}
              <span className="kurs-xray-hint-fine" aria-hidden="true">
                {intro.xrayHint}
              </span>
              <button
                type="button"
                className="kurs-xray-hint-touch"
                onClick={() => setLensTouch((on) => !on)}
              >
                {lensTouch ? intro.xrayTouchOff : intro.xrayTouchOn}
              </button>
              {/* always there (empty until a catch), so a screen reader announces the score */}
              <span
                role="status"
                className="kurs-xray-score"
                data-won={bugsCaught >= BUGS.length ? "" : undefined}
              >
                {bugsCaught > 0 ? scoreLine(bugsCaught, BUGS.length, intro.lensGame) : ""}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 2. problem */}
      {/* data-sync: the thread is drawing, so a section waits for the robot's line (kurs.css) */}
      <div className="kurs-thread" ref={threadRef} data-sync={threadReady ? "" : undefined}>
        <PageThread
          host={threadRef}
          source={termRef}
          ready={threadReady}
          onSection={onThreadSection}
          onRewind={onThreadRewind}
          onLight={onThreadLight}
        />
        <section className="kurs-section" aria-labelledby="kurs-problem">
          <div className="kurs-wrap">
            <SectionLabel id="problem" />
            <h2 id="kurs-problem" className="kurs-h2">
              {problem.title}
            </h2>
            <div
              className="kurs-cards3"
              tabIndex={swipeTab}
              data-swipe=""
              aria-labelledby="kurs-problem"
            >
              {problem.items.map((p) => (
                <article key={p.title} className="kurs-card" data-thread="cross">
                  <Sketch name={p.icon as SketchName} className="kurs-card-icon" />
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </article>
              ))}
            </div>
            <SwipeDots label={swipeLabel} />
          </div>
        </section>

        {/* 3. who teaches: trust before the mechanics */}
        <section className="kurs-section" aria-labelledby="kurs-author-h">
          <div className="kurs-wrap kurs-author">
            <div>
              <SectionLabel id="author" />
              <h2 id="kurs-author-h" className="kurs-h2">
                {author.title}
              </h2>
              <div className="kurs-author-head">
                <img
                  className="kurs-author-photo"
                  data-thread="tap"
                  src={author.photo}
                  alt={author.photoAlt}
                  width={96}
                  height={96}
                  loading="lazy"
                  decoding="async"
                />
                <p className="kurs-author-name">{author.name}</p>
              </div>
              {author.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <aside className="kurs-voice" aria-labelledby="kurs-voice-h" data-thread="tap">
              <Sketch name="robot" className="kurs-card-icon" />
              <h3 id="kurs-voice-h">{author.voice.title}</h3>
              <p>{film.voice}</p>
            </aside>
          </div>
        </section>

        {/* 4. free start as proof, then the first ask after the proof */}
        <section className="kurs-section kurs-free" aria-labelledby="kurs-free-h">
          <div className="kurs-wrap kurs-free-box" data-thread="cross">
            <Sketch name="book" className="kurs-free-icon" />
            <div>
              <SectionLabel id="free" />
              <h2 id="kurs-free-h" className="kurs-h2">
                {film.free.title}
              </h2>
              <p>{film.free.text}</p>
              <p className="kurs-free-links">
                {film.free.links.map((l) =>
                  l.href.startsWith("/") ? (
                    <Link key={l.href} to={l.href} className="kurs-link">
                      {l.label}
                    </Link>
                  ) : (
                    <a key={l.href} href={l.href} className="kurs-link" rel="noopener">
                      {l.label}
                    </a>
                  ),
                )}
              </p>
              <div className="kurs-free-cta">
                <Cta />
              </div>
            </div>
          </div>
        </section>

        {/* 5. how a lesson works */}
        <section className="kurs-section kurs-anatomy" aria-labelledby="kurs-anatomy-h">
          <div className="kurs-wrap">
            <SectionLabel id="anatomy" />
            <h2 id="kurs-anatomy-h" className="kurs-h2">
              {lessonAnatomy.title}
            </h2>
            <ol
              className="kurs-steps"
              tabIndex={swipeTab}
              data-swipe=""
              aria-labelledby="kurs-anatomy-h"
            >
              {lessonAnatomy.steps.map((s, i) => (
                <li key={s.title} className="kurs-step-card" data-thread="cross">
                  <Sketch
                    name={(["film", "cursor", "task", "question"] as const)[i] ?? "film"}
                    className="kurs-card-icon"
                  />
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
            <SwipeDots label={swipeLabel} />
          </div>
        </section>

        {/* 6. program */}
        <section
          id="program"
          className="kurs-section kurs-program"
          aria-labelledby="kurs-program-h"
        >
          <div className="kurs-wrap">
            <SectionLabel id="program" />
            <h2 id="kurs-program-h" className="kurs-h2">
              Program: {totals.lessons} lekcji w czterech częściach, potem kolejne
            </h2>
            <p className="kurs-note">{programNote}</p>
            <div className="kurs-levels" ref={levelsRef} data-thread-column="">
              {/* the reader's marker: rides down the path as the program scrolls by (--p) */}
              <span className="kurs-path-dot" aria-hidden="true" />
              {levels.map((lv) => (
                <div key={lv.step} className="kurs-level">
                  <div className="kurs-level-head">
                    <span
                      className="kurs-level-step"
                      aria-hidden="true"
                      data-thread="pass"
                      data-say={`${threadBotLevel} ${lv.step}: ${lv.name}`}
                    >
                      {lv.step}
                    </span>
                    <div>
                      <h3>
                        Część {lv.step}: {lv.name}
                      </h3>
                      <p>{lv.summary}</p>
                    </div>
                  </div>
                  <ol className="kurs-lessons">
                    {lv.lessons.map((l) => (
                      <li key={l.n} className="kurs-lesson">
                        <details>
                          <summary>
                            <span className="kurs-lesson-n">{l.n}</span>
                            <span className="kurs-lesson-title">{l.title}</span>
                            <span className="kurs-lesson-meta">
                              {topicsLabel(l.films.length)}
                              {isStartLesson(l.n) && (
                                <span className="kurs-lesson-start">na start</span>
                              )}
                            </span>
                          </summary>
                          <div className="kurs-lesson-body">
                            <p className="kurs-outcome">
                              <strong>Po lekcji znasz odpowiedź:</strong> {l.outcome}
                            </p>
                            {l.myth && (
                              <p className="kurs-myth-chip">
                                Obalamy mit: <em>„{l.myth}”</em>
                              </p>
                            )}
                            <ol className="kurs-films" role="list" aria-label="Filmiki w lekcji">
                              {l.films.map((f, i) => (
                                <li key={f}>
                                  <span className="kurs-film-n">
                                    {l.n}.{i + 1}
                                  </span>
                                  {f}
                                </li>
                              ))}
                            </ol>
                          </div>
                        </details>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            <div className="kurs-later">
              {later.map((e) => (
                <div key={e.name} className="kurs-later-card" data-thread="cross">
                  <h3>
                    {e.name} <span>· dogrywane po jednej</span>
                  </h3>
                  <p>{e.summary}</p>
                  <ol className="kurs-later-list">
                    {e.lessons.map((x) => (
                      <li key={x.n}>
                        <span className="kurs-film-n">{x.n}</span>
                        {x.title}
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            <div className="kurs-mid-cta">
              <Cta />
            </div>
          </div>
        </section>

        {/* 7. a plain chat vs Claude set up for you: what the course changes, lesson by lesson */}
        <section className="kurs-section" aria-labelledby="kurs-compare-h">
          <div className="kurs-wrap">
            <SectionLabel id="compare" />
            <h2 id="kurs-compare-h" className="kurs-h2">
              {compare.title}
            </h2>
            <p className="kurs-note kurs-compare-lead">{compare.lead}</p>
            <table className="kurs-compare" data-thread="cross">
              <thead>
                <tr>
                  <th scope="col">
                    <span className="sr-only">{compare.topic}</span>
                  </th>
                  <th scope="col">{compare.plain}</th>
                  <th scope="col" className="kurs-compare-set">
                    {compare.setUp}
                  </th>
                </tr>
              </thead>
              <tbody>
                {compare.rows.map((r) => (
                  <tr key={r.topic}>
                    <th scope="row">{r.topic}</th>
                    <td data-col={compare.plain}>{r.plain}</td>
                    <td data-col={compare.setUp} className="kurs-compare-set">
                      {r.setUp} <span className="kurs-compare-ref">{lessonRef(r)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="kurs-note kurs-compare-note">{compare.note}</p>
          </div>
        </section>

        {/* 8. objections, answered before the ask */}
        <section className="kurs-section" aria-labelledby="kurs-myths-h">
          <div className="kurs-wrap">
            <SectionLabel id="myths" />
            <h2 id="kurs-myths-h" className="kurs-h2">
              {myths.title}
            </h2>
            <ul
              className="kurs-myths"
              tabIndex={swipeTab}
              data-swipe=""
              aria-labelledby="kurs-myths-h"
            >
              {myths.items.map((m) => (
                <li
                  key={m.myth}
                  className="kurs-myth"
                  data-thread="cross"
                  data-say={`${threadBotMyth} ${m.myth}`}
                >
                  <p className="kurs-myth-q">
                    <span className="kurs-strike">{m.myth}</span>
                  </p>
                  <p className="kurs-myth-a">{m.truth}</p>
                </li>
              ))}
            </ul>
            <SwipeDots label={swipeLabel} />
          </div>
        </section>

        {/* 9. subscription */}
        <section className="kurs-section" aria-labelledby="kurs-sub-h">
          <div className="kurs-wrap">
            <SectionLabel id="subscription" />
            <h2 id="kurs-sub-h" className="kurs-h2">
              {subscription.title}
            </h2>
            <div
              className="kurs-cards3"
              tabIndex={swipeTab}
              data-swipe=""
              aria-labelledby="kurs-sub-h"
            >
              {subscription.items.map((s, i) => (
                <article key={s.title} className="kurs-card" data-thread="cross">
                  <Sketch
                    name={(["book", "people", "plug"] as const)[i] ?? "book"}
                    className="kurs-card-icon"
                  />
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              ))}
            </div>
            <SwipeDots label={swipeLabel} />
          </div>
        </section>

        {/* 10. FAQ */}
        <section className="kurs-section" aria-labelledby="kurs-faq-h">
          <div className="kurs-wrap">
            <SectionLabel id="faq" />
            <h2 id="kurs-faq-h" className="kurs-h2">
              {faqTitle}
            </h2>
            <div className="kurs-faq">
              {film.faq.map((f) => (
                <details key={f.q} data-thread="cross">
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 11. signup */}
        <section id={FORM_ID} className="kurs-section kurs-signup" aria-labelledby="kurs-signup-h">
          <div className="kurs-wrap">
            <SectionLabel id="signup" />
            <h2 id="kurs-signup-h" className="kurs-h2">
              {signup.title}
            </h2>
            <p className="kurs-note">{polishOnly.pl}</p>
            <WaitlistForm id="kurs-form" filmOut={filmOut} />
          </div>
        </section>
      </div>

      <ThreadBot line={heroBotLine ?? botLine} terminalId={TERM_ID} mood={botMood} />
      <ClaudeDancer origin={portalAt} />
    </main>
  );
}
