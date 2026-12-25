# ADR-0021: a blog post comes out by itself on its day

Date: 2026-12-24 | Status: proposed (accepted when merged)

**Context:** A post was public from the deploy that carried it, whatever its date said. An article that belongs to a
film needed somebody to deploy it on the day of the film. The texts of all posts also sat in the one script that every
page of the site downloads, and the sitemap was a file that Vercel keeps until the next deploy.

**Decision:** A post exists from midnight in Poland on its `date`. `src/server/blog.server.ts` is the only reader of
`src/data/posts.ts`; the list, the page, `/sitemap.xml` and the chat ask it at every request. The pages get their posts
through server functions (`src/lib/blog.functions.ts`), so neither the visitor's clock nor the browser's files know a
post that waits. Before its day the address answers 404 like one that never existed. A paragraph with `film` shows once
YouTube itself says the film is public (`src/server/filmPublic.server.ts`): a planned hour can move, a dead link stays.

**Changed 2026-12-25 (Kamil):** a player is no longer hidden until its film is public. It stands in the post from the
first day with its picture, its play button and the date; before the premiere a click says when the film starts, so
nobody meets YouTube's "this video is private" (only a premiere that moved without its date in the data does that). A post that links one of his films must also carry the player
(`posts.test.ts`). Paragraphs with `film` and links to chapters still wait, because a link would open the private video.

**Alternatives:** A timer that merges or deploys on the day: one more part that can fail at night, and nothing here
merges by itself. The check in the route's loader alone, as for the free film: a loader also runs in the browser, so the
text would have to be there. A cached sitemap (`s-maxage`): it would name the post up to that much later.

**Consequences:** A click from post to post asks the server (it used to have every text already); the script of every
page is 246 KB smaller (89 KB compressed). `early` keeps the free guide, public before this rule, on the site until its
date. Programs that add a post by editing `public/sitemap.xml` or the list in `e2e/og-meta.spec.ts` have to stop: both
are made from the posts now.

**Koszt cykliczny:** none. YouTube's oEmbed address is free and needs no key.

**Traps:** The date hides a post on the site, not in this public repository, and its pictures in `public/blog/<slug>/`
answer at their own addresses from the deploy on. Whatever lists posts later, a feed or "read also" links, has to ask
`postsOut()`: `blog.server.test.ts` stops a page that reads the posts itself, `e2e/blog-day.spec.ts` looks for traces.
