import { Link } from "@tanstack/react-router";
import type { Lang } from "../../i18n";
import type { BookKey } from "../../lib/reader/pages";

/** Four pages of the PDFs to swipe through on a phone, where the page-turning view does not open. The
 *  pictures are copies in public/books/inside, so a new page count does not move them; after a new layout
 *  take them again from public/books/pages: short 10, 12, 77 and full 155 on 24.12.2026. */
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
        name: "Główna myśl i pytania do siebie",
        alt: "Jasna strona: główna myśl rozdziału, krótki tekst i trzy pytania na złotym tle",
      },
      en: {
        name: "The key idea and questions for you",
        alt: "A light page: the key idea of the chapter, a short text and three questions on a golden ground",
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

const COPY: Record<Lang, { title: string; hint: string }> = {
  pl: {
    title: "Zajrzyj do środka",
    hint: "Cztery strony z plików PDF. Przesuń palcem; dotknięcie otwiera ten rozdział do czytania.",
  },
  en: {
    title: "Look inside",
    hint: "Four pages from the PDFs. Swipe to see them; a tap opens that chapter to read.",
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
    </section>
  );
}
