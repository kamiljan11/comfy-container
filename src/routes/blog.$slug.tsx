import { createContext, useContext } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { type Lang } from "../i18n";
import { useFreeFilmOut } from "../hooks/useFreeFilmOut";
import { ssrLangFor } from "../hooks/useLang";
import { usePageLang } from "../hooks/usePageLang";
import type { Block } from "../data/posts";
import { loadPost } from "../lib/blog.functions";
import { formatDate } from "../lib/formatDate";
import {
  FREE_FILM_ID,
  FREE_FILM_PREMIERE,
  isFreeFilmLink,
  isFreeFilmOut,
  premiereLabel,
} from "../lib/freeFilm";
import { inlineSegments } from "../lib/inline";
import { coverSrc, shareImage } from "../lib/postPictures";
import { OG_LOCALE, pageMeta } from "../lib/seo";
import { PageToc } from "../components/PageToc";
import { YouTubeFacade } from "../components/YouTubeFacade";
import type { PostCard } from "../server/blog.server";

/**
 * One blog post. The server hands it over when its day has come (src/server/blog.server.ts) and
 * answers 404 until then; this file only lays it out. Meta and body are in the language of
 * the address on the server, Polish without one, and follow the toggle like every other page.
 */

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => ({
    post: await loadPost({ data: params.slug }),
    filmOut: isFreeFilmOut(Date.now()),
  }),
  head: ({ params, loaderData, match }) => {
    const lang = ssrLangFor(`/blog/${params.slug}`, match.search);
    const p = loaderData?.post;
    const b = p?.body[lang];
    const url = `https://kamiljan.com/blog/${params.slug}`;
    return {
      meta: [
        ...pageMeta({
          title: b ? (b.seoTitle ?? `${b.title} | Kamil Jan`) : "Blog | Kamil Jan",
          description: b?.description ?? "",
          url,
          locale: OG_LOCALE[lang],
          ...(p ? { image: `https://kamiljan.com${shareImage(p.slug)}`, imageAlt: b?.title } : {}),
        }),
        { property: "og:type", content: "article" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: p
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BlogPosting",
                headline: b?.title,
                description: b?.description,
                datePublished: p.date,
                author: {
                  "@type": "Person",
                  name: "Kamil Jan Włodarczyk",
                  url: "https://kamiljan.com",
                },
                mainEntityOfPage: url,
                ...(p.external ? { isBasedOn: p.external.url } : {}),
              }),
            },
          ]
        : [],
    };
  },
  component: PostPage,
});

const COPY: Record<
  Lang,
  {
    back: string;
    repo: string;
    cta: string;
    ctaLink: string;
    readOn: string;
    readNote: string;
    enlarge: string;
    next: string;
  }
> = {
  pl: {
    back: "Wszystkie wpisy",
    repo: "Kod na GitHubie",
    cta: "Chcesz coś podobnego u siebie w firmie?",
    ctaLink: "Bezpłatna konsultacja",
    readOn: "Czytaj cały artykuł na",
    readNote: "Otworzy się w nowej karcie.",
    enlarge: "Otwórz obrazek w pełnym rozmiarze",
    next: "Następny wpis",
  },
  en: {
    back: "All posts",
    repo: "Code on GitHub",
    cta: "Want something like this in your company?",
    ctaLink: "Free consultation",
    readOn: "Read the full article (in Polish) on",
    readNote: "Opens in a new tab.",
    enlarge: "Open the picture at full size",
    next: "Next post",
  },
};

const FILM_SOON: Record<Lang, string> = {
  pl: `Film wychodzi na YouTube ${premiereLabel("pl")}. Wtedy zadziałają też linki do rozdziałów.`,
  en: `The film opens on YouTube on ${premiereLabel("en")}. The links to its chapters start working then.`,
};

/** The moment a film that is not public yet opens, and the sentence about it. */
function waiting(b: Extract<Block, { t: "youtube" }>, freeFilmOut: boolean, lang: Lang) {
  if (b.id === FREE_FILM_ID)
    return freeFilmOut ? {} : { premiere: FREE_FILM_PREMIERE, soon: FILM_SOON[lang] };
  if (!b.premiere) return {};
  const premiere = Date.parse(b.premiere);
  const when = premiereLabel(lang, premiere);
  return {
    premiere,
    soon:
      lang === "pl" ? `Film wychodzi na YouTube ${when}.` : `The film opens on YouTube on ${when}.`,
  };
}

/** Before the premiere of the free film its links are plain text: they would open a private video. */
const FilmOut = createContext(true);

/** The way out to an article published elsewhere (ADR 0007): new tab, so this one stays. */
function ExternalRead({ url, source, lang }: { url: string; source: string; lang: Lang }) {
  const c = COPY[lang];
  return (
    <p className="post-external">
      {/* noopener without noreferrer on purpose (unlike the repo's other
          outbound links): the portal should see the visit came from here */}
      <a className="btn-primary" href={url} target="_blank" rel="noopener">
        {c.readOn} {source} ↗
      </a>
      <span>{c.readNote}</span>
    </p>
  );
}

