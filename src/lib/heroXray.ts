import type { HeroLine } from "./kursIntro";

/**
 * Which terminal command built which part of the hero (title, facts, actions, stairs): the lens tags
 * each element with the command that made it.
 */
export function heroCommands(lines: ReadonlyArray<HeroLine>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const l of lines) if (l.builds && !(l.builds in out)) out[l.builds] = l.cmd;
  return out;
}

/**
 * A hex dump of `text` as `xxd` prints it: offset, the UTF-8 bytes in hex, then the printable
 * characters (a dot for the rest). The terminal under the lens shows its own bytes like this.
 */
export function xxd(text: string, width = 16): string[] {
  const bytes = new TextEncoder().encode(text);
  const rows: string[] = [];
  for (let at = 0; at < bytes.length; at += width) {
    const row = bytes.slice(at, at + width);
    const hex = [...row].map((b) => b.toString(16).padStart(2, "0")).join(" ");
    const chars = [...row]
      .map((b) => (b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : "."))
      .join("");
    rows.push(`${at.toString(16).padStart(4, "0")}: ${hex.padEnd(width * 3 - 1)}  ${chars}`);
  }
  return rows;
}

/** What an element is, for its tag under the lens: selector · font · size on screen · the command that built it. */
export function xrLabel(el: {
  tag: string;
  className: string;
  font: string;
  fontSize: string;
  width: number;
  height: number;
  cmd?: string;
}): string {
  const cls = el.className.trim().split(/\s+/)[0];
  const family = el.font.split(",")[0].replace(/["']/g, "").trim();
  const parts = [
    `${el.tag.toLowerCase()}${cls ? `.${cls}` : ""}`,
    `${family} ${Math.round(parseFloat(el.fontSize))}px`,
    `${Math.round(el.width)}×${Math.round(el.height)}`,
  ];
  if (el.cmd) parts.push(`> ${el.cmd}`);
  return parts.join(" · ");
}

/** The x-ray lens radius in px when it has room. */
export const LENS_R = 130;

/**
 * The lens radius at a point of its area (px, relative to the area): full size inside, shrinking
 * smoothly to nothing as it nears an edge, so it is never cut into a half circle; nothing over a
 * link or button, so the lens never hides what the reader is about to click (testers 2026-12-19).
 */
export function lensRadius(p: {
  x: number;
  y: number;
  width: number;
  height: number;
  overControl: boolean;
}): number {
  if (p.overControl) return 0;
  const edge = Math.min(p.x, p.width - p.x, p.y, p.height - p.y);
  return Math.round(Math.max(0, Math.min(LENS_R, edge)));
}
