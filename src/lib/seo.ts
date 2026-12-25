import type { Lang } from "../i18n";

/** What a page tells about its language to those who show a shared link. */
export const OG_LOCALE = { en: "en_US", pl: "pl_PL" } as const satisfies Record<Lang, string>;

/**
 * Per-page meta for a route's head(): the document title and description plus
 * the Open Graph and Twitter tags that LinkedIn, Facebook and X read when a
 * link is shared. __root.tsx sets site-wide defaults (image, site name,
 * homepage text); a child route's tags with the same name/property win, so
 * every page that uses this shows its own title in a share preview instead of
 * the homepage's.
 */
export type PageMetaInput = {
  title: string;
  description: string;
  url: string;
  /** og:locale; the root default is en_US, Polish pages pass pl_PL */
  locale?: "en_US" | "pl_PL";
  /**
   * The share picture, a 1200x630 screenshot of this page (public/og/, made by
   * scripts/share-images.mjs from the live page). Without it the root's
   * site-wide picture is used.
   */
  image?: string;
  /** Alt text of the picture, when it is not a screenshot (e.g. the /slowniczek cards). */
  imageAlt?: string;
};

export type MetaTag =
  { title: string } | { name: string; content: string } | { property: string; content: string };

export function pageMeta({
  title,
  description,
  url,
  locale,
  image,
  imageAlt,
}: PageMetaInput): MetaTag[] {
  const alt = imageAlt ?? `Screenshot: ${title}`;
  const tags: MetaTag[] = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
  if (locale) tags.push({ property: "og:locale", content: locale });
  if (image) {
    tags.push(
      { property: "og:image", content: image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: alt },
      { name: "twitter:image", content: image },
      { name: "twitter:image:alt", content: alt },
    );
  }
  return tags;
}
