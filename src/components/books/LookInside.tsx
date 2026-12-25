import { Link } from "@tanstack/react-router";
import type { Lang } from "../../i18n";
import { FRONT_ID, type BookKey } from "../../lib/reader/pages";

/** Four pages of the PDFs, standing still (Kamil, 25.12.2026: no page-turning effects). The
 *  pictures are copies in public/books/inside, so a new page count does not move them; after a new layout
 *  take them again from public/books/pages: short 10, 13, 76 and full 157 on 25.12.2026. */
const PAGES: {
  picture: string;
  book: BookKey;
  chapter: string;
  words: Record<Lang, { name: string; alt: string }>;
}[] = [
  {
    picture: "chapter",
    book: "short",
    chapter: "what-is-the-essence-of-suffering",
    words: {
      pl: {
        name: "Początek rozdziału",
        alt: "Ciemna strona ze złotym rysunkiem splecionych wstęg i tytułem „What Is The Essence of Suffering?”",
      },
      en: {
        name: "How a chapter opens",
        alt: "A dark page with a golden drawing of woven bands and the title “What Is The Essence of Suffering?”",
      },
    },
  },
  {
    picture: "questions",
    book: "short",
    chapter: "what-is-the-essence-of-suffering",
    words: {
      pl: {
        name: "Krótki tekst i pytania do siebie",
        alt: "Jasna strona: śródtytuł, krótki tekst i sześć pytań na złotym tle",
      },
      en: {
        name: "A short text and questions for you",
        alt: "A light page: a heading, a short text and six questions on a golden ground",
      },
    },
  },
  {
    picture: "practice",
    book: "short",
    chapter: "develop-formal-spiritual-practice",
    words: {
      pl: {
        name: "Poranna praktyka autora, krok po kroku",
        alt: "Strona z sześcioma ponumerowanymi krokami porannej praktyki",
      },
      en: {
        name: "The author’s morning practice, step by step",
        alt: "A page with six numbered steps of a morning practice",
      },
    },
  },
  {
    picture: "painting",
    book: "full",
    chapter: "practice-micro-awareness",
    words: {
      pl: {
        name: "Obraz na koniec rozdziału, w pełnej książce",
        alt: "Strona z obrazem Caspara Davida Friedricha: wędrowiec na skale nad morzem mgły",
      },
      en: {
        name: "A painting at the end of a chapter, in the full book",
        alt: "A page with a painting by Caspar David Friedrich: a wanderer on a rock above a sea of fog",
      },
    },
  },
];

const COPY: Record<Lang, { title: string; hint: string; read: string; take: string }> = {
  pl: {
    title: "Zajrzyj do środka",
    hint: "Cztery strony z plików PDF. Każda otwiera swój rozdział do czytania na stronie.",
    read: "Czytaj na stronie",
    take: "Pobierz PDF / EPUB",
  },
  en: {
    title: "Look inside",
    hint: "Four pages from the PDFs. Each opens its chapter to read on the site.",
    read: "Read on the site",
    take: "Download PDF / EPUB",
  },
};

export function LookInside({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  return (
    <section className="shelf-inside" aria-labelledby="shelf-inside-h">
      <h2 className="books-reader-h" id="shelf-inside-h">
        {c.title}
      </h2>
      <p className="books-reader-hint">{c.hint}</p>
      <ul role="list">
        {PAGES.map(({ picture, book, chapter, words }) => (
          <li key={picture}>
            <Link to="/ksiazki/$book/$chapter" params={{ book, chapter }}>
              <img
                src={`/books/inside/${picture}.webp`}
                alt={words[lang].alt}
                width={672}
                height={952}
                loading="lazy"
                draggable={false}
              />
              <span>{words[lang].name}</span>
            </Link>
          </li>
        ))}
      </ul>
      {/* the short book: the one to start with */}
      <p className="shelf-ways">
        <Link
          className="btn-primary"
          to="/ksiazki/$book/$chapter"
          params={{ book: "short", chapter: FRONT_ID }}
        >
          {c.read}
        </Link>
        <Link className="btn-ghost" to="/ksiazki/$book" params={{ book: "short" }} hash="files">
          {c.take}
        </Link>
      </p>
    </section>
  );
}
