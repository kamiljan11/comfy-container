import { Link } from "@tanstack/react-router";
import { CAUTIONS } from "../../../data/guru/cautions";
import { helpFor, HELP_TEXT } from "../../../data/guru/help";
import type { Lang } from "../../../i18n";
import { GURU_COPY } from "../../../lib/guru/copy";
import type { GuruAnswer, Place, SourceRef } from "../../../lib/guru/types";

function PlaceLink({ place, lang, onGo }: { place: Place; lang: Lang; onGo: () => void }) {
  const t = GURU_COPY[lang];
  return (
    <Link
      to="/ksiazki/$book/$chapter"
      params={{ book: place.book, chapter: place.id }}
      hash={place.block > 0 ? `b${place.block}` : undefined}
      onClick={onGo}
    >
      <span lang="en">{t.chapter(place)}</span> <small>{t.edition[place.book]}</small>
    </Link>
  );
}

function SourceLink({ source, lang }: { source: SourceRef; lang: Lang }) {
  return (
    <a href={source.url} target="_blank" rel="noreferrer">
      <span lang="en">
        {source.name}, {source.author}
      </span>
      <span className="guru-hidden"> {GURU_COPY[lang].newTab}</span>
    </a>
  );
}

/** One line per chapter: three paragraphs of the same chapter are one place to open. */
const onePerChapter = (places: Place[]): Place[] =>
  places.filter((p, i) => places.findIndex((x) => x.book === p.book && x.id === p.id) === i);

export function AnswerView({
  answer,
  cautions,
  lang,
  onGo,
}: {
  answer: GuruAnswer;
  cautions: string[];
  lang: Lang;
  /** A link into the book was followed: the window makes room. */
  onGo: () => void;
}) {
  const t = GURU_COPY[lang];
  if (answer.kind === "off") return <p>{t.off}</p>;
  // a chapter that is named under a quotation, and a source above the answer, need no second line
  const quoted = answer.quotes.flatMap((q) => (q.place ? [`${q.place.book}/${q.place.id}`] : []));
  const places = onePerChapter(answer.places).filter((p) => !quoted.includes(`${p.book}/${p.id}`));
  const sources = answer.sources.filter((s) => !answer.quotes.some((q) => q.source?.id === s.id));
  return (
    <>
      <p className={`guru-label guru-label-${answer.kind}`}>
        {t.label[answer.kind]}
        {(answer.kind === "beside" || answer.kind === "both") &&
          answer.sources.map((s, i) => (
            <span key={s.id}>
              {i ? ", " : " "}
              <span lang="en">{s.name}</span>
            </span>
          ))}
      </p>
      {answer.paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      {answer.kind === "care" && <p>{t.care}</p>}
      {answer.quotes.map((q, i) => (
        <figure className="guru-quote" key={i}>
          <blockquote lang="en">{q.text}</blockquote>
          <figcaption>
            {q.place && <PlaceLink place={q.place} lang={lang} onGo={onGo} />}
            {q.source && <SourceLink source={q.source} lang={lang} />}
          </figcaption>
        </figure>
      ))}
      {CAUTIONS.filter((c) => cautions.includes(c.id)).map((c) => (
        <p className="guru-caution" key={c.id}>
          <strong>{t.caution}</strong> {c.text[lang]}
        </p>
      ))}
      {places.length > 0 && (
        <div className="guru-refs">
          <h3>{t.places}</h3>
          <ul role="list">
            {places.map((p) => (
              <li key={`${p.book}-${p.id}`}>
                <PlaceLink place={p} lang={lang} onGo={onGo} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {sources.length > 0 && (
        <div className="guru-refs">
          <h3>{t.sources}</h3>
          <ul role="list">
            {sources.map((s) => (
              <li key={s.id}>
                <SourceLink source={s} lang={lang} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

/** The guru has stepped out of its role: people who can help, first those of the reader's language. */
export function HelpView({ lang }: { lang: Lang }) {
  const t = GURU_COPY[lang];
  const text = HELP_TEXT[lang];
  return (
    <div className="guru-help">
      <h3>{text.title}</h3>
      {text.lead.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {helpFor(lang).map((country) => (
        <section key={country.id}>
          <h4>{country.name[lang]}</h4>
          <ul role="list">
            {country.lines.map((l) => (
              <li key={l.shown}>
                {l.href ? (
                  <a href={l.href} target="_blank" rel="noreferrer">
                    {l.shown}
                    <span className="guru-hidden"> {t.newTab}</span>
                  </a>
                ) : (
                  <a href={`tel:${l.tel}`} aria-label={t.callUp(l.shown)}>
                    {l.shown}
                  </a>
                )}
                <span>{l.who[lang]}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p>{text.after}</p>
    </div>
  );
}
