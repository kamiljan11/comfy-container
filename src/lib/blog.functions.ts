import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { postCards, readPost, relatedLinks, today } from "../server/blog.server";

/**
 * How the blog pages get their posts. Server functions, because a route's loader also runs in the
 * browser: there the visitor's clock would decide the day, and the texts would have to travel along.
 */
export const loadPostCards = createServerFn({ method: "GET" }).handler(() => postCards(today()));

export const loadPost = createServerFn({ method: "GET" })
  .inputValidator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const day = today();
    const post = await readPost(slug, day);
    if (!post) throw notFound();
    return { post, related: relatedLinks(post, day) };
  });
