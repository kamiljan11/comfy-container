// Cover art and covers of the two editions: node scripts/books/plates/covers.mjs
// Art without letters: public/books/plates/cover-{short,full}.svg (A5 with bleed).
// Finished covers: public/books/cover-{short,full}.jpg (1600 x 2560) and, for print,
// public/books/plates/cover-{short,full}-print.pdf (A5 with 3 mm bleed, real text).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { COLOR, Sheet, TAU, curve, line, mix, range, ring, seeded } from "./ink.mjs";

const BOOKS = fileURLToPath(new URL("../../../public/books/", import.meta.url));
const TOKENS = readFileSync(new URL("../tokens.css", import.meta.url), "utf8");
const { night, deep, gold, light, teal } = COLOR;

// Asked like an old browser, Google Fonts gives one file for each weight; the variable
// file would end up in the PDF as drawings instead of a font.
const FACES = await fetch(
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&display=block",
  {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/537.36 Chrome/30.0 Safari/537.36",
    },
  },
).then((answer) => answer.text());
if (!FACES.includes("@font-face")) throw new Error("Google Fonts gave no faces");

const TILT = -0.32;
const FLAT = 0.8;
/** The disc of the galaxy, seen a little from the side. */
const place = (cx, cy, r, a) => {
  const [x, y] = [r * Math.cos(a), r * FLAT * Math.sin(a)];
  return [
    cx + x * Math.cos(TILT) - y * Math.sin(TILT),
    cy + x * Math.sin(TILT) + y * Math.cos(TILT),
  ];
};
const gauss = (rnd) => (rnd() + rnd() + rnd() + rnd() - 2) * 1.0;

function frame(s, ground) {
  const inset = 11;
  const [w, h] = [s.width - inset, s.height - inset];
  const box = line([[inset, inset], [w, inset], [w, h], [inset, h]], true); // prettier-ignore
  s.stroke(box, mix(ground, gold, 0.62), 0.25);
}

function sky(s, cx, cy, R, ground, count, seed) {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const [x, y] = [13 + rnd() * (s.width - 26), cy + (rnd() * 2 - 1) * R * 0.82];
    if (Math.hypot(x - cx, (y - cy) / FLAT) < R * 0.9) continue;
    s.dot(x, y, i % 9 ? 0.13 : 0.3, mix(ground, light, 0.35 + rnd() * 0.45));
  }
}

/** The complete book: the whole galaxy, thousands of points on two great arms and two small ones. */
function galaxy(s, cx, cy, R) {
  const rnd = seeded(2024);
  const angle = (p) => Math.log(p + 0.09) * 3.3 - 0.2;
  const bronze = "#a86c2a";
  // The outer arms one step lighter than the teal of the plates: they must not sink into the night at 120 px.
  const far = mix(teal, light, 0.3);
  const tone = (p) => {
    if (p < 0.12) return mix(light, gold, p / 0.12);
    if (p < 0.42) return mix(gold, bronze, (p - 0.12) / 0.3);
    return mix(bronze, far, Math.min(1, (p - 0.42) / 0.25));
  };
  // Fine strands under the points hold the arms together.
  for (let arm = 0; arm < 4; arm++) {
    const main = arm % 2 === 0;
    for (let j = -4; j <= 4; j++) {
      for (let k = 0; k < 5; k++) {
        const from = 0.06 + 0.17 * k;
        const pts = range(6, (_, t) => {
          const p = from + 0.17 * t;
          return place(cx, cy, R * p, angle(p) + (arm * Math.PI) / 2 + j * 0.13);
        });
        const strength = (main ? 0.5 : 0.3) - 0.05 * Math.abs(j) - 0.055 * k;
        if (strength > 0.05) s.stroke(curve(pts), mix(night, tone(from + 0.08), strength), 0.15);
      }
    }
  }
  const buckets = new Map();
  const count = 3050;
  for (let i = 0; i < count; i++) {
    const p = 0.99 * rnd() ** 2.1;
    const arm = i % 7 < 5 ? (i % 2) * 2 : 1 + (i % 2) * 2;
    const spread = 0.62 + 1.6 * Math.exp(-p * 12);
    const off = gauss(rnd) * spread;
    const [x, y] = place(
      cx,
      cy,
      R * (p + 0.012 * gauss(rnd)),
      angle(p) + (arm * Math.PI) / 2 + off,
    );
    const level = (Math.floor(p * 12) + 0.5) / 12;
    // Points in the middle of an arm shine, those at its edge are dim.
    const bright = Math.abs(off) < 0.26 ? 1 : 0.7;
    const color = mix(night, tone(level), bright * (1 - 0.14 * level));
    const size = i % 37 === 0 ? 0.44 : i % 3 === 0 ? 0.28 : 0.18;
    const key = `${color} ${size}`;
    if (!buckets.has(key)) buckets.set(key, { color, size, points: [] });
    buckets.get(key).points.push([x, y]);
  }
  const order = [...buckets.values()].toSorted((a, b) => a.size - b.size);
  for (const { color, size, points } of order) s.dots(points, size, color);
  s.fill(ring(cx, cy, R * 0.06, R * 0.054), gold);
  s.fill(ring(cx, cy, R * 0.044, R * 0.04), light);
}

