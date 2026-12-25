import type { Lang } from "../i18n";

/**
 * A page of this site in the reader's language. The language has to travel in the address: the
 * homepage can be in one that was only set by the URL and never saved, and the next page would fall
 * back to the browser's.
 */
export const langHref = (path: string, lang: Lang, hash?: string) =>
  `${path}?lang=${lang}${hash ? `#${hash}` : ""}`;
