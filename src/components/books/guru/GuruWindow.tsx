import { Link } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { Lang } from "../../../i18n";
import { hasConsent, setConsent, useConsent } from "../../../lib/guru/consent";
import { GURU_COPY } from "../../../lib/guru/copy";
import { soundsLikeCrisis } from "../../../lib/guru/crisis";
import { GURU } from "../../../lib/guru/settings";
import {
  clearTalk,
  isOpen,
  newCautions,
  useTalk,
  type Exchange,
  type Passage,
} from "../../../lib/guru/talk";
import type { Spot } from "../../../lib/guru/types";
import { Sheet } from "../Sheet";
import { AnswerView, HelpView } from "./GuruAnswerView";
import guruCss from "./guru.css?url";
import { GuruMark } from "./GuruMark";
import { askTheGuru } from "./useGuru";

export const GuruStyles = () => <link rel="stylesheet" href={guruCss} precedence="guru" />;

/** The talk about the books: the same window on the shelf, on a title page and in the reader. */
export function GuruWindow({
  open,
  onClose,
  lang,
  spot,
  passage,
  onPassage,
  nearby,
}: {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  /** The chapter that is open behind the window. */
  spot?: Spot;
  /** What the next question is about. */
  passage?: Passage | null;
  onPassage?: (p: Passage | null) => void;
  /** Finds the paragraph on the screen, for a reader who marked nothing. */
  nearby?: () => Passage | null;
}) {
  const t = GURU_COPY[lang];
  const talk = useTalk();
  const [question, setQuestion] = useState("");
  const agreed = useConsent();
  /** The question that waits for the consent of the reader; nothing of it has left the browser. */
  const [held, setHeld] = useState<string | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const call = useRef<AbortController | null>(null);
  const hint = useId();
  const last = talk.at(-1);
  const busy = !!last && isOpen(last.outcome);
  const inCrisis = talk.some((e) => e.outcome.state === "crisis");

  useEffect(() => {
    // on a phone the keyboard would cover the window before anybody has read it
    if (open && window.matchMedia("(pointer: fine)").matches) field.current?.focus();
  }, [open]);

  const asking = held !== null;
  const wasAsking = useRef(false);
  useEffect(() => {
    // the field was away while the consent was asked for; a phone would open its keyboard for nothing
    if (wasAsking.current && !asking && window.matchMedia("(pointer: fine)").matches)
      field.current?.focus();
    wasAsking.current = asking;
  }, [asking]);

  const lastId = last?.id;
  useEffect(() => {
    // not scrollIntoView: it would also move the window around the talk
    const turn = document.getElementById(`guru-${lastId}`);
    if (open && turn) turn.parentElement?.parentElement?.scrollTo({ top: turn.offsetTop - 8 });
  }, [open, lastId]);

  // a page that is left does not go on paying for an answer
  useEffect(() => () => call.current?.abort(), []);

  function ask(text: string) {
    const asked = text.trim();
    if (!asked || busy) return;
    // somebody in a crisis gets the help lines at once: they are on the page and nothing is sent
    if (!hasConsent() && !soundsLikeCrisis(asked)) return setHeld(asked);
    call.current = new AbortController();
    void askTheGuru(
      { question: asked, lang, ...(spot ? { spot } : {}), ...(passage ? { passage } : {}) },
      call.current.signal,
    );
    setQuestion("");
    onPassage?.(null);
  }
  function stop() {
    if (last) setQuestion(last.question);
    call.current?.abort();
    field.current?.focus();
  }
  function answerConsent(yes: boolean) {
    const waiting = held ?? "";
    setHeld(null);
    if (yes) {
      setConsent(true);
      ask(waiting);
    } else setQuestion(waiting);
  }
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(question);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    ask(question);
  };

  return (
    <Sheet name="guru" open={open} title="Guru" close={t.close} onClose={onClose}>
      <div className="guru">
        <p className="guru-who">
          <GuruMark />
          <span>{t.who}</span>
        </p>
        <div className="guru-talk" role="log" aria-live="polite" aria-busy={busy}>
          {talk.map((e) => (
            <ExchangeView
              key={e.id}
              exchange={e}
              cautions={newCautions(talk, e.id)}
              lang={lang}
              onGo={onClose}
              onAgain={e === last && !busy ? () => ask(e.question) : undefined}
            />
          ))}
        </div>
        {held !== null && <Consent lang={lang} question={held} onAnswer={answerConsent} />}
        {talk.length === 0 && !asking && (
          <ul className="guru-starters" role="list">
            {(spot ? t.startersInReader : t.starters).map((s) => (
              <li key={s}>
                <button type="button" onClick={() => ask(s)}>
                  {s}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {/* one decision at a time: while the consent is asked for there is no field */}
      <form className="guru-form" onSubmit={onSubmit} hidden={asking}>
        {inCrisis && !asking && <HelpLine lang={lang} />}
        {passage ? (
          <p className="guru-passage">
            <span>
              {t.about}: <q lang="en">{passage.shown}</q>
            </span>
            <button type="button" aria-label={t.drop} onClick={() => onPassage?.(null)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </p>
        ) : (
          // in a crisis the room belongs to the help lines
          nearby &&
          !inCrisis && (
            <button
              type="button"
              className="guru-attach"
              onClick={() => {
                onPassage?.(nearby());
                field.current?.focus();
              }}
            >
              {t.aboutThis}
            </button>
          )
        )}
        <div className="guru-ask">
          <textarea
            ref={field}
            rows={2}
            maxLength={GURU.question.max}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t.hint}
            aria-label={t.field}
            aria-describedby={hint}
            enterKeyHint="send"
          />
          {busy ? (
            // keys: one button that turns from "stop" into "submit" in the middle of a click sends the
            // question again
            <button key="stop" type="button" onClick={stop}>
              {t.stop}
            </button>
          ) : (
            <button key="send" type="submit" disabled={!question.trim()}>
              {t.send}
            </button>
          )}
        </div>
        <p className="guru-privacy" id={hint}>
          {t.privacy} <Link to="/polityka-prywatnosci">{t.privacyLink}</Link>
          {talk.length > 0 && !busy && (
            <>
              {" "}
              <button type="button" onClick={clearTalk}>
                {t.clear}
              </button>
            </>
          )}
          {agreed && !busy && (
            <>
              {" "}
              <button
                type="button"
                onClick={() => {
                  setConsent(false);
                  clearTalk(); // its last turns would go along with the next question
                }}
              >
                {t.consent.takeBack}
              </button>
            </>
          )}
        </p>
      </form>
    </Sheet>
  );
}

/** Asked once, before the first question is sent. */
function Consent({
  lang,
  question,
  onAnswer,
}: {
  lang: Lang;
  question: string;
  onAnswer: (yes: boolean) => void;
}) {
  const t = GURU_COPY[lang];
  const title = useId();
  const box = useRef<HTMLElement>(null);
  // on the box, not on the button: a second Enter must not agree by accident
  useEffect(() => box.current?.focus(), []);
  return (
    <section className="guru-consent" ref={box} tabIndex={-1} aria-labelledby={title}>
      <p className="guru-q">
        <span className="guru-hidden">{t.you} </span>
        {question}
      </p>
      <h3 id={title}>{t.consent.title}</h3>
      <p>
        {t.consent.text} <Link to="/polityka-prywatnosci">{t.privacyLink}</Link>
      </p>
      <div>
        <button type="button" onClick={() => onAnswer(true)}>
          {t.consent.yes}
        </button>
        <button type="button" onClick={() => onAnswer(false)}>
          {t.consent.no}
        </button>
      </div>
      {/* a crisis that crisis.ts did not hear must not end at a legal text */}
      <HelpLine lang={lang} />
    </section>
  );
}

function ExchangeView({
  exchange: { id, question, passage, outcome },
  cautions,
  lang,
  onGo,
  onAgain,
}: {
  exchange: Exchange;
  cautions: string[];
  lang: Lang;
  onGo: () => void;
  onAgain?: () => void;
}) {
  const t = GURU_COPY[lang];
  return (
    <article className="guru-turn" id={`guru-${id}`}>
      <h3 className="guru-q">
        <span className="guru-hidden">{t.you} </span>
        {question}
        {passage && (
          <small>
            {t.about}: <q lang="en">{passage.shown}</q>
          </small>
        )}
      </h3>
      <div className={`guru-a guru-a-${outcome.state}`}>
        {outcome.state === "waiting" && <Waiting lang={lang} />}
        {outcome.state === "answering" && (
          <>
            {outcome.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <p className="guru-wait">
              <GuruMark mood="thinking" />
              <span className="guru-hidden">{t.thinking}</span>
            </p>
          </>
        )}
        {outcome.state === "answered" && (
          <AnswerView answer={outcome.answer} cautions={cautions} lang={lang} onGo={onGo} />
        )}
        {outcome.state === "crisis" && <HelpView lang={lang} />}
        {outcome.state === "pause" && <p>{t.pause[outcome.who]}</p>}
        {outcome.state === "failed" && (
          <p className="guru-wait">
            <GuruMark mood="error" />
            <span>
              {t.failed}{" "}
              {onAgain && (
                <button type="button" onClick={onAgain}>
                  {t.again}
                </button>
              )}
            </span>
          </p>
        )}
      </div>
    </article>
  );
}

const LONG_MS = 7000;

function Waiting({ lang }: { lang: Lang }) {
  const t = GURU_COPY[lang];
  const [long, setLong] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setLong(true), LONG_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <p className="guru-wait">
      <GuruMark mood="thinking" /> {long ? t.stillThinking : t.thinking}
    </p>
  );
}

/** The first numbers to call: after a question that sounded like a crisis, and next to the consent. */
function HelpLine({ lang }: { lang: Lang }) {
  const t = GURU_COPY[lang];
  const numbers = lang === "pl" ? ["112", "800 70 2222"] : ["112", "988 (USA)"];
  return (
    <p className="guru-helpline">
      {t.help}:{" "}
      {numbers.map((n) => (
        <a key={n} href={`tel:${n.replace(/\D/g, "")}`} aria-label={t.callUp(n)}>
          {n}
        </a>
      ))}
      <a href="https://findahelpline.com/" target="_blank" rel="noreferrer">
        findahelpline.com<span className="guru-hidden"> {t.newTab}</span>
      </a>
    </p>
  );
}
