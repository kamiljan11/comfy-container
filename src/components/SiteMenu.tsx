import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { HEADER_COPY } from "../content/headerCopy";
import { AREAS } from "../data/areas";
import { SERVICE_GROUPS } from "../data/services";
import { ABOUT_ITEMS, KNOWLEDGE_ITEMS } from "../data/siteMap";
import type { Lang } from "../i18n";
import { menuGroupOf, type MenuGroup } from "../lib/menuGroup";

/**
 * The menu of a phone and a tablet: a sheet over the whole window, opened from SiteHeader. The rows
 * stand at the bottom, where the thumb is, with the call to action under them, always in sight. The
 * group of the page somebody is on is open from the start. While the sheet is open, the page behind it
 * is inert: neither Tab nor a screen reader gets lost in what cannot be seen.
 */

export function Chevron() {
  return (
    <svg className="nav-dd-chev" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path
        d="M2 3.5 5 6.5 8 3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The place of a row in the order in which they come in. */
const order = (i: number) => ({ "--i": i }) as CSSProperties;

/** The router marks a link as current also on the pages below it; here only the page itself counts,
 *  in any language. */
const EXACT = { exact: true, includeHash: true, includeSearch: false } as const;

/** From here up the bar has menus of its own and the sheet is not shown; same breakpoint in site.css. */
const WIDE = "(min-width: 1001px)";

type Props = {
  lang: Lang;
  open: boolean;
  pathname: string;
  /** "back" when the focus has to return to the button that opened the menu. */
  onClose: (back?: "back") => void;
};

export function SiteMenu({ lang, open, pathname, onClose }: Props) {
  const t = HEADER_COPY[lang];
  const sheetRef = useRef<HTMLDivElement>(null);
  const here = menuGroupOf(pathname);
  const [group, setGroup] = useState<MenuGroup | null>(null);

  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    if (!sheet) return;
    setGroup(here);
    sheet.querySelector<HTMLElement>("button, a")?.focus({ preventScroll: true });

    const page = [...(sheet.parentElement?.children ?? [])].filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && el !== sheet && !el.matches(".nav, script") && !el.inert,
    );
    for (const el of page) el.inert = true;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose("back");
    };
    document.addEventListener("keydown", onKey);
    // a tablet turned on its side while the menu is open must not be left with a page that is inert
    const wide = window.matchMedia(WIDE);
    const onWide = () => {
      onClose();
    };
    wide.addEventListener("change", onWide);
    return () => {
      wide.removeEventListener("change", onWide);
      for (const el of page) el.inert = false;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, here, onClose]);

  const fold = (id: MenuGroup, i: number, title: string, links: ReactNode) => (
    <div className="mm-group" style={order(i)}>
      <button
        type="button"
        className={`mm-row mm-toggle${here === id ? " is-here" : ""}`}
        aria-expanded={group === id}
        aria-controls={`mm-${id}`}
        onClick={() => {
          setGroup((g) => (g === id ? null : id));
        }}
      >
        {title}
        <Chevron />
      </button>
      <div className={`mm-sub${group === id ? " open" : ""}`} id={`mm-${id}`}>
        <div className="mm-links">{links}</div>
      </div>
    </div>
  );

  return (
    <div
      id="site-menu"
      ref={sheetRef}
      className={`mobile-menu${open ? " open" : ""}`}
      onClick={(e) => {
        // an in-page link (/#about on the homepage) does not change the path, so without this the
        // sheet would stay over the section it jumped to
        if ((e.target as Element).closest("a")) onClose();
      }}
    >
      <div className="mm-list">
        {fold(
          "services",
          0,
          t.services,
          <>
            {SERVICE_GROUPS[lang].map((g) => (
              <div key={g.id} className="mm-part" role="group" aria-label={g.title}>
                <span className="mm-part-title" aria-hidden="true">
                  {g.title}
                </span>
                {g.list.map((s) => (
                  <Link key={s.slug} to="/uslugi/$slug" params={{ slug: s.slug }}>
                    {s.navLabel}
                  </Link>
                ))}
              </div>
            ))}
            <Link to="/uslugi" className="mm-all" activeOptions={EXACT}>
              {t.allServices} →
            </Link>
          </>,
        )}
        {fold(
          "areas",
          1,
          t.areas,
          <>
            {AREAS[lang].map((a) => (
              <Link key={a.slug} to="/obszary/$slug" params={{ slug: a.slug }}>
                {a.navLabel}
              </Link>
            ))}
            <Link to="/obszary" className="mm-all" activeOptions={EXACT}>
              {t.allAreas} →
            </Link>
          </>,
        )}
        <Link to="/case-studies" className="mm-row" style={order(2)}>
          {t.cases}
        </Link>
        <Link to="/blog" className="mm-row" style={order(3)}>
          {t.blog}
        </Link>
        {fold(
          "knowledge",
          4,
          t.knowledge,
          KNOWLEDGE_ITEMS[lang].map((k) => (
            <Link key={k.to} to={k.to}>
              {k.label}
            </Link>
          )),
        )}
        {fold(
          "about",
          5,
          t.about,
          ABOUT_ITEMS[lang].map((a) => (
            <Link key={a.label} to={a.to} hash={a.hash} activeOptions={EXACT}>
              {a.label}
            </Link>
          )),
        )}
      </div>
      <Link to="/kontakt" className="mobile-menu-cta" style={order(6)}>
        {t.cta}
      </Link>
    </div>
  );
}
