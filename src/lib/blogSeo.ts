import type { Post } from "../data/posts";
import type { Lang } from "../i18n";
import { sitePath } from "./blogText.ts";

/**
 * What a search engine reads about a blog post. `?lang=en` has the English texts, for shared links,
 * but the canonical address is the Polish page, so only the Polish ones are measured for results.
 *
 * The limits (sources read 2026-12-24): Google names none and cuts to the width of the screen
 * (developers.google.com/search/docs/appearance/title-link and /snippet). Titles: 50-60 characters
 * (Semrush, 550 px; Ahrefs, 600 px). Descriptions: cut at about 160 characters on a desktop and 120
 * on a phone (Ahrefs), advised up to 155 (Yoast). So the point of a description goes first.
 *
 * ADVISED is what to aim for. A little over is allowed when the text reads worse cut: the title is
 * written for people first. MAX is where the test stops.
 */
export const ADVISED_SEARCH_TITLE = 60;
export const ADVISED_SEARCH_DESCRIPTION = 155;
export const MAX_SEARCH_TITLE = 65;
export const MAX_SEARCH_DESCRIPTION = 165;
export const MIN_SEARCH_DESCRIPTION = 70;

export const SITE = "https://kamiljan.com";
const SUFFIX = " | Kamil Jan";

export const postUrl = (slug: string): string => `${SITE}/blog/${slug}`;

/** The <title>: the short search title when the post has one, the site's name only if it fits. */
export function searchTitle(post: Post, lang: Lang = "pl"): string {
  const title = post.body[lang].seoTitle ?? post.body[lang].title;
  return title.length + SUFFIX.length <= ADVISED_SEARCH_TITLE ? title + SUFFIX : title;
}

/** Texts of a post longer than advised, for the person who writes it; not an error. */
export function lengthNotes(post: Post): string[] {
  const note = (name: string, text: string, advised: number) =>
    text.length > advised
      ? [
          `${name}: ${text.length} characters, ${advised} show whole; keep it only if a shorter one reads worse`,
        ]
      : [];
  return [
    ...note("search title", searchTitle(post), ADVISED_SEARCH_TITLE),
    ...note("description", post.body.pl.description, ADVISED_SEARCH_DESCRIPTION),
  ];
}

/** JSON for a script element: "<" is escaped, so no text can close it. */
export const ldJson = (data: unknown): string => JSON.stringify(data).replace(/</g, "\\u003c");

/** The day the text last changed for its readers. */
export const modified = (post: Pick<Post, "date" | "updated">): string => post.updated ?? post.date;

export function blogPostingLd(post: Post, lang: Lang = "pl"): Record<string, unknown> {
  const body = post.body[lang];
  const url = postUrl(post.slug);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: body.title,
    description: body.description,
    image: {
      "@type": "ImageObject",
      url: SITE + post.cover.src,
      width: post.cover.width,
      height: post.cover.height,
    },
    datePublished: post.date,
    dateModified: modified(post),
    inLanguage: lang,
    author: { "@type": "Person", name: "Kamil Jan Włodarczyk", url: SITE },
    mainEntityOfPage: url,
    ...(post.external ? { isBasedOn: post.external.url } : {}),
  };
}

/**
 * The posts shown under "Read also": the ones this post names, then the ones that name it. Naming
 * an older post is enough for a link in both directions, so no old text has to be edited.
 */
export function relatedPosts(post: Post, all: readonly Post[]): Post[] {
  const named = post.related.flatMap((slug) => all.find((p) => p.slug === slug) ?? []);
  const naming = all.filter((p) => p.related.includes(post.slug) && !named.includes(p));
  return [...named, ...naming];
}

/** Links of a text into this site, without the ones to the post itself. */
export function internalLinks(hrefs: readonly string[], slug: string): string[] {
  return hrefs.flatMap((h) => {
    const path = sitePath(h);
    return path && path.split("#")[0] !== `/blog/${slug}` ? [path] : [];
  });
}
