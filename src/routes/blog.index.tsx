import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { type Lang } from "../i18n";
import { ssrLangFor } from "../hooks/useLang";
import { usePageLang } from "../hooks/usePageLang";
import { loadPostCards } from "../lib/blog.functions";
import { formatDate } from "../lib/formatDate";
import { ALL, FIRST_ON_PHONE, kindsOf, ofKind, PHONE, type Kind } from "../lib/blogList";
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
  {
    eyebrow: string;
    h1: string;
    lead: string;
    read: string;
    source: string;
    kinds: string;
    all: string;
    film: string;
    more: string;
    shown: string;
  }
> = {
  pl: {
    eyebrow: "BLOG",
    h1: "Dzielę się tym, co robię z AI",
    lead: "Czego się uczę, nad czym pracuję i wdrożenia, którymi mogę się podzielić publicznie.",
    read: "Czytaj",
    source: "Opublikowane na",
    kinds: "Pokaż wpisy",
    all: "Wszystkie",
    film: "Z filmem",
    more: "Pokaż więcej",
    shown: "Wpisy na liście:",
  },
  en: {
    eyebrow: "BLOG",
    h1: "Sharing what I'm building with AI",
    lead: "What I'm learning, what I'm working on, and public implementations I can share.",
    read: "Read",
    source: "Published on",
    kinds: "Show posts",
    all: "All",
    film: "With a film",
    more: "Show more",
    shown: "Posts on the list:",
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

/** Where the card stands in the list as the phone shows it; a wide screen shows every card, large first. */
type Place = "lead" | "row" | "rest" | "off";

function BlogCard({
  post: p,
  lang,
  eager,
  place,
}: {
  post: PostCard;
  lang: Lang;
  eager: boolean;
  place: Place;
}) {
  const c = COPY[lang];
  const b = p.body[lang];
  return (
    <li className="blog-item" data-place={place}>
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

/** The reader's choice outlives a visit to a post: "back" finds the list as it was left, at its length. */
let kept: { kind: Kind; open: boolean } = { kind: ALL, open: false };

/**
 * On a phone the cards past the first few wait folded (site.css, [data-place="rest"]). The fold is an
 * attribute set here, so without the script everything stands open; `until-found` lets the browser's own
 * "find in page" open it (React writes the attribute as a bare `hidden`, hence by hand).
 */
function useFold(folded: boolean, open: () => void) {
  const list = useRef<HTMLUListElement>(null);
  const first = useRef(true);
  useEffect(() => {
    const isFirst = first.current;
    first.current = false;
    if (!folded) return;
    const rest = [...(list.current?.querySelectorAll('[data-place="rest"]') ?? [])];
    if (rest.length === 0) return;
    const phone = window.matchMedia(PHONE);
    // a slow phone: the reader is already at these cards, folding them would throw the page about
    if (isFirst && phone.matches && rest[0].getBoundingClientRect().top < window.innerHeight) {
      open();
      return;
    }
    const fold = () =>
      rest.forEach((li) =>
        phone.matches ? li.setAttribute("hidden", "until-found") : li.removeAttribute("hidden"),
      );
    fold();
    phone.addEventListener("change", fold);
    rest.forEach((li) => li.addEventListener("beforematch", open));
    return () => {
      phone.removeEventListener("change", fold);
      rest.forEach((li) => {
        li.removeEventListener("beforematch", open);
        li.removeAttribute("hidden");
      });
    };
  }, [folded, open]);
  return list;
}

function BlogPage() {
  const [lang] = usePageLang();
  const c = COPY[lang];
  const posts = Route.useLoaderData();
  const [view, setView] = useState(kept);
  const show = useCallback((next: typeof kept) => {
    kept = next;
    setView(next);
  }, []);
  const { kind, open } = view;
  const unfold = useCallback(() => show({ kind, open: true }), [show, kind]);
  const list = useFold(!open, unfold);
  const shown = ofKind(posts, kind);
  const waiting = open ? 0 : Math.max(0, shown.length - FIRST_ON_PHONE);
  const placeOf = (p: PostCard): Place => {
    const at = shown.indexOf(p);
    if (at < 0) return "off";
    if (at === 0) return "lead";
    return open || at < FIRST_ON_PHONE ? "row" : "rest";
  };
  const onMore = () => {
    const next = shown[FIRST_ON_PHONE];
    unfold();
    // the button goes away under the finger: a keyboard or a screen reader goes on from the first new card
    requestAnimationFrame(() =>
      list.current
        ?.querySelector<HTMLElement>(`h2 a[href*="/blog/${next.slug}"]`)
        ?.focus({ preventScroll: true }),
    );
  };
  const label = (k: Kind) => (k === ALL ? c.all : k === "film" ? c.film : k);
  return (
    <div className="svc-page blog-page">
      <div className="container">
        <header className="svc-head">
          <span className="svc-eyebrow">{c.eyebrow}</span>
          <h1 className="svc-h1">{c.h1}</h1>
          <p className="svc-lead">{c.lead}</p>
        </header>
        <div className="blog-kinds" role="group" aria-label={c.kinds}>
          {kindsOf(posts).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={k === kind}
              onClick={() => show({ kind: k, open: false })}
            >
              {label(k)}
              {k !== ALL && <span>{ofKind(posts, k).length}</span>}
            </button>
          ))}
          <p role="status">{kind !== ALL && `${c.shown} ${String(ofKind(posts, kind).length)}`}</p>
        </div>
        <ul className="blog-list" ref={list}>
          {posts.map((p) => (
            <BlogCard key={p.slug} post={p} lang={lang} eager={p === shown[0]} place={placeOf(p)} />
          ))}
        </ul>
        {waiting > 0 && (
          <button type="button" className="blog-rest" onClick={onMore}>
            {c.more} ({waiting})
          </button>
        )}
      </div>
    </div>
  );
}
