import { type CSSProperties, type ReactNode } from "react";
import { type Lang } from "../../i18n";
import { type DrawingProps } from "./Frame";
import { AdministracjaIDokumenty } from "./AdministracjaIDokumenty";
import { AiWProcesach } from "./AiWProcesach";
import { AutomatyzacjaProcesow } from "./AutomatyzacjaProcesow";
import { DaneIRaporty } from "./DaneIRaporty";
import { DoradztwoAi } from "./DoradztwoAi";
import { HrIRekrutacja } from "./HrIRekrutacja";
import { Integracje } from "./Integracje";
import { NietypoweProcesyAi } from "./NietypoweProcesyAi";
import { ObslugaKlienta } from "./ObslugaKlienta";
import { SilnikiTresci } from "./SilnikiTresci";
import { SprzedazIMarketing } from "./SprzedazIMarketing";
import { SystemAiNaMiare } from "./SystemAiNaMiare";
import { SystemyDlaFirm } from "./SystemyDlaFirm";
import { SzkoleniaAi } from "./SzkoleniaAi";
import { WdrozenieISzkolenie } from "./WdrozenieISzkolenie";
import { WlasnyModelAi } from "./WlasnyModelAi";

/**
 * One before/after drawing per service and area page, shown in the hero of
 * ServicePageBody. Inline SVGs (twelve drawn and then reviewed by a visual
 * critic pass, 2026-09-13; four for the AI services, 2026-12-25), one file each, keyed by the page slug.
 *
 * Every colour is a CSS variable with a fallback, so the drawings follow the
 * site tokens; the dashed "flow" paths animate through .ill-flow in site.css,
 * which is gated behind prefers-reduced-motion: no-preference. Numbers inside
 * the drawings are digits only — nothing to translate.
 */

/** Page slug -> drawing. Service and area slugs never overlap. */
const BY_SLUG: Record<string, (p: DrawingProps) => ReactNode> = {
  "administracja-i-dokumenty": AdministracjaIDokumenty,
  "ai-w-procesach": AiWProcesach,
  "automatyzacja-procesow": AutomatyzacjaProcesow,
  "dane-i-raporty": DaneIRaporty,
  "doradztwo-ai": DoradztwoAi,
  "hr-i-rekrutacja": HrIRekrutacja,
  integracje: Integracje,
  "nietypowe-procesy-ai": NietypoweProcesyAi,
  "obsluga-klienta": ObslugaKlienta,
  "silniki-tresci": SilnikiTresci,
  "sprzedaz-i-marketing": SprzedazIMarketing,
  "system-ai-na-miare": SystemAiNaMiare,
  "systemy-dla-firm": SystemyDlaFirm,
  "szkolenia-ai-dla-firm": SzkoleniaAi,
  "wdrozenie-i-szkolenie": WdrozenieISzkolenie,
  "wlasny-model-ai": WlasnyModelAi,
};

/** What each drawing shows when there is room for a piece of it only: the middle of the piece and how
 *  much of the drawing stands beside it, in the drawing's own units (640 by 360). Always the "after" half. */
const DETAIL: Record<string, { x: number; y: number; w: number }> = {
  "administracja-i-dokumenty": { x: 505, y: 180, w: 225 },
  "ai-w-procesach": { x: 503, y: 180, w: 268 },
  "automatyzacja-procesow": { x: 495, y: 185, w: 250 },
  "dane-i-raporty": { x: 494, y: 185, w: 250 },
  "doradztwo-ai": { x: 520, y: 180, w: 215 },
  "hr-i-rekrutacja": { x: 490, y: 178, w: 272 },
  integracje: { x: 480, y: 185, w: 240 },
  "nietypowe-procesy-ai": { x: 420, y: 187, w: 235 },
  "obsluga-klienta": { x: 540, y: 205, w: 195 },
  "silniki-tresci": { x: 490, y: 180, w: 290 },
  "sprzedaz-i-marketing": { x: 520, y: 288, w: 215 },
  "system-ai-na-miare": { x: 484, y: 180, w: 300 },
  "systemy-dla-firm": { x: 500, y: 185, w: 240 },
  "szkolenia-ai-dla-firm": { x: 484, y: 190, w: 290 },
  "wdrozenie-i-szkolenie": { x: 530, y: 190, w: 170 },
  "wlasny-model-ai": { x: 470, y: 190, w: 270 },
};

/** A piece of a page's drawing beside its card (/uslugi and /obszary on a phone). Decoration: the card's words
 *  say where it leads, so a screen reader is not told what is on it. */
export function IllustrationDetail({ slug, lang }: { slug: string; lang: Lang }) {
  const Draw = BY_SLUG[slug];
  const at = DETAIL[slug];
  if (!Draw || !at) return null;
  const place = { "--x": at.x, "--y": at.y, "--w": at.w } as CSSProperties;
  return (
    <span className="ill-detail" aria-hidden="true" style={place}>
      <Draw lang={lang} />
    </span>
  );
}

/** The drawing for one page, or nothing when the page has none. */
export function Illustration({ slug, lang }: { slug: string; lang: Lang }) {
  const Draw = BY_SLUG[slug];
  if (!Draw) return null;
  return (
    <figure className="sl-hero-art">
      <Draw lang={lang} />
    </figure>
  );
}
