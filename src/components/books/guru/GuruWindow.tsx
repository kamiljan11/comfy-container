import { Link } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { Lang } from "../../../i18n";
import { setConsent, useConsent } from "../../../lib/guru/consent";
import { GURU_COPY } from "../../../lib/guru/copy";
import { GURU } from "../../../lib/guru/settings";
import {
  clearTalk,
  newCautions,
  useQuota,
  useTalk,
  type Exchange,
  type Passage,
} from "../../../lib/guru/talk";
import type { Spot } from "../../../lib/guru/types";
import { whenAgain } from "../../../lib/guru/when";
import { Sheet } from "../Sheet";
import { AnswerView, HelpView } from "./GuruAnswerView";
import { Consent, HelpRow, Offers, Sure } from "./GuruAsides";
import guruCss from "./guru.css?url";
import { GuruMark } from "./GuruMark";
import { useAsking } from "./useAsking";
import { hasFinePointer, useKeptFocus } from "./useKeptFocus";

export const GuruStyles = () => <link rel="stylesheet" href={guruCss} precedence="guru" />;

/** The talk about the books: the same window on the shelf, on a title page and in the reader. */
export function GuruWindow({
  open,
  onClose,
  lang,
  spot,
  passage = null,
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
  const asking = useAsking({ talk, lang, spot, passage, onPassage });
  const { busy, held } = asking;
  const agreed = useConsent();
  const quota = useQuota();
  const [sure, setSure] = useState<"clear" | "takeBack" | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const hint = useId();
  const last = talk.at(-1);
  const inCrisis = talk.some((e) => e.outcome.state === "crisis");
  // a quota of yesterday says nothing any more
  const left = quota && quota.again > Date.now() ? quota.left : null;

  useEffect(() => {
    // on a phone the keyboard would cover the window before anybody has read it
    if (open && hasFinePointer()) field.current?.focus();
  }, [open]);
  useKeptFocus(open, field, scroll);

  const lastId = last?.id;
  useEffect(() => {
    // not scrollIntoView: it would also move the window around the talk
    const turn = document.getElementById(`guru-${lastId}`);
    if (open && turn) scroll.current?.scrollTo({ top: turn.offsetTop - 8 });
  }, [open, lastId]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    asking.send();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    asking.send();
  };
  const onSure = (yes: boolean) => {
    // the last turns of the talk would go along with the next question, so it goes with the consent
    if (yes && sure === "takeBack") setConsent(false);
    if (yes) clearTalk();
    setSure(null);
  };

  return (
    <Sheet name="guru" open={open} title="Guru" close={t.close} onClose={onClose}>
      <div className="guru" ref={scroll} tabIndex={-1}>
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
              onAgain={e === last && !busy ? () => asking.again(e) : undefined}
            />
          ))}
        </div>
        {held !== null && <Consent lang={lang} question={held} onAnswer={asking.answerConsent} />}
        {held === null && !busy && quota && left === 0 && (
          <div className="guru-none-left">
            <p>{t.noneLeft[quota.by](whenAgain(quota.again, Date.now(), lang))}</p>
            <Offers questions={t.starters} onAsk={asking.offer} />
          </div>
        )}
        {talk.length === 0 && held === null && left !== 0 && (
          <Offers questions={spot ? t.startersInReader : t.starters} onAsk={asking.offer} />
        )}
      </div>
      {/* one decision at a time: while the consent is asked for there is no field */}
      <form className="guru-form" onSubmit={onSubmit} hidden={held !== null}>
        {inCrisis && held === null && <HelpRow lang={lang} />}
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
            value={asking.text}
            onChange={(e) => asking.setText(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t.hint}
            aria-label={t.field}
            aria-describedby={hint}
            enterKeyHint="send"
          />
          {busy ? (
            // keys: one button that turns from "stop" into "submit" in the middle of a click sends the
            // question again
            <button key="stop" type="button" onClick={asking.stop}>
              {t.stop}
            </button>
          ) : (
            <button key="send" type="submit" disabled={!asking.text.trim()}>
              {t.send}
            </button>
          )}
        </div>
        <p className="guru-privacy" id={hint}>
          {!!left && <span className="guru-left">{t.left(left)}. </span>}
          {t.privacy}
        </p>
        {sure ? (
          <Sure key={sure} lang={lang} what={sure} onAnswer={onSure} />
        ) : (
          <div className="guru-tools">
            <Link to="/polityka-prywatnosci">{t.privacyLink}</Link>
            {talk.length > 0 && !busy && (
              <button type="button" onClick={() => setSure("clear")}>
                {t.clear}
              </button>
            )}
            {agreed && !busy && (
              <button
                type="button"
                onClick={() => (talk.length ? setSure("takeBack") : setConsent(false))}
              >
                {t.consent.takeBack}
              </button>
            )}
          </div>
        )}
      </form>
    </Sheet>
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
        {outcome.state === "pause" && (
          <>
            <p>{t.pause[outcome.who]}</p>
            <HelpRow lang={lang} />
          </>
        )}
        {outcome.state === "stopped" && (
          <p className="guru-wait">
            <span>
              {t.stopped}{" "}
              {onAgain && (
                <button type="button" onClick={onAgain}>
                  {t.again}
                </button>
              )}
            </span>
          </p>
        )}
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
