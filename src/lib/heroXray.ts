import type { HeroLine } from "./kursIntro";

/** One line of what the lens shows under the hero: a prompt to Claude or the markup it wrote. */
export type XrayLine = { kind: "cmd" | "code"; text: string };

type HeroCopy = {
  title: string;
  titleMarked: string;
  lead: string;
  facts: ReadonlyArray<string>;
};

/**
 * What lies "under" the finished hero: each terminal command, then the markup it built. Built from
 * the same data as the page, so the lens never shows text the page does not have.
 */
export function xraySource(
  hero: HeroCopy,
  lines: ReadonlyArray<HeroLine>,
  cta: string,
): XrayLine[] {
  const built: Record<string, string[]> = {
    title: [`<h1>${hero.title} <mark>${hero.titleMarked}</mark></h1>`],
    facts: [`<p>${hero.lead}</p>`, ...hero.facts.map((f) => `<li>${f}</li>`)],
    actions: [`<button>${cta}</button>`],
    stairs: ['<svg class="stairs">…</svg>'],
  };
  return lines.flatMap((l) => [
    { kind: "cmd" as const, text: `> ${l.cmd}` },
    ...(built[l.builds ?? ""] ?? []).map((text) => ({ kind: "code" as const, text })),
  ]);
}