/** The short version: the same galaxy told with one line. */
function oneLine(s, cx, cy, R) {
  const turns = 2.6;
  const at = (t, off = 0) => {
    const p = 0.085 * Math.exp(t * Math.log(1 / 0.085));
    return place(cx, cy, R * p * (1 + off), t * turns * TAU + 0.9);
  };
  for (let j = 6; j >= 1; j--) {
    for (const way of [-1, 1]) {
      s.stroke(
        curve(range(91, (_, t) => at(t, way * j * 0.034))),
        mix(deep, gold, 0.5 - j * 0.065),
        0.16,
      );
    }
  }
  // The line itself swells on its way out, like a stroke of a pen.
  const swell = (t) => 0.012 + 0.012 * Math.sin(Math.PI * t ** 0.8);
  const edge = (way) => range(500, (_, t) => at(t, way * swell(t)));
  s.fill(line([...edge(1), ...edge(-1).toReversed()], true), gold);
  s.fill(ring(...at(1), 1.15), light);
  s.light(cx, cy, R * 0.05, { halo: 0, step: 1, ground: deep });
}

const EDITIONS = {
  short: {
    ground: deep,
    draw: oneLine,
    // The spiral opens to the left, so its pole stands a little right of the middle.
    shift: 3,
    last: "SPIRITUALITY<sup>2</sup>",
    name: "The Short Version",
  },
  full: { ground: night, draw: galaxy, last: "SPIRITUALITY", name: "The Complete Guidebook" },
};

function art(key, W, H, cy, R) {
  const { ground, draw, shift = 0 } = EDITIONS[key];
  const s = new Sheet(W, H, 1, ground);
  frame(s, ground);
  sky(s, W / 2, cy, R, ground, 60, 7);
  draw(s, W / 2 + shift, cy, R);
  return s.svg();
}