function Inline({ text }: { text: string }) {
  const filmOut = useContext(FilmOut);
  return (
    <>
      {inlineSegments(text).map((s, i) =>
        s.kind === "code" ? (
          <code key={i}>{s.text}</code>
        ) : s.kind === "bold" ? (
          <strong key={i}>{s.text}</strong>
        ) : s.kind === "link" && (filmOut || !isFreeFilmLink(s.href)) ? (
          <a
            key={i}
            href={s.href}
            {...(s.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
          >
            {s.text}
          </a>
        ) : (
          <span key={i}>{s.text}</span>
        ),
      )}
    </>
  );
}

function PostBlock({ b, lang }: { b: Block; lang: Lang }) {
  const filmOut = useContext(FilmOut);
  switch (b.t) {
    case "h2":
      return (
        <h2 id={b.id} className="post-h2">
          {b.text}
        </h2>
      );
    case "p":
      return (
        <p>
          <Inline text={b.text} />
        </p>
      );
    case "list":
      return (
        <ul className="post-list">
          {b.items.map((it) => (
            <li key={it}>
              <Inline text={it} />
            </li>
          ))}
        </ul>
      );
    case "code":
      return (
        <pre className="post-code">
          <code>{b.code}</code>
        </pre>
      );
    case "img":
      return (
        <figure className={b.height > b.width ? "post-fig post-fig-tall" : "post-fig"}>
          {/* a tap opens the file itself, where a phone can pinch into the small print */}
          <a href={b.src} target="_blank" rel="noreferrer" title={COPY[lang].enlarge}>
            <img
              src={b.src}
              alt={b.alt}
              width={b.width}
              height={b.height}
              loading="lazy"
              decoding="async"
            />
            <span className="post-zoom" aria-hidden="true">
              ⤢
            </span>
            {/* not inside the sign: that one is display:none where there is a mouse */}
            <span className="sr-only">{COPY[lang].enlarge}</span>
          </a>
          <figcaption>{b.caption}</figcaption>
        </figure>
      );
    case "youtube":
      return (
        <YouTubeFacade
          id={b.id}
          title={b.title}
          poster={b.poster}
          lang={lang}
          tall={b.tall}
          {...waiting(b, filmOut, lang)}
        />
      );
  }
}

/** The way on at the end of a post, on a phone (site.css .post-next): a thumb is there, the menu is not. */
function NextPost({ post, lang }: { post: PostCard; lang: Lang }) {
  return (
    <Link to="/blog/$slug" params={{ slug: post.slug }} className="post-next">
      <img
        src={coverSrc(post, lang)}
        alt=""
        width={post.cover.width}
        height={post.cover.height}
        loading="lazy"
        decoding="async"
      />
      <span>
        <small>{COPY[lang].next} →</small>
        <strong>{post.body[lang].title}</strong>
      </span>
    </Link>
  );
}

function PostPage() {
  const { post, filmOut: outAtLoad } = Route.useLoaderData();
  const filmOut = useFreeFilmOut(outAtLoad);
  const [lang] = usePageLang();
  const b = post.body[lang];
  const c = COPY[lang];
  const soon = !filmOut && b.blocks.some((x) => x.t === "youtube" && x.id === FREE_FILM_ID);
  return (
    <FilmOut value={filmOut}>
      <div className="svc-page post-page">
        <div className="read-progress" aria-hidden="true" />
        {/* a new article per post: the way on goes from post to post, and a film started in one must not start in the next */}
        <article className="post" key={post.slug}>
          <Link to="/blog" className="post-back">
            ← {c.back}
          </Link>
          <time className="post-date" dateTime={post.date}>
            {formatDate(post.date, lang)}
          </time>
          <h1 className="post-h1">{b.title}</h1>
          {soon && (
            <p className="post-lead">
              <strong>{FILM_SOON[lang]}</strong>
            </p>
          )}
          {/* the lead links the film as markdown, like the paragraphs (article_check wants the film linked before the first h2) */}
          <p className="post-lead">
            <Inline text={b.lead} />
          </p>
          {post.repo && (
            <a className="post-repo" href={post.repo} target="_blank" rel="noreferrer">
              {c.repo} ↗
            </a>
          )}
          {post.external && <ExternalRead {...post.external} lang={lang} />}
          <PageToc items={b.blocks.filter((x) => x.t === "h2")} lang={lang} />
          <div className="post-body">
            {b.blocks.map((x, i) => (
              <PostBlock key={i} b={x} lang={lang} />
            ))}
          </div>
          {post.external && <ExternalRead {...post.external} lang={lang} />}
          <aside className="post-cta">
            <p>{c.cta}</p>
            <Link to="/kontakt" className="btn-primary">
              {c.ctaLink}
            </Link>
          </aside>
          {post.next && <NextPost post={post.next} lang={lang} />}
        </article>
      </div>
    </FilmOut>
  );
}
