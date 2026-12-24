import { useState } from "react";
import { Link } from "@tanstack/react-router";
import type { ShownEntry } from "../../lib/slowniczek/entryEn";
import { linkMentions } from "../../lib/slowniczek/logic";
import { PL } from "../../content/slowniczek/pl";
import { useDict } from "./useDict";

/** Entry text with the other entries it mentions turned into links. */
function Linked({ text, self }: { text: string; self: string }) {
  const d = useDict();
  return (
    <>
      {linkMentions(text, d.entries, self, d.t.lang).map((p, i) =>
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
export function EntryMeta({ e }: { e: ShownEntry }) {
  const { t } = useDict();
  const ui = t.ui;
  return (
    <p className="slw-meta">
      {e.wymowa && <span className="slw-say">/{e.wymowa}/ </span>}
      <i>{t.partOfSpeech[e.czescMowy]}</i>
      {e.original && (
        <>
          {" "}
          · {ui.originalShort} <span lang="pl">{e.original}</span>
        </>
      )}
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
      {t.categories[e.kategoria].label} ·{" "}
      <abbr title={t.levels[e.poziom]}>{t.levelNames[e.poziom]}</abbr>
    </p>
  );
}

function CopyButton({ text }: { text: string }) {
  const { ui } = useDict().t;
  // the state is which label, not its text, so a language switch changes the button too
  const [label, setLabel] = useState<"copy" | "copied" | "copyFailed">("copy");
  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("copied");
    } catch (err) {
      console.warn("[slowniczek] clipboard refused", err);
      setLabel("copyFailed");
    }
    window.setTimeout(() => setLabel("copy"), 2500);
  }
  return (
    <button type="button" className="slw-copy" onClick={onCopy} aria-live="polite">
      {ui[label]}
    </button>
  );
}

/** The source name of an own definition, as written in the entry files; shown in the reader's language. */
const OWN_SOURCE = PL.ui.ownSource;

/** The whole entry, as on its own page. `headingLevel` 1 on the entry page, 2 inside a list page. */
export function EntryView({ e, headingLevel = 1 }: { e: ShownEntry; headingLevel?: 1 | 2 }) {
  const d = useDict();
  const { ui, levelNames: LEVEL_NAMES } = d.t;
  const H = headingLevel === 1 ? "h1" : "h2";
  // one level under the headword, so a heading list has no gap on the entry page
  const Sub = headingLevel === 1 ? "h2" : "h3";
  const related = e.powiazane.map(d.get).filter((x): x is ShownEntry => !!x);
  return (
    <article className="slw-entry">
      <H className="slw-head">{e.haslo}</H>
      <EntryMeta e={e} />
      <p className="slw-short">{e.krotko}</p>
      <p className="slw-long">
        <Linked text={e.dluzej} self={e.slug} />
      </p>
      <div className="slw-why">
        <Sub>{ui.whyLabel}</Sub>
        <p>{e.poCo}</p>
      </div>
      {e.przyAi && (
        <div className="slw-why slw-why-ai">
          <Sub>{ui.whyAiLabel}</Sub>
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
          <Sub>{ui.deeperLabel}</Sub>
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
                <a href={z.url} rel="noopener noreferrer" target="_blank" lang="pl">
                  {z.nazwa}
                </a>
              ) : z.nazwa === OWN_SOURCE ? (
                ui.ownSource
              ) : (
                <span lang="pl">{z.nazwa}</span>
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
