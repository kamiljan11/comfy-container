import { Link } from "@tanstack/react-router";
import { useEffect, useId, useRef } from "react";
import { shortHelp } from "../../../data/guru/help";
import type { Lang } from "../../../i18n";
import { GURU_COPY } from "../../../lib/guru/copy";
import { crisisLevel } from "../../../lib/guru/crisis";

/** Asked once, before the first question is sent. */
export function Consent({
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
      {crisisLevel(question) && <MaybeCrisis lang={lang} />}
      <h3 id={title}>{t.consent.title}</h3>
      <p>{t.consent.text}</p>
      <Link to="/polityka-prywatnosci">{t.privacyLink}</Link>
      <div className="guru-choice">
        <button type="button" onClick={() => onAnswer(true)}>
          {t.consent.yes}
        </button>
        <button type="button" onClick={() => onAnswer(false)}>
          {t.consent.no}
        </button>
      </div>
    </section>
  );
}

/** "Really?" before the talk goes away for good. */
export function Sure({
  lang,
  what,
  onAnswer,
}: {
  lang: Lang;
  what: "clear" | "takeBack";
  onAnswer: (yes: boolean) => void;
}) {
  const t = GURU_COPY[lang];
  const { text, yes } = t.sure[what];
  const id = useId();
  const keep = useRef<HTMLButtonElement>(null);
  useEffect(() => keep.current?.focus(), []);
  return (
    <div className="guru-sure" role="group" aria-labelledby={id}>
      <p id={id}>{text}</p>
      <div className="guru-choice">
        <button type="button" onClick={() => onAnswer(true)}>
          {yes}
        </button>
        <button type="button" ref={keep} onClick={() => onAnswer(false)}>
          {t.keep}
        </button>
      </div>
    </div>
  );
}

/** Above an answer to words that may be a cry for help and may be a question about the book. */
export const MaybeCrisis = ({ lang }: { lang: Lang }) => (
  <p className="guru-maybe">{GURU_COPY[lang].maybe}</p>
);

/** The first numbers to call. It stands in GuruWindow outside of everything that depends on a state, because
 *  crisis.ts will always miss somebody (GuruWindow.test.ts walks through all states). */
export function HelpRow({ lang }: { lang: Lang }) {
  const t = GURU_COPY[lang];
  return (
    <p className="guru-helpline">
      <span>{t.help}:</span>
      {shortHelp(lang).map(({ tel, shown, short, href }) => {
        const label = short?.[lang] ?? shown;
        return href ? (
          <a key={href} href={href} target="_blank" rel="noreferrer">
            {label}
            <span className="guru-hidden">
              {" "}
              {shown} {t.newTab}
            </span>
          </a>
        ) : (
          <a key={tel} href={`tel:${tel}`} aria-label={t.callUp(label)}>
            {label}
          </a>
        );
      })}
    </p>
  );
}

/** Questions the window offers. */
export function Offers({ questions, onAsk }: { questions: string[]; onAsk: (q: string) => void }) {
  return (
    <ul className="guru-starters" role="list">
      {questions.map((q) => (
        <li key={q}>
          <button type="button" onClick={() => onAsk(q)}>
            {q}
          </button>
        </li>
      ))}
    </ul>
  );
}
