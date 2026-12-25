import { type Lang } from "../i18n";
import { type Service, type ServiceLink } from "../data/services";
import { langHref } from "../lib/langHref";

/**
 * Two sections only some service pages have (ServicePageBody.tsx): what Kamil runs himself in this
 * field, with links to check it, and for whom the service is not.
 */

function ProofLink({ link, lang }: { link: ServiceLink; lang: Lang }) {
  if (!link.href.startsWith("/")) {
    return (
      <a className="sl-more-link" href={link.href} target="_blank" rel="noreferrer">
        {link.label} ↗
      </a>
    );
  }
  const [path = "", hash] = link.href.split("#");
  return (
    <a className="sl-more-link" href={langHref(path, lang, hash)}>
      {link.label} →
    </a>
  );
}

export function ProofSection({ proof, lang }: { proof: Service["proof"]; lang: Lang }) {
  if (!proof) return null;
  return (
    <section className="sl-sec" id="sl-proof" aria-labelledby="sl-proof-h">
      <div className="sl-wrap">
        <div className="sl-proof" data-sl-reveal>
          <span className="sl-eyebrow">{proof.eyebrow}</span>
          <h2 className="sl-h2" id="sl-proof-h">
            {proof.title}
          </h2>
          <p className="sl-sec-lead">{proof.body}</p>
          <div className="sl-more-grid">
            {proof.links.map((l) => (
              <ProofLink key={l.href} link={l} lang={lang} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function NotForSection({ notFor }: { notFor: Service["notFor"] }) {
  if (!notFor) return null;
  return (
    <section className="sl-sec" id="sl-not-for" aria-labelledby="sl-not-for-h">
      <div className="sl-wrap">
        <div className="sl-sec-head" data-sl-reveal>
          <h2 className="sl-h2" id="sl-not-for-h">
            {notFor.title}
          </h2>
        </div>
        <ul className="sl-uses sl-uses-not">
          {notFor.items.map((u) => (
            <li key={u.title} className="sl-use" data-sl-reveal>
              <h3 className="sl-use-h3">{u.title}</h3>
              <p className="sl-use-p">{u.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
