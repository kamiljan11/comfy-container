import { Link } from "@tanstack/react-router";
import { type Lang } from "../i18n";
import { type Service } from "../data/services";
import { IllustrationDetail } from "./illustrations";

/**
 * One service or area on its list page (/uslugi, /obszary). A computer shows its number, a phone a piece
 * of the drawing from the page it leads to (site.css, "/uslugi and /obszary on a phone").
 */
type Props = {
  s: Service;
  lang: Lang;
  /** Its place in the whole list, from 1. */
  n: number;
  to: "/uslugi/$slug" | "/obszary/$slug";
};

export function OfferCard({ s, lang, n, to }: Props) {
  return (
    <Link to={to} params={{ slug: s.slug }} className="svc-index-card" data-rise>
      <span className="svc-index-num">{String(n).padStart(2, "0")}</span>
      <span className="svc-index-body">
        <span className="svc-index-title">{s.navLabel}</span>
        <span className="svc-index-sub">{s.h1}</span>
      </span>
      <IllustrationDetail slug={s.slug} lang={lang} />
    </Link>
  );
}
