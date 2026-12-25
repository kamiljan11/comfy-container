import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "../components/HomePage";
import { type Lang } from "../i18n";
import { ssrLangFor } from "../hooks/useLang";
import { OG_LOCALE, pageMeta } from "../lib/seo";

/** /o-mnie — who Kamil is. Same body as the homepage, the personal half. */
/** Title and description follow the language in the address; without one they are Polish, like the page. */
const META: Record<Lang, { title: string; description: string }> = {
  pl: {
    title: "O mnie | Kamil Jan | automatyzacja i wdrożenia AI",
    description:
      "Kamil Jan: ponad 12 lat prowadzenia firm, sześć własnych. Buduję systemy i automatyzacje AI działające na produkcji i szkolę zespoły, które je prowadzą.",
  },
  en: {
    title: "About me | Kamil Jan | AI automation and rollouts",
    description:
      "Kamil Jan: more than 12 years of running companies, six of his own. I build AI systems and automations that work in production and train the teams that run them.",
  },
};

export const Route = createFileRoute("/o-mnie")({
  head: ({ match }) => {
    const lang = ssrLangFor("/o-mnie", match.search);
    return {
      meta: [
        ...pageMeta({
          ...META[lang],
          url: "https://kamiljan.com/o-mnie",
          image: "https://kamiljan.com/og/o-mnie.jpg",
          locale: OG_LOCALE[lang],
        }),
      ],
      links: [{ rel: "canonical", href: "https://kamiljan.com/o-mnie" }],
    };
  },
  component: AboutPage,
});

function AboutPage() {
  return <HomePage variant="about" />;
}
