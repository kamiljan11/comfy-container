import type { ReactNode } from "react";
import type { FoldMode } from "../../hooks/useFoldMode";
import type { Lang } from "../../i18n";
import { closeFold } from "../../lib/pageFold";

const END: Record<Lang, { close: string; next: string }> = {
  en: { close: "Close", next: "Next:" },
  pl: { close: "Zwiń", next: "Dalej:" },
};

/** The end of an opened section: back up, or on to the next one, both within reach of the thumb. */
function FoldEnd({ lang, next }: { lang: Lang; next?: { id: string; title: string } }) {
  return (
    <div className="fold-end">
      <button
        type="button"
        className="fold-close"
        onClick={(e) => {
          const fold = e.currentTarget.closest("details");
          if (fold) closeFold(fold);
        }}
      >
        {END[lang].close}
      </button>
      {next && (
        <a className="fold-next" href={`#${next.id}`}>
          <span>{END[lang].next}</span> {next.title}
        </a>
      )}
    </div>
  );
}

/**
 * One section of /claude. On a wide screen a heading with its text. On a phone the same heading with one
 * line under it, and the text one tap away: a native <details>, so it opens before the script is there,
 * with the keyboard, and when the browser's own search finds a word inside. `mark` stands beside the title.
 */
export function FoldSection({
  mode,
  lang,
  id,
  title,
  gist,
  mark,
  next,
  className = "cv-sec",
  children,
}: {
  mode: FoldMode;
  lang: Lang;
  id: string;
  title: string;
  gist: string;
  mark?: ReactNode;
  next?: { id: string; title: string };
  className?: string;
  children: ReactNode;
}) {
  if (mode === "wide") {
    return (
      <section className={className} aria-labelledby={id}>
        <h2 id={id}>{title}</h2>
        {children}
      </section>
    );
  }
  return (
    <section
      className={`${className} fold-sec${mode === "server" ? " fold-wait" : ""}`}
      aria-labelledby={id}
    >
      <details className="fold">
        <summary className="fold-sum">
          <h2 id={id}>{title}</h2>
          {mark}
          <span className="fold-gist">{gist}</span>
        </summary>
        <div className="fold-body">
          {children}
          <FoldEnd lang={lang} next={next} />
        </div>
      </details>
    </section>
  );
}
