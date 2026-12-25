/**
 * YouTube links for blog posts that show one of Kamil's videos (ADR 0009).
 * Pure functions so the URL rules are tested without a browser.
 */

/** A YouTube video id: exactly 11 characters from the URL-safe base64 set. */
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

export function isVideoId(id: string): boolean {
  return VIDEO_ID.test(id);
}

/**
 * The player URL, loaded only after the reader clicks (so autoplay is what
 * they asked for). youtube-nocookie.com is YouTube's privacy-enhanced mode;
 * rel=0 keeps suggestions to the same channel.
 */
export function embedUrl(id: string): string {
  if (!isVideoId(id)) throw new Error(`not a YouTube video id: ${id}`);
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
}

/** The ordinary watch page, for the "open on YouTube" link. */
export function watchUrl(id: string): string {
  if (!isVideoId(id)) throw new Error(`not a YouTube video id: ${id}`);
  return `https://www.youtube.com/watch?v=${id}`;
}

/**
 * Whether a click plays the film, for a post that still carries a premiere. The server takes the premiere
 * out as soon as YouTube shows the film (blog.server.ts), so this answers only for a page left open over
 * that moment, and for the day on which YouTube did not answer the server: past the planned hour the film
 * plays. A film that then turns out to be moved shows YouTube's own message; a film nobody can start for
 * good would be worse.
 */
export const premierePassed = (premiere: number | undefined, now: number) =>
  premiere !== undefined && now >= premiere;
