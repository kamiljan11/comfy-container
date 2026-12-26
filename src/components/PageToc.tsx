import { type Lang } from "../i18n";

/** Fewer headings than this are seen by scrolling; a list of them would only push the text down. */
const MIN_HEADINGS = 4;

const LABEL: Record<Lang, string> = { pl: "Na tej stronie", en: "On this page" };

/**
 * The headings of a long text as a folded list, under its lead. Shown on a phone only (site.css .toc):
 * there an article is up to 34 screens long and nothing else says what is in it. Native <details> and
 * plain #links, so it works before and without the script.
 */
export function PageToc({
  items,
  lang,
}: {
  items: readonly { id: string; text: string }[];
  lang: Lang;
}) {
  if (items.length < MIN_HEADINGS) return null;
  return (
    <details className="toc">
      <summary>
        {LABEL[lang]} <span className="toc-n">{items.length}</span>
      </summary>
      <ol>
        {items.map((h) => (
          <li key={h.id}>
            <a href={`#${h.id}`}>{h.text}</a>
          </li>
        ))}
      </ol>
    </details>
  );
}
