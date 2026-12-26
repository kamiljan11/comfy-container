import { POSTS, type Block, type Post, type PostBody } from "../data/posts";
import { type Lang } from "../i18n";
import { dayKey } from "../lib/slowniczek/logic";
import { isFilmPublic } from "./filmPublic.server";

/**
 * The blog as a visitor may see it. A post exists from midnight in Poland on its date: until then no
 * list, sitemap or chat answer names it and its address answers 404; from then on it stands there
 * without a deploy (ADR 0021).
 *
 * Everything that shows posts asks here, on the server and at every request. No page imports
 * data/posts.ts itself: its texts would travel to every browser, also the ones that still wait for
 * their day (blog.server.test.ts keeps it so).
 */

/** Today in Poland, "2027-01-14". */
export const today = (): string => dayKey(new Date());

/** The posts that exist on this day, newest first. */
export function postsOut(day: string, posts: readonly Post[] = POSTS): Post[] {
  return posts.filter((p) => p.early || p.date <= day).sort((a, b) => b.date.localeCompare(a.date));
}

/** What the card of a post on /blog shows. */
export type PostCard = Pick<Post, "slug" | "date" | "external" | "cover"> & {
  body: Record<Lang, Pick<PostBody, "title" | "description">>;
  /** the post shows a player, also before the film's premiere (the reader can ask for these on a phone) */
  film: boolean;
};

export function postCards(day: string, posts?: readonly Post[]): PostCard[] {
  const words = ({ title, description }: PostBody) => ({ title, description });
  return postsOut(day, posts).map(({ slug, date, external, cover, body }) => ({
    slug,
    date,
    external,
    cover,
    body: { pl: words(body.pl), en: words(body.en) },
    film: body.pl.blocks.some((b) => b.t === "youtube"),
  }));
}

/** The post to read after this one: the next older, and after the oldest the newest again. */
export function nextCard(slug: string, day: string, posts?: readonly Post[]): PostCard | null {
  const cards = postCards(day, posts);
  const at = cards.findIndex((p) => p.slug === slug);
  if (at < 0 || cards.length < 2) return null;
  return cards[(at + 1) % cards.length];
}

/** The film YouTube has to be asked about: one a paragraph links, or a player that waits for its premiere. */
const filmOf = (b: Block): string | undefined =>
  b.t === "p" ? b.film : b.t === "youtube" && b.premiere ? b.id : undefined;

/** The block as the page gets it, or none when it only makes sense with a film that is not public yet. */
function whenFilm(b: Block, open: boolean): Block[] {
  if (b.t !== "youtube") return open ? [b] : [];
  return [open ? { ...b, premiere: undefined } : b];
}

/**
 * One post as its page shows it, or null when there is none on this day. A paragraph about a film
 * that YouTube does not show yet is left out: its link would lead to "this video is private". The
 * player of such a film stays and says when the film starts; it forgets the date once the film is out.
 */
export async function readPost(
  slug: string,
  day: string,
  { posts = POSTS, filmIsPublic = isFilmPublic }: ReadOptions = {},
): Promise<Post | null> {
  const post = postsOut(day, posts).find((p) => p.slug === slug);
  if (!post) return null;
  const films = new Set(
    Object.values(post.body).flatMap((b) => b.blocks.flatMap((x) => filmOf(x) ?? [])),
  );
  const open = new Map(
    await Promise.all([...films].map(async (id) => [id, await filmIsPublic(id)] as const)),
  );
  const shown = (b: PostBody): PostBody => ({
    ...b,
    blocks: b.blocks.flatMap((x) => whenFilm(x, open.get(filmOf(x) ?? "") !== false)),
  });
  return { ...post, body: { pl: shown(post.body.pl), en: shown(post.body.en) } };
}

type ReadOptions = {
  posts?: readonly Post[];
  filmIsPublic?: (id: string) => Promise<boolean>;
};
