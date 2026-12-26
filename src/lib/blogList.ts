/**
 * How a phone reads the list of posts: which kinds it can ask for and how many cards stand open at first.
 * The kinds come from the data (a film in the post, the outlet of a text published elsewhere), so a new
 * outlet gets its button by itself. A wide screen shows all cards at once and none of this.
 */

/** The width up to which /blog is a phone's list; site.css says the same number. */
export const PHONE = "(max-width: 760px)";
/** Cards open at first: the large one and seven rows, about three screens. */
export const FIRST_ON_PHONE = 8;

export const ALL = "all";
/** "all", "film", or the name of an outlet as written in the post's `external.source`. */
export type Kind = string;

type Card = { film: boolean; external?: { source: string } };

export function ofKind<T extends Card>(posts: readonly T[], kind: Kind): readonly T[] {
  if (kind === ALL) return posts;
  if (kind === "film") return posts.filter((p) => p.film);
  return posts.filter((p) => p.external?.source === kind);
}

/** The buttons worth showing: all, then every kind that some but not all posts are. */
export function kindsOf(posts: readonly Card[]): Kind[] {
  const outlets = new Set(posts.flatMap((p) => p.external?.source ?? []));
  const kinds = ["film", ...outlets].filter((k) => {
    const n = ofKind(posts, k).length;
    return n > 0 && n < posts.length;
  });
  return [ALL, ...kinds];
}
