import { createFileRoute } from "@tanstack/react-router";
import { type Lang } from "../i18n";
import { ssrLangFor } from "../hooks/useLang";
import { usePageLang } from "../hooks/usePageLang";
import { PageToc } from "../components/PageToc";
import { PRIVACY, PRIVACY_UPDATED } from "../data/privacy";
import { formatDate } from "../lib/formatDate";
import { OG_LOCALE, pageMeta } from "../lib/seo";

/**
 * /polityka-prywatnosci — the GDPR information the consultation form and the
 * chat link to. Content lives in src/data/privacy.ts, written from what the
 * code does; this file only lays it out.
 */

/** Title and description follow the language in the address; without one they are Polish, like the page. */
const META: Record<Lang, { title: string; description: string }> = {
  pl: {
    title: "Polityka prywatności | Kamil Jan",
    description:
      "Jakie dane zbiera kamiljan.com, po co, kto je przetwarza i jakie masz prawa. Administrator: Kamil Jan Włodarczyk.",
  },
  en: {
    title: "Privacy policy | Kamil Jan",
    description:
      "What data kamiljan.com collects, what for, who processes it and what your rights are. Controller: Kamil Jan Włodarczyk.",
  },
};

export const Route = createFileRoute("/polityka-prywatnosci")({
  head: ({ match }) => {
    const lang = ssrLangFor("/polityka-prywatnosci", match.search);
    return {
      meta: [
        ...pageMeta({
          ...META[lang],
          url: "https://kamiljan.com/polityka-prywatnosci",
          locale: OG_LOCALE[lang],
        }),
      ],
      links: [{ rel: "canonical", href: "https://kamiljan.com/polityka-prywatnosci" }],
    };
  },
  component: PrivacyPage,
});

/** By number, so that a link to a section is the same in both languages. */
const sectionId = (i: number) => `punkt-${i + 1}`;

function PrivacyPage() {
  const [lang] = usePageLang();
  const d = PRIVACY[lang];
  return (
    <main className="svc-page privacy-page">
      <article className="post">
        <h1 className="post-h1">{d.title}</h1>
        <p className="post-lead">{d.lead}</p>
        <p className="privacy-updated">
          {d.updatedLabel}:{" "}
          <time dateTime={PRIVACY_UPDATED}>{formatDate(PRIVACY_UPDATED, lang)}</time>
        </p>
        <PageToc items={d.sections.map((s, i) => ({ id: sectionId(i), text: s.h }))} lang={lang} />
        <div className="post-body">
          {d.sections.map((s, i) => (
            <section key={s.h}>
              <h2 className="post-h2" id={sectionId(i)}>
                {s.h}
              </h2>
              {s.p.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}
