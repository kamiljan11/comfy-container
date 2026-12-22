import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CATEGORIES, type Entry } from "../../lib/slowniczek/entry";
import { LEVEL_NAMES, LEVELS, ui } from "../../content/slowniczek/pl";
import { ENTRIES, getEntry } from "../../content/slowniczek";
import { linkMentions } from "../../lib/slowniczek/logic";

/** Entry text with the other entries it mentions turned into links. */
function Linked({ text, self }: { text: string; self: string }) {
  return (
    <>
      {linkMentions(text, ENTRIES, self).map((p, i) =>
        typeof p === "string" ? (
          p
        ) : (
          <Link key={i} to="/slowniczek/$slug" params={{ slug: p.slug }} className="slw-mention">
            {p.text}
          </Link>
        ),
      )}
    </>
  );
}

/** "/fju szot/ rzecz. · ang. few-shot prompting": the dictionary line under a headword. */
export function EntryMeta({ e }: { e: Entry }) {
  return (
    <p className="slw-meta">
      {e.wymowa && <span className="slw-say">/{e.wymowa}/ </span>}
      <i>{e.czescMowy}</i>
      {e.en && e.en.toLowerCase() !== e.haslo.toLowerCase() && (
        <>
          {" "}
          · {ui.englishShort} {e.en}
        </>
      )}
      {e.inaczej && (
        <>
          {" "}
          · {ui.alsoCalled} {e.inaczej.join(", ")}
        </>
      )}
      {" · "}
      {CATEGORIES[e.kategoria].label} ·{" "}
      <abbr title={LEVELS[e.poziom]}>{LEVEL_NAMES[e.poziom]}</abbr>
    </p>
  );
}

function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState<string>(ui.copy);
  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel(ui.copied);
    } catch (err) {
      console.warn("[slowniczek] clipboard refused", err);
      setLabel(ui.copyFailed);
    }
    window.setTimeout(() => setLabel(ui.copy), 2500);
  }
  return (
    <button type="button" className="slw-copy" onClick={onCopy} aria-live="polite">
      {label}
    </button>
  );
}

/** The whole entry, as on its own page. `headingLevel` 1 on the entry page, 2 inside a list page. */
export function EntryView({ e, headingLevel = 1 }: { e: Entry; headingLevel?: 1 | 2 }) {
  const H = headingLevel === 1 ? "h1" : "h2";
  const related = e.powiazane.map(getEntry).filter((x): x is Entry => !!x);
  return (
    <article className="slw-entry">
      <H className="slw-head">{e.haslo}</H>
      <EntryMeta e={e} />
      <p className="slw-short">{e.krotko}</p>
      <p className="slw-long">
        <Linked text={e.dluzej} self={e.slug} />
      </p>
      <div className="slw-why">
        <h3>{ui.whyLabel}</h3>
        <p>{e.poCo}</p>
      </div>
      {e.przyAi && (
        <div className="slw-why slw-why-ai">
          <h3>{ui.whyAiLabel}</h3>
          <p>{e.przyAi}</p>
        </div>
      )}
      <ol className="slw-prompts">
        {e.prompty.map((p) => (
          <li key={p.lepiej} className="slw-pair">
            <p className="slw-weak">
              <b>{ui.weak}:</b> {p.slabo}
            </p>
            <div className="slw-better">
              <p>
                <b>{ui.better}:</b> {p.lepiej}
              </p>
              <CopyButton text={p.lepiej} />
            </div>
            {p.dlaczego && <p className="slw-because">{p.dlaczego}</p>}
          </li>
        ))}
      </ol>
      {e.glebiej.length > 0 && (
        <div className="slw-deeper">
          <h3>{ui.deeperLabel}</h3>
          <ul>
            {e.glebiej.map((g) => (
              <li key={g.poziom}>
                <b>{LEVEL_NAMES[g.poziom]}:</b> <Linked text={g.tekst} self={e.slug} />
              </li>
            ))}
          </ul>
        </div>
      )}
      <dl className="slw-foot">
        {related.length > 0 && (
          <>
            <dt>{ui.relatedLabel}</dt>
            <dd>
              {related.map((r, i) => (
                <span key={r.slug}>
                  {i > 0 && ", "}
                  <Link to="/slowniczek/$slug" params={{ slug: r.slug }}>
                    {r.haslo}
                  </Link>
                </span>
              ))}
            </dd>
          </>
        )}
        <dt>{ui.sourceLabel}</dt>
        <dd>
          {e.zrodla.map((z, i) => (
            <span key={z.nazwa}>
              {i > 0 && "; "}
              {z.url ? (
                <a href={z.url} rel="noopener noreferrer" target="_blank">
                  {z.nazwa}
                </a>
              ) : (
                z.nazwa
              )}
            </span>
          ))}
        </dd>
      </dl>
      {e.film && (
        <p>
          <a className="slw-film" href={e.film} rel="noopener noreferrer" target="_blank">
            {ui.filmLabel}
          </a>
        </p>
      )}
    </article>
  );
}
