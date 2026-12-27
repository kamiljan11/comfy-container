import { memo, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import file from "../data/workday.json";
import { WORKDAY_COPY } from "../content/workday";
import type { Lang } from "../i18n";
import {
  clock,
  laneWorks,
  middle,
  playAt,
  readWorkDay,
  readingAt,
  ridge,
  stretches,
  type Lane,
} from "../lib/workday";
import { langHref } from "../lib/langHref";
import { whileSeen } from "../lib/atRest";
import { SectionHead } from "./SectionHead";

/**
 * One real working day as a chart that can be played: every conversation with Claude is a line across 24
 * hours, and the ridge above it is as high as the number of agents it had at work. The clock is a plain
 * range input laid over the chart, so a mouse, a finger, the arrow keys and a screen reader all move the
 * same thing. The server sends the whole chart, so nothing waits for a script or for an animation.
 */

const DAY = readWorkDay(file);
const LAST = DAY.steps - 1;
const START = DAY.totals.busiestStep;
/** The whole day in this time when it plays. */
const PLAY_MS = 11_000;
const MOST_STOPPED = Math.max(...DAY.stopped);

const LaneRow = memo(function LaneRow({
  lane,
  name,
  works,
}: {
  lane: Lane;
  name: string;
  works: boolean;
}) {
  return (
    <div className={works ? "day-lane is-at-work" : "day-lane"}>
      <span className="day-name">{name}</span>
      <svg
        viewBox={`0 0 ${String(DAY.steps)} ${String(lane.peak)}`}
        style={{ "--peak": lane.peak } as CSSProperties}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path className="day-ridge" d={ridge(lane)} />
        {stretches(lane.talking).map(([from, to]) => (
          <path
            key={from}
            className="day-talk"
            d={`M${String(from)} ${String(lane.peak)}H${String(to)}`}
          />
        ))}
      </svg>
    </div>
  );
});

/** Marks of one kind across the day: a dot for each step with a message, a bar for what the checks stopped. */
const Marks = memo(function Marks({
  counts,
  kind,
}: {
  counts: number[];
  kind: "owner" | "stopped";
}) {
  return (
    <div className={`day-marks day-marks-${kind}`} aria-hidden="true">
      {counts.map((n, s) =>
        n > 0 ? (
          <i
            // a step of the day never moves: the position is the key
            key={s}
            style={
              {
                left: `${(middle(s, DAY.steps) * 100).toFixed(2)}%`,
                "--n": (kind === "stopped" ? n / MOST_STOPPED : Math.min(n, 5) / 5).toFixed(2),
              } as CSSProperties
            }
          />
        ) : null,
      )}
    </div>
  );
});

export function WorkDay({ lang }: { lang: Lang }) {
  const t = WORKDAY_COPY[lang];
  const [step, setStep] = useState(START);
  const [playing, setPlaying] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);
  /** What is playing: from this step to that one. */
  const clip = useRef({ from: 0, to: START });
  /** Where the reader paused, or null when the next play starts from midnight. */
  const resumeAt = useRef<number | null>(null);
  /** The clock has started by itself, or the reader took it over: it no longer starts by itself. */
  const taken = useRef(false);
  const now = readingAt(DAY, step);
  const time = clock(step * DAY.step);

  // The needle moves without React: only a new ten minutes draws the figures again.
  const place = useCallback((at: number) => {
    chartRef.current?.style.setProperty("--at", String(at));
  }, []);

  const play = useCallback((from: number, to: number) => {
    clip.current = { from, to };
    setPlaying(true);
  }, []);

  // The clock runs while the section is on the screen (the figures beside the button run with the chart below it) and
  // the page stands still, and goes on from where it was.
  useEffect(() => {
    const el = chartRef.current?.closest("section");
    if (!playing || !el) return;
    return whileSeen(el, () => {
      const { from, to } = clip.current;
      let frame = 0;
      let begin: number | null = null;
      const tick = (ms: number) => {
        begin ??= ms;
        const {
          at,
          step: s,
          done,
        } = playAt({ from, to, steps: DAY.steps, dayMs: PLAY_MS }, ms - begin);
        place(at);
        setStep(s);
        resumeAt.current = done ? null : s;
        clip.current.from = s;
        if (done) setPlaying(false);
        else frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      return () => {
        cancelAnimationFrame(frame);
      };
    });
  }, [playing, place]);

  // Plays once by itself when the chart comes into view, up to the busiest moment of the day.
  useEffect(() => {
    const el = chartRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const end = whileSeen(
      el,
      () => {
        if (!taken.current) play(0, START);
        taken.current = true;
        return () => undefined;
      },
      { threshold: 0.35 },
    );
    return end;
  }, [play]);

  const moveTo = (s: number) => {
    taken.current = true;
    setPlaying(false);
    resumeAt.current = s;
    setStep(s);
    place(middle(s, DAY.steps));
  };

  const onPlay = () => {
    taken.current = true;
    if (playing) return setPlaying(false);
    const from = resumeAt.current;
    play(from === null || from >= LAST ? 0 : from, LAST);
  };

  const readings = [
    { key: "conversations", n: now.conversations, text: t.now.conversations },
    { key: "agents", n: now.agents, text: t.now.agents },
    { key: "stopped", n: now.stopped, text: t.now.stopped },
    // only when the figures hold the hours of the owner's messages
    ...(now.owner === undefined ? [] : [{ key: "owner", n: now.owner, text: t.now.owner }]),
  ];
  const whole = [
    { n: DAY.totals.agents, text: t.whole.agents },
    { n: DAY.totals.ownerMessages, text: t.whole.owner },
    { n: DAY.totals.stopped, text: t.whole.stopped },
    { n: DAY.published.length, text: t.whole.published },
  ];

  return (
    <section className="day" id="day">
      <div className="container">
        <SectionHead station="day" label={t.label} title={t.title} lead={t.lead} />

        <div className="day-board">
          <div className="day-now">
            {/* the clock input says all of this to a screen reader, in one sentence */}
            <span className="day-clock" aria-hidden="true">
              {time}
            </span>
            <dl aria-hidden="true">
              {readings.map((r) => (
                <div key={r.key} className={`day-reading day-reading-${r.key}`}>
                  <dt>{r.text}</dt>
                  <dd>{r.n}</dd>
                </div>
              ))}
            </dl>
            <button type="button" className="day-play" onClick={onPlay}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path
                  d={playing ? "M2 1h3v10H2zM7 1h3v10H7z" : "M2 1l9 5-9 5z"}
                  fill="currentColor"
                />
              </svg>
              {playing ? t.pause : t.play}
            </button>
          </div>

          <div
            className="day-chart"
            ref={chartRef}
            style={{ "--at": middle(START, DAY.steps) } as CSSProperties}
          >
            <input
              type="range"
              min={0}
              max={LAST}
              value={step}
              aria-label={t.slider}
              aria-valuetext={t.sentence({ time, ...now })}
              onChange={(e) => moveTo(Number(e.target.value))}
            />
            {DAY.owner && (
              <div className="day-lane day-lane-marks">
                <span className="day-name">{t.ownerRow}</span>
                <Marks counts={DAY.owner} kind="owner" />
              </div>
            )}
            {DAY.lanes.map((lane) => (
              <LaneRow
                key={lane.id}
                lane={lane}
                name={t.lanes[lane.id]}
                works={laneWorks(lane, step)}
              />
            ))}
            <div className="day-lane day-lane-marks">
              <span className="day-name">{t.stoppedRow}</span>
              <Marks counts={DAY.stopped} kind="stopped" />
            </div>
            <div className="day-veil" aria-hidden="true" />
            <div className="day-needle" aria-hidden="true" />
            <div className="day-hours" aria-hidden="true">
              {[0, 6, 12, 18, 24].map((h) => (
                <span key={h} style={{ left: `${String((h / 24) * 100)}%` }}>
                  {clock(h * 60)}
                </span>
              ))}
            </div>
          </div>

          <ul className="day-whole">
            {whole.map((w) => (
              <li key={w.text}>
                <b>{w.n}</b> {w.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="day-after">
          <div>
            <h3 className="day-sub">{t.resultsTitle}</h3>
            <ul className="day-results">
              {t.results.map((r) => (
                <li key={r.pr}>
                  <a href={langHref(r.href, lang)}>
                    <time>{clock(DAY.published.find((p) => p.pr === r.pr)?.minute ?? 0)}</time>
                    <span>{r.text}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="day-note">{t.note(DAY.totals.shorter)}</p>
        </div>
      </div>
    </section>
  );
}

/** For the hero: how many tasks went to agents that day, with a way down to the chart. */
export function WorkDayTeaser({ text }: { text: string }) {
  return (
    <a className="hero-stat-day" href="#day">
      <div className="hero-stat-val">{DAY.totals.agents}</div>
      <div className="hero-stat-lbl">
        {text} <span aria-hidden="true">↓</span>
      </div>
    </a>
  );
}
