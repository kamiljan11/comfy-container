import { type Lang } from "../i18n";
import type { Post } from "../data/posts";

/** Addresses of a post's pictures; apart from the posts themselves, which stay on the server. */

/** The /blog card picture in the reader's language. */
export function coverSrc(post: Pick<Post, "cover">, lang: Lang): string {
  return lang === "en" ? (post.cover.srcEn ?? post.cover.src) : post.cover.src;
}

/** The 1200x630 picture a shared link shows (worded, so it reads without the page around it). */
export function shareImage(slug: string): string {
  return `/blog/${slug}/og.jpg`;
}
