// The small signs and ornaments: node scripts/books/plates/signs.mjs
// One line, 1.7 of 24 units: about 0.25 mm at 10 pt, just over 1 px at 18 px.
// They take the colour of the text (currentColor); on their own they are the gold of the paper.
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../../../public/books/plates/", import.meta.url));

/** Logarithmic spiral through the box, written as a smooth path. */
function spiral(cx, cy, from, to, turns, start) {
  const n = Math.round(turns * 16);
  const at = (i) => {
    const t = i / n;
    const r = from * (to / from) ** t;
    const a = start + t * turns * Math.PI * 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const f = (v) => +v.toFixed(2);
  let d = `M${at(0).map(f).join(" ")}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const p = [
      b[0] + (c[0] - a[0]) / 6,
      b[1] + (c[1] - a[1]) / 6,
      c[0] - (e[0] - b[0]) / 6,
      c[1] - (e[1] - b[1]) / 6,
      ...c,
    ];
    d += `C${p.map(f).join(" ")}`;
  }
  return d;
}

const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;

const SIGNS = {
  // A film: play, inside the ring of the light.
  video: `<circle cx="12" cy="12" r="9.2"/><path d="M9.9 8.1v7.8l6.4-3.9z" fill="currentColor"/>`,
  // Look closer: a lens with the light in it.
  look: `<circle cx="10.2" cy="10.2" r="7"/><path d="M15.4 15.4l5.8 5.8"/>${dot(10.2, 10.2, 1.9)}`,
  // Write: a pen and the line it leaves.
  write: `<path d="M8.2 16.6l-4 1.2 1.2-4L16.2 3a1.98 1.98 0 0 1 2.8 2.8z"/><path d="M4 21.3h16"/>`,
  // Think: a thought turns inwards; with the light under it, it asks.
  think: `<path d="${spiral(12, 8.6, 1.5, 7, 1.2, 0.35)}"/>${dot(12, 21, 1.6)}`,
};

const ORNAMENTS = {
  // Between two sections.
  break: [
    "0 0 120 24",
    `<path d="M8 12h34M78 12h34"/><circle cx="60" cy="12" r="6.4"/>${dot(60, 12, 2.6)}${dot(48.6, 12, 1)}${dot(71.4, 12, 1)}`,
  ],
  // After the last line of a chapter.
  end: ["0 0 48 40", `<path d="${spiral(24, 20, 2.6, 17, 2.1, 2.4)}"/>${dot(24, 20, 2)}`],
  // A long quiet rule under a title or over the contents.
  rule: [
    "0 0 240 12",
    `<path d="M2 6h106M132 6h106"/><path d="M120 1.6l4.4 4.4-4.4 4.4-4.4-4.4z"/>`,
  ],
};

const svg = (box, body, width) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" color="#c08f3a" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>\n`;

mkdirSync(`${OUT}signs`, { recursive: true });
mkdirSync(`${OUT}ornaments`, { recursive: true });
for (const [name, body] of Object.entries(SIGNS))
  writeFileSync(`${OUT}signs/${name}.svg`, svg("0 0 24 24", body, 1.7));
for (const [name, [box, body]] of Object.entries(ORNAMENTS))
  writeFileSync(`${OUT}ornaments/${name}.svg`, svg(box, body, 1.1));