// Lengths in mm on a page 154 mm wide; the taller cover only gets more air.
const page = (
  key,
  svg,
  W,
  H,
  top,
  foot,
  tall = H,
) => `<!doctype html><html lang="en"><meta charset="utf-8">
<title>The Simplified Practical Spirituality: ${EDITIONS[key].name}</title>
<style>${FACES}${TOKENS}
@page{size:${W}mm ${H}mm;margin:0}
*{margin:0;box-sizing:border-box}
html{background:${EDITIONS[key].ground};overflow:hidden}
body{position:relative;width:${W}mm;height:${H}mm;overflow:hidden;text-align:center;font-family:var(--face-display);color:var(--gold-night);-webkit-print-color-adjust:exact}
body>svg{position:absolute;inset:0;width:${W}mm;height:${H}mm;display:block}
header,footer{position:absolute;left:0;right:0}
header{top:${top}mm}footer{bottom:${foot}mm}
h1{font-weight:700;font-size:15mm;line-height:1;letter-spacing:.055em}
h1 span{display:block;margin-right:-.055em}
h1 .first{font-size:8.6mm;letter-spacing:.17em;margin:0 -.17em 2.4mm 0;font-weight:600}
sup{font-size:.66em;line-height:0;vertical-align:.36em;letter-spacing:0;font-variant-numeric:lining-nums;position:absolute;margin-left:.01em}
.edition{font:italic 600 9mm/1.2 var(--face-display);margin-top:2.6mm;color:#f0d9a8}
.goals p{font-weight:600;font-size:4.9mm;line-height:1.5;color:#f0d9a8}
.author{font-weight:700;font-size:10.4mm;line-height:1;letter-spacing:.17em;margin:6.4mm -.17em 0 0}
.from{font-weight:600;font-size:4.1mm;line-height:1;margin-top:3mm;color:#f0d9a8}
</style><body>${svg}
<header><h1><span class="first">THE SIMPLIFIED</span><span>PRACTICAL</span><span>${EDITIONS[key].last}</span></h1><p class="edition">${EDITIONS[key].name}</p></header>
<footer><div class="goals"><p>Accelerate Evolution of Consciousness</p><p>Reduce Unnecessary Suffering</p><p>Achieve Lasting Life Happiness</p></div><p class="author">KAMIL JAN</p><p class="from">From the creator of MySpiritWay</p></footer></body></html>`;

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
for (const key of Object.keys(EDITIONS)) {
  const print = art(key, 154, 216, 116, 47);
  writeFileSync(`${BOOKS}plates/cover-${key}.svg`, print);
  if (print.length > 60000) console.error(`cover-${key}: ${print.length} bytes, over 60 KB`);
  const PX = 96 / 25.4;
  const W = 154;
  const H = (W * 2560) / 1600;
  const viewport = { width: 582, height: 932 };
  const tab = await browser.newPage({ viewport, deviceScaleFactor: 1600 / (W * PX) });
  await tab.setContent(page(key, art(key, W, H, 130, 52), W, H, 21, 21), {
    waitUntil: "networkidle",
  });
  await tab.evaluate(() => document.fonts.ready);
  if (!(await tab.evaluate(() => document.fonts.check("700 20px 'Cormorant Garamond'"))))
    throw new Error("no font");
  // The small 2 hangs beside the centred word; it must keep 4 mm of air to the frame (11 mm from the edge).
  const air = await tab.evaluate((mm) => {
    const two = document.querySelector("sup");
    return two ? document.body.clientWidth / mm - 11 - two.getBoundingClientRect().right / mm : 99;
  }, PX);
  if (air < 4) throw new Error(`cover-${key}: the 2 stands ${air.toFixed(1)} mm from the frame`);
  const clip = { x: 0, y: 0, width: W * PX, height: H * PX };
  const shot = await tab.screenshot({ clip });
  const { default: sharp } = await import("sharp");
  await sharp(shot)
    .resize(1600, 2560, { fit: "fill" })
    .jpeg({ quality: 90, chromaSubsampling: "4:4:4" })
    .toFile(`${BOOKS}cover-${key}.jpg`);
  // In print the spaced capitals reached 1.6 mm past the body (its overflow goes to the viewport unless
  // html clips too), and Chrome shrank the whole cover by one per cent: a white strip at foot and side.
  await tab.setContent(page(key, print, 154, 216, 18, 17), { waitUntil: "networkidle" });
  await tab.evaluate(() => document.fonts.ready);
  await tab.pdf({
    path: `${BOOKS}plates/cover-${key}-print.pdf`,
    preferCSSPageSize: true,
    printBackground: true,
  });
  await tab.close();
}
await browser.close();
