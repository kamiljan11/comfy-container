/* The sign of the installed books, from the covers (door.py): the dark doorway in the paper wall and the lamp
 * that is carried into it. The man himself is left out: at 48 px his lines run together.
 *
 *   node scripts/books/cover/icon.mjs
 *       public/ksiazki-icons/{icon-192,icon-512,maskable-512,apple-touch-icon}.png and icon.svg
 *
 * Colours are those of door.py. */
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const OUT = new URL("../../../public/ksiazki-icons/", import.meta.url);
const [NIGHT, DEEP, PAPER, WALL] = ["#07151d", "#0d3239", "#e7dcc2", "#d9cba9"];
const [GOLD, BRIGHT, BODY] = ["#e2b25b", "#f6d078", "#8c6022"];

/** Rays like on the covers, uneven in length, all around the lamp. */
const LENGTHS = [1, 0.62, 0.84, 0.55, 0.92, 0.66, 0.78, 0.58];
function rays(cx, cy, r) {
  const count = 16;
  return Array.from({ length: count }, (_, i) => {
    const turn = (2 * Math.PI * i) / count - Math.PI / 2;
    const at = (d) =>
      `${(cx + d * Math.cos(turn)).toFixed(1)} ${(cy + d * Math.sin(turn)).toFixed(1)}`;
    return `M${at(r * 1.2)}L${at(r * (1.28 + 0.52 * LENGTHS[i % LENGTHS.length]))}`;
  }).join("");
}

/** `zoom` brings the drawing in from the edges: a launcher may cut a maskable icon to the circle of 80 %. */
export function sign({ corner = 0, zoom = 1 } = {}) {
  const [x0, x1, top, spring] = [96, 416, 74, 226];
  const [cx, cy, r] = [256, 304, 74];
  const door = `M${x0} 512V${spring}C${x0} ${spring - 84} ${cx - 88} ${top} ${cx} ${top}S${x1} ${spring - 84} ${x1} ${spring}V512Z`;
  const rings = [0.78, 0.54, 0.3].map(
    (k) => `<circle cx="${cx}" cy="${cy}" r="${(r * k).toFixed(1)}"/>`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="wall" x2="0" y2="1"><stop stop-color="${PAPER}"/><stop offset="1" stop-color="${WALL}"/></linearGradient>
    <radialGradient id="room" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="230"><stop stop-color="#1c666b"/><stop offset="0.55" stop-color="${DEEP}"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient>
    <radialGradient id="lamp"><stop stop-color="${BRIGHT}"/><stop offset="1" stop-color="${GOLD}"/></radialGradient>
    <clipPath id="edge"><rect width="512" height="512" rx="${corner}"/></clipPath>
  </defs>
  <g clip-path="url(#edge)">
    <rect width="512" height="512" fill="url(#wall)"/>
    <g transform="translate(256 ${zoom === 1 ? 256 : 262}) scale(${zoom}) translate(-256 -256)">
      <path d="${door.replaceAll("512", String(zoom === 1 ? 512 : 900))}" fill="url(#room)"/>
      <path d="${rays(cx, cy, r)}" stroke="${BRIGHT}" stroke-width="11" stroke-linecap="round" fill="none"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#lamp)"/>
      <g fill="none" stroke="${BODY}" stroke-opacity="0.55" stroke-width="6">${rings.join("")}</g>
    </g>
  </g>
</svg>
`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(OUT, { recursive: true });
  const png = (svg, size, name) =>
    sharp(Buffer.from(svg), { density: 288 })
      .resize(size, size)
      .png({ compressionLevel: 9 })
      .toFile(new URL(name, OUT).pathname);
  const own = sign({ corner: 96 });
  writeFileSync(new URL("icon.svg", OUT), own);
  await png(own, 192, "icon-192.png");
  await png(own, 512, "icon-512.png");
  // the system cuts the corners of these two itself
  await png(sign({ zoom: 0.74 }), 512, "maskable-512.png");
  await sharp(Buffer.from(sign()), { density: 288 })
    .resize(180, 180)
    .flatten({ background: PAPER })
    .png({ compressionLevel: 9 })
    .toFile(new URL("apple-touch-icon.png", OUT).pathname);
}
