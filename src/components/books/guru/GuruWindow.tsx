import { Link } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { Lang } from "../../../i18n";
import { setConsent, useConsent } from "../../../lib/guru/consent";
import { GURU_COPY } from "../../../lib/guru/copy";
import { crisisLevel } from "../../../lib/guru/crisis";
import { setDraft, useDraft } from "../../../lib/guru/draft";
import { GURU } from "../../../lib/guru/settings";
import {
  clearTalk,
  newCautions,
  useTalk,
  type Exchange,
  type Passage,
} from "../../../lib/guru/talk";
import type { Spot } from "../../../lib/guru/types";
import { useQuota } from "../../../lib/guru/visitor";
import { whenAgain } from "../../../lib/guru/when";
import { Sheet } from "../Sheet";
import { AnswerView, HelpView } from "./GuruAnswerView";
import { Consent, HelpRow, MaybeCrisis, Offers, Sure } from "./GuruAsides";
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
  nearby,
}: {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  /** The chapter that is open behind the window. */
  spot?: Spot;
  /** Finds the paragraph on the screen, for a reader who marked nothing. */
  nearby?: () => Passage | null;
}) {
  const t = GURU_COPY[lang];
  const talk = useTalk();
  const { text, passage, held } = useDraft();
  const asking = useAsking({ talk, lang, spot });
  const { busy } = asking;
  const agreed = useConsent();
  const quota = useQuota();
  const [sure, setSure] = useState<"clear" | "takeBack" | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const hint = useId();
  const last = talk.at(-1);
  const inCrisis = talk.some((e) => e.outcome.state === "crisis");
  const when = quota && whenAgain(quota.again, Date.now(), lang);

  useEffect(() => {
    // on a phone the keyboard would cover the window before anybody has read it
    if (!open) return;
    const consent = scroll.current?.querySelector<HTMLElement>(".guru-consent");
    if (consent)
      consent.focus(); // it waited there since the last time
    else if (hasFinePointer()) field.current?.focus();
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
              // not when it stands in the field already
              onAgain={
                e === last && !busy && text !== e.question ? () => asking.again(e) : undefined
              }
            />
          ))}
        </div>
        {held !== null && (
          <Consent lang={lang} question={held.asked.question} onAnswer={asking.answerConsent} />
        )}
        {held === null && !busy && quota?.left === 0 && (
          <div className="guru-none-left">
            <p>{t.noneLeft[quota.by](when ?? "")}</p>
            <Offers questions={t.starters} onAsk={asking.offer} />
          </div>
        )}
        {talk.length === 0 && held === null && quota?.left !== 0 && (
          <Offers questions={spot ? t.startersInReader : t.starters} onAsk={asking.offer} />
        )}
      </div>
      <HelpRow lang={lang} />
      {/* one decision at a time: while the consent is asked for there is no field */}
      <form className="guru-form" onSubmit={onSubmit} hidden={held !== null}>
        {passage ? (
          <p className="guru-passage">
            <span>
              {t.about}: <q lang="en">{passage.shown}</q>
            </span>
            <button type="button" aria-label={t.drop} onClick={() => setDraft({ passage: null })}>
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
                setDraft({ passage: nearby() });
                field.current?.focus();
              }}
            >
              {t.aboutThis}
            </button>
          )
        )}
        <p className="guru-left" id={hint}>
          {!quota ? t.daily(GURU.visitor.day) : quota.left > 0 && t.left(quota.left, when ?? "")}
        </p>
        <div className="guru-ask">
          <textarea
            ref={field}
            rows={2}
            maxLength={GURU.question.max}
            value={text}
            onChange={(e) => setDraft({ text: e.target.value })}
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
            <button key="send" type="submit" disabled={!text.trim()}>
              {t.send}
            </button>
          )}
        </div>
        {/* said again, and more fully, where the consent is asked for; after it the room belongs to the talk */}
        {!agreed && <p className="guru-privacy">{t.privacy}</p>}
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
  // the provider's filter refuses little; what it refuses may be about somebody in danger
  const maybe =
    outcome.state !== "crisis" &&
    (crisisLevel(question) !== null || (outcome.state === "failed" && outcome.filtered));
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
        {maybe && <MaybeCrisis lang={lang} />}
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
          <p className="guru-wait">
            <span>
              {t.pause[outcome.who](whenAgain(outcome.again, Date.now(), lang))}{" "}
              <Again lang={lang} onAgain={onAgain} />
            </span>
          </p>
        )}
        {outcome.state === "stopped" && (
          <p className="guru-wait">
            <span>
              {t.stopped} <Again lang={lang} onAgain={onAgain} />
            </span>
          </p>
        )}
        {outcome.state === "failed" && (
          <>
            {outcome.soFar?.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <p className="guru-wait">
              <GuruMark mood="error" />
              <span>
                {outcome.filtered ? t.filtered : outcome.soFar ? t.brokeOff : t.failed}{" "}
                {!outcome.filtered && <Again lang={lang} onAgain={onAgain} />}
              </span>
            </p>
          </>
        )}
      </div>
    </article>
  );
}

const Again = ({ lang, onAgain }: { lang: Lang; onAgain?: () => void }) =>
  onAgain && (
    <button type="button" onClick={onAgain}>
      {GURU_COPY[lang].again}
    </button>
  );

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
