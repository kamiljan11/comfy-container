import { createFileRoute, Link } from "@tanstack/react-router";
import { type Lang } from "../i18n";
import { ssrLangFor } from "../hooks/useLang";
import { usePageLang } from "../hooks/usePageLang";
import { loadPostCards } from "../lib/blog.functions";
import { formatDate } from "../lib/formatDate";
import { coverSrc } from "../lib/postPictures";
import { OG_LOCALE, pageMeta } from "../lib/seo";
import type { PostCard } from "../server/blog.server";

/**
 * /blog — the posts that exist today, newest first. The server picks them at
 * every request (src/server/blog.server.ts), so a post dated ahead joins the
 * list on its day.
 */

/** Title and description follow the language in the address; without one they are Polish, like the page. */
const META: Record<Lang, { title: string; description: string }> = {
  pl: {
    title: "Blog: automatyzacja i AI w praktyce | Kamil Jan",
    description:
      "Wpisy o tym, co buduję z AI: narzędzia, które zbudowałem, wdrożenia, którymi mogę się podzielić, i rzeczy, których się przy tym nauczyłem.",
  },
  en: {
    title: "Blog: automation and AI in practice | Kamil Jan",
    description:
      "Posts about what I build with AI: tools I have made, rollouts I can share, and what I learned on the way.",
  },
};

export const Route = createFileRoute("/blog/")({
  loader: () => loadPostCards(),
  head: ({ match }) => {
    const lang = ssrLangFor("/blog", match.search);
    return {
      meta: [
        ...pageMeta({
          ...META[lang],
          url: "https://kamiljan.com/blog",
          locale: OG_LOCALE[lang],
        }),
      ],
      links: [{ rel: "canonical", href: "https://kamiljan.com/blog" }],
    };
  },
  component: BlogPage,
});

const COPY: Record<
  Lang,
  { eyebrow: string; h1: string; lead: string; read: string; source: string }
> = {
  pl: {
    eyebrow: "BLOG",
    h1: "Dzielę się tym, co robię z AI",
    lead: "Czego się uczę, nad czym pracuję i wdrożenia, którymi mogę się podzielić publicznie.",
    read: "Czytaj",
    source: "Opublikowane na",
  },
  en: {
    eyebrow: "BLOG",
    h1: "Sharing what I'm building with AI",
    lead: "What I'm learning, what I'm working on, and public implementations I can share.",
    read: "Read",
    source: "Published on",
  },
};

/** The photo's author and licence over the card; a CC licence gets its two links. */
function Credit({ cover, lang }: { cover: PostCard["cover"]; lang: Lang }) {
  const text = cover.credit?.[lang];
  if (!text) return null;
  const links = cover.creditLinks;
  if (!links) return <span className="blog-credit">{text}</span>;
  const [author, rest] = text.split(`, ${links.licenceName}`);
  return (
    <span className="blog-credit">
      <a href={links.source} target="_blank" rel="noreferrer">
        {author}
      </a>
      {", "}
      <a href={links.licence} target="_blank" rel="noreferrer license">
        {links.licenceName}
      </a>
      {rest}
    </span>
  );
}

function BlogCard({ post: p, lang, eager }: { post: PostCard; lang: Lang; eager: boolean }) {
  const c = COPY[lang];
  const b = p.body[lang];
  return (
    <li className="blog-item">
      <div className="blog-media">
        <Link
          to="/blog/$slug"
          params={{ slug: p.slug }}
          className="blog-thumb"
          tabIndex={-1}
          aria-hidden="true"
        >
          <img
            src={coverSrc(p, lang)}
            alt={p.cover.alt[lang]}
            width={p.cover.width}
            height={p.cover.height}
            // the first card is on screen at once, the rest wait for the scroll
            loading={eager ? "eager" : "lazy"}
            decoding="async"
          />
        </Link>
        <Credit cover={p.cover} lang={lang} />
      </div>
      <div className="blog-text">
        <time dateTime={p.date}>{formatDate(p.date, lang)}</time>
        {p.external && (
          // the full text lives on another site (ADR 0007); the card
          // still opens our teaser, which links out in a new tab
          <span className="blog-source">
            {c.source} {p.external.source}
          </span>
        )}
        <h2>
          <Link to="/blog/$slug" params={{ slug: p.slug }}>
            {b.title}
          </Link>
        </h2>
        <p>{b.description}</p>
        <Link to="/blog/$slug" params={{ slug: p.slug }} className="blog-more">
          {c.read} →
        </Link>
      </div>
    </li>
  );
}

function BlogPage() {
  const [lang] = usePageLang();
  const c = COPY[lang];
  const posts = Route.useLoaderData();
  return (
    <div className="svc-page blog-page">
      <div className="container">
        <header className="svc-head">
          <span className="svc-eyebrow">{c.eyebrow}</span>
          <h1 className="svc-h1">{c.h1}</h1>
          <p className="svc-lead">{c.lead}</p>
        </header>
        <ul className="blog-list">
          {posts.map((p, i) => (
            <BlogCard key={p.slug} post={p} lang={lang} eager={i === 0} />
          ))}
        </ul>
      </div>
    </div>
  );
}
