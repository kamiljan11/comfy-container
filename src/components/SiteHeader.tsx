import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { HEADER_COPY } from "../content/headerCopy";
import { SERVICE_GROUPS } from "../data/services";
import { AREAS } from "../data/areas";
import { usePageLang } from "../hooks/usePageLang";
import { LangToggle } from "./LangToggle";
import { CommandPalette } from "./CommandPalette";
import { Chevron, SiteMenu } from "./SiteMenu";
import { ABOUT_ITEMS, KNOWLEDGE_ITEMS } from "../data/siteMap";
import { PALETTE_COPY } from "../lib/palette";
import { useCommandPalette } from "../hooks/useCommandPalette";
import type { MenuGroup } from "../lib/menuGroup";

/**
 * The one header for every page (ADR 0003). It used to live inside the
 * homepage, so the subpages had a "← kamiljan.com" link instead of a menu —
 * the menu vanished the moment anyone left the landing page.
 *
 * Dropdowns open on click, not hover (Kamil's call, and it is also the only
 * behaviour that works the same with a mouse, a keyboard and a finger), close
 * on Escape, on a click outside and on navigation. Below 900px the same items
 * become a full-screen sheet with the groups as accordions (SiteMenu.tsx). Internal links are
 * router <Link>s, so moving between pages stays client-side.
 */

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [lang, toggleLang] = usePageLang();
  const t = HEADER_COPY[lang];
  const serviceGroups = SERVICE_GROUPS[lang];
  const areas = AREAS[lang];
  const aboutItems = ABOUT_ITEMS[lang];
  const knowledgeItems = KNOWLEDGE_ITEMS[lang];
  const paletteCopy = PALETTE_COPY[lang];

  const [open, setOpen] = useState<MenuGroup | null>(null);
  const [sheet, setSheet] = useState(false);
  const palette = useCommandPalette();
  const navRef = useRef<HTMLElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const buttons = useRef<Record<MenuGroup, HTMLButtonElement | null>>({
    services: null,
    areas: null,
    knowledge: null,
    about: null,
  });

  // a new page closes whatever was open
  useEffect(() => {
    setOpen(null);
    setSheet(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      buttons.current[open]?.focus();
      setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // the palette covers the page, so whatever menu was open closes under it
  useEffect(() => {
    if (!palette.open) return;
    setOpen(null);
    setSheet(false);
  }, [palette.open]);

  const toggle = (m: MenuGroup) => setOpen((o) => (o === m ? null : m));
  const current = (p: string) =>
    pathname === p || pathname.startsWith(`${p}/`) ? "page" : undefined;
  /** Escape hands the focus back to the button; a link takes it along to the new place. */
  const closeSheet = useCallback((back?: "back") => {
    setSheet(false);
    if (back) hamburgerRef.current?.focus();
  }, []);

  return (
    <>
      <nav className={`nav${sheet ? " nav-sheet-open" : ""}`} ref={navRef} aria-label={t.nav}>
        <Link to="/" className="nav-sig-wrap" aria-label="Kamil Jan">
          <img src="/signature.webp" alt="Kamil Jan" className="nav-sig" />
        </Link>
        <ul className="nav-links">
          <li className="nav-dd">
            <button
              ref={(el) => {
                buttons.current.services = el;
              }}
              type="button"
              className="nav-dd-btn"
              aria-expanded={open === "services"}
              aria-controls="dd-services"
              onClick={() => toggle("services")}
            >
              {t.services}
              <Chevron />
            </button>
            <div id="dd-services" className={`nav-dd-panel${open === "services" ? " open" : ""}`}>
              {serviceGroups.map((g) => (
                <div key={g.id} className="nav-dd-group" role="group" aria-label={g.title}>
                  <span className="nav-dd-title" aria-hidden="true">
                    {g.title}
                  </span>
                  {g.list.map((s) => (
                    <Link
                      key={s.slug}
                      className="nav-dd-item"
                      to="/uslugi/$slug"
                      params={{ slug: s.slug }}
                      onClick={() => setOpen(null)}
                    >
                      <strong>{s.navLabel}</strong>
                      <span>{s.micro[0]}</span>
                    </Link>
                  ))}
                </div>
              ))}
              <Link className="nav-dd-all" to="/uslugi" onClick={() => setOpen(null)}>
                {t.allServices} →
              </Link>
            </div>
          </li>
          <li className="nav-dd">
            <button
              ref={(el) => {
                buttons.current.areas = el;
              }}
              type="button"
              className="nav-dd-btn"
              aria-expanded={open === "areas"}
              aria-controls="dd-areas"
              onClick={() => toggle("areas")}
            >
              {t.areas}
              <Chevron />
            </button>
            <div id="dd-areas" className={`nav-dd-panel${open === "areas" ? " open" : ""}`}>
              {areas.map((a) => (
                <Link
                  key={a.slug}
                  className="nav-dd-item"
                  to="/obszary/$slug"
                  params={{ slug: a.slug }}
                  onClick={() => setOpen(null)}
                >
                  <strong>{a.navLabel}</strong>
                  <span>{a.micro[0]}</span>
                </Link>
              ))}
              <Link className="nav-dd-all" to="/obszary" onClick={() => setOpen(null)}>
                {t.allAreas} →
              </Link>
            </div>
          </li>
          <li>
            <Link to="/case-studies" aria-current={current("/case-studies")}>
              {t.cases}
            </Link>
          </li>
          <li>
            <Link to="/blog" aria-current={current("/blog")}>
              {t.blog}
            </Link>
          </li>
          <li className="nav-dd">
            <button
              ref={(el) => {
                buttons.current.knowledge = el;
              }}
              type="button"
              className="nav-dd-btn"
              aria-expanded={open === "knowledge"}
              aria-controls="dd-knowledge"
              onClick={() => toggle("knowledge")}
            >
              {t.knowledge}
              <Chevron />
            </button>
            <div
              id="dd-knowledge"
              className={`nav-dd-panel nav-dd-narrow${open === "knowledge" ? " open" : ""}`}
            >
              {knowledgeItems.map((k) => (
                <Link
                  key={k.to}
                  className="nav-dd-item"
                  to={k.to}
                  aria-current={current(k.to)}
                  onClick={() => setOpen(null)}
                >
                  <strong>{k.label}</strong>
                  <span>{k.hint}</span>
                </Link>
              ))}
            </div>
          </li>
          <li className="nav-dd">
            <button
              ref={(el) => {
                buttons.current.about = el;
              }}
              type="button"
              className="nav-dd-btn"
              aria-expanded={open === "about"}
              aria-controls="dd-about"
              onClick={() => toggle("about")}
            >
              {t.about}
              <Chevron />
            </button>
            <div
              id="dd-about"
              className={`nav-dd-panel nav-dd-narrow${open === "about" ? " open" : ""}`}
            >
              {aboutItems.map((a) => (
                <Link
                  key={a.label}
                  className="nav-dd-item"
                  to={a.to}
                  hash={a.hash}
                  onClick={() => setOpen(null)}
                >
                  <strong>{a.label}</strong>
                  <span>{a.hint}</span>
                </Link>
              ))}
            </div>
          </li>
        </ul>
        <div className="nav-right">
          <button
            type="button"
            className="nav-search"
            onClick={() => {
              palette.setOpen(true);
            }}
            aria-label={paletteCopy.open}
            aria-haspopup="dialog"
            aria-keyshortcuts={palette.shortcut.aria}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
            <kbd className="nav-search-kbd">{palette.shortcut.label}</kbd>
          </button>
          <LangToggle lang={lang} onToggle={toggleLang} />
          <Link to="/kontakt" className="nav-cta" aria-current={current("/kontakt")}>
            {t.cta}
          </Link>
          <button
            type="button"
            ref={hamburgerRef}
            className={`hamburger${sheet ? " open" : ""}`}
            onClick={() => setSheet((o) => !o)}
            aria-label={t.menu}
            aria-expanded={sheet}
            aria-controls="site-menu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>

      {/* after <nav> on purpose: Tab from the hamburger (the last item in the
          bar) must land in the sheet, not skip past it into the page */}
      <SiteMenu lang={lang} open={sheet} pathname={pathname} onClose={closeSheet} />

      <CommandPalette
        lang={lang}
        open={palette.open}
        onOpenChange={palette.setOpen}
        onToggleLang={toggleLang}
      />
    </>
  );
}
