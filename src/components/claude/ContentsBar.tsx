import { useEffect, useRef, useState } from "react";
import type { FoldMode } from "../../hooks/useFoldMode";
import type { Lang } from "../../i18n";
import { closeFold, lastAbove } from "../../lib/pageFold";
import type { Content } from "./types";

const T: Record<Lang, { part: string; close: string; fold: string }> = {
  en: { part: "Part", close: "Close contents", fold: "Close" },
  pl: { part: "Część", close: "Zamknij spis treści", fold: "Zwiń" },
};

/** Where the reader is: the part on the screen (-1 above the first) and the opened section they read. */
type Place = { part: number; fold: { id: string; title: string } | null };
const START: Place = { part: -1, fold: null };

function readPlace(article: Element): Place {
  const line = window.innerHeight * 0.4;
  const tops = [...article.querySelectorAll(".pm-divider")].map(
    (el) => el.getBoundingClientRect().top,
  );
  let fold: Place["fold"] = null;
  for (const d of article.querySelectorAll("details.fold[open]")) {
    const box = d.getBoundingClientRect();
    const h = d.querySelector("h2");
    if (h && box.top < line && box.bottom > line) fold = { id: h.id, title: h.textContent ?? "" };
  }
  return { part: lastAbove(tops, line), fold };
}

/** Follows the page while it scrolls, at most once per frame; changes only when the place does. */
function usePlace(root: React.RefObject<HTMLElement | null>, on: boolean): Place {
  const [place, setPlace] = useState(START);
  useEffect(() => {
    const article = root.current?.closest("article");
    if (!on || !article) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const now = readPlace(article);
      setPlace((was) => (was.part === now.part && was.fold?.id === now.fold?.id ? was : now));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    article.addEventListener("toggle", ask, true); // toggle does not bubble
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      article.removeEventListener("toggle", ask, true);
    };
  }, [root, on]);
  return place;
}

/** The page under the open sheet does not scroll (site.css). */
const holdPage = (held: boolean) => {
  document.documentElement.classList.toggle("toc-is-open", held);
};

/**
 * The contents of /claude on a phone: a bar at the bottom edge that names the part being read, and a sheet
 * with every section behind it. Before the script the bar is a plain link to the page map.
 */
export function ContentsBar({ c, lang, mode }: { c: Content; lang: Lang; mode: FoldMode }) {
  const t = T[lang];
  const bar = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const { part, fold } = usePlace(bar, mode === "phone");
  // a wider window (a turned tablet, an unfolded phone) takes the sheet away without a "close" event
  useEffect(() => () => holdPage(false), [mode]);
  if (mode === "wide") return null;

  const partTitle = part >= 0 ? c.parts[part]?.title : undefined;
  const label = (
    <>
      <span className="toc-icon" aria-hidden="true" />
      <span className="toc-text">
        {partTitle && <span className="sr-only">{c.tocLabel}: </span>}
        <span className="toc-over">
          {partTitle ? `${t.part} ${String(part + 1)} / ${String(c.parts.length)}` : c.title}
        </span>
        <span className="toc-now">{fold?.title ?? partTitle ?? c.tocLabel}</span>
      </span>
      <span className="toc-steps" aria-hidden="true">
        {c.parts.map((p, i) => (
          <i key={p.title} className={i <= part ? "on" : undefined} />
        ))}
      </span>
    </>
  );

  return (
    <div ref={bar} className="toc-bar">
      {mode === "phone" ? (
        <button
          type="button"
          className="toc-open"
          aria-haspopup="dialog"
          onClick={() => {
            const d = sheet.current;
            d?.showModal();
            holdPage(true);
            // a long list opens at the part being read; the list alone moves, not the page
            const here = d?.querySelector<HTMLElement>('[aria-current="true"]');
            const list = d?.querySelector(".toc-list");
            if (here && list) list.scrollTop = here.offsetTop - 12;
          }}
        >
          {label}
        </button>
      ) : (
        <a className="toc-open" href="#page-map">
          {label}
        </a>
      )}
      {fold && (
        <button
          type="button"
          className="toc-fold"
          onClick={() => {
            const d = document.getElementById(fold.id)?.closest("details");
            if (d) closeFold(d);
          }}
        >
          {t.fold}
        </button>
      )}
      {mode === "phone" && (
        <dialog
          ref={sheet}
          className="toc-sheet"
          aria-labelledby="toc-title"
          onClose={() => holdPage(false)}
          onClick={(e) => {
            // a tap beside the sheet, or on one of its links, closes it; the link then does its work
            const at = e.target as Element;
            if (at === e.currentTarget || at.closest("a")) e.currentTarget.close();
          }}
        >
          <div className="toc-head">
            <h2 id="toc-title">{c.tocLabel}</h2>
            <button
              type="button"
              className="toc-x"
              aria-label={t.close}
              onClick={() => sheet.current?.close()}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <ol className="toc-list">
            {c.parts.map((p, i) => (
              <li key={p.title} aria-current={i === part ? "true" : undefined}>
                <a className="toc-part" href={`#part-${String(i + 1)}`}>
                  <span className="pm-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  {p.title}
                </a>
                <ol>
                  {c.sections
                    .filter((s) => s.part === i)
                    .map((s) => (
                      <li key={s.id}>
                        <a
                          href={`#${s.id}`}
                          aria-current={s.id === fold?.id ? "location" : undefined}
                        >
                          {s.title}
                        </a>
                      </li>
                    ))}
                </ol>
              </li>
            ))}
          </ol>
        </dialog>
      )}
    </div>
  );
}
