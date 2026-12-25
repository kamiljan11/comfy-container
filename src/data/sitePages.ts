/**
 * Pages of the sitemap without the blog; /blog and the posts come from posts.ts (src/lib/sitemap.ts).
 * `lastmod` = the day the page's content last changed: Google uses it only while it is true.
 */
export const SITE_PAGES: readonly { path: string; lastmod: string }[] = [
  { path: "/", lastmod: "2026-08-03" },
  { path: "/case-studies", lastmod: "2026-08-03" },
  { path: "/cv", lastmod: "2026-08-03" },
  { path: "/books/Simplified-Practical-Spirituality-Short.pdf", lastmod: "2026-08-03" },
  { path: "/books/Simplified-Practical-Spirituality.pdf", lastmod: "2026-08-03" },
  { path: "/claude", lastmod: "2026-08-24" },
  { path: "/uslugi", lastmod: "2026-08-24" },
  { path: "/obszary", lastmod: "2026-09-13" },
  { path: "/obszary/sprzedaz-i-marketing", lastmod: "2026-09-13" },
  { path: "/obszary/obsluga-klienta", lastmod: "2026-09-13" },
  { path: "/obszary/administracja-i-dokumenty", lastmod: "2026-09-13" },
  { path: "/obszary/hr-i-rekrutacja", lastmod: "2026-09-13" },
  { path: "/obszary/dane-i-raporty", lastmod: "2026-09-13" },
  { path: "/obszary/nietypowe-procesy-ai", lastmod: "2026-09-13" },
  { path: "/kontakt", lastmod: "2026-08-24" },
  { path: "/o-mnie", lastmod: "2026-08-24" },
  { path: "/uslugi/systemy-dla-firm", lastmod: "2026-08-24" },
  { path: "/uslugi/automatyzacja-procesow", lastmod: "2026-08-24" },
  { path: "/uslugi/ai-w-procesach", lastmod: "2026-08-24" },
  { path: "/uslugi/integracje", lastmod: "2026-08-24" },
  { path: "/uslugi/doradztwo-ai", lastmod: "2026-08-24" },
  { path: "/uslugi/wdrozenie-i-szkolenie", lastmod: "2026-08-24" },
  { path: "/ksiazki", lastmod: "2026-09-15" },
  { path: "/polityka-prywatnosci", lastmod: "2026-09-21" },
  { path: "/kurs", lastmod: "2026-12-24" },
  { path: "/slowniczek", lastmod: "2026-12-22" },
  { path: "/slowniczek/mapa", lastmod: "2026-12-22" },
];
