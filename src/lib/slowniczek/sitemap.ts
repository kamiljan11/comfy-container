import { SW_SCOPE } from "./pwa";

const SITE = "https://kamiljan.com";

/** The pages of the dictionary that are not one entry. */
export const DICTIONARY_PAGES = [SW_SCOPE, `${SW_SCOPE}/spis`, `${SW_SCOPE}/mapa`] as const;

/**
 * Entries left out of the sitemap until their text is better (read 2026-12-24): we do not recommend them. They are
 * not hidden: the dictionary and /slowniczek/spis link them, so a search engine may still find them, as it could
 * before. Fixed one? Take its line out.
 */
export const HELD_BACK: Readonly<Record<string, string>> = {
  "falszywa-strona": "promises how to report a fraud and does not say it",
  "limit-wiadomosci": "says little beyond the word itself",
  streszczenie: "an everyday word, the entry adds only advice to check the original",
};

/**
 * /sitemap-slowniczek.xml: the pages of the dictionary, then every entry that is not held back. No <lastmod>: an entry knows the
 * day it was added, not the day it last changed, and Google uses the date only while it is true.
 * Slugs need no escaping, the entry schema allows a-z, 0-9 and "-" only. Pure.
 */
export function dictionarySitemap(slugs: readonly string[]): string {
  const paths = [
    ...DICTIONARY_PAGES,
    ...slugs.filter((s) => !Object.hasOwn(HELD_BACK, s)).map((s) => `${SW_SCOPE}/${s}`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join("\n")}
</urlset>
`;
}
