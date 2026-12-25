// Drawing kit of the book plates: millimetres in, small clean SVG out.
// One unit of the SVG = 0.01 mm, so every coordinate is a whole number.

export const COLOR = {
  night: "#07151d",
  deep: "#0d3239",
  gold: "#e2b25b",
  light: "#f6e3b4",
  teal: "#3f8a8c",
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Flat mix of two colours (t = 0 gives a, t = 1 gives b): no transparency, nothing to band in print. */
export function mix(a, b, t) {
  const [from, to] = [rgb(a), rgb(b)];
  const channel = (i) => Math.round(from[i] + (to[i] - from[i]) * t);
  return "#" + [0, 1, 2].map((i) => channel(i).toString(16).padStart(2, "0")).join("");
}

/** Seeded random numbers, so that a plate is the same after every run. */
export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const TAU = Math.PI * 2;
export const polar = (cx, cy, r, angle) => [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
export const range = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) : 0));
const u = (mm) => Math.round(mm * 100);

/** Smooth curve through points (Catmull-Rom written as relative cubic curves). */
export function curve(points, closed = false) {
  const n = points.length;
  if (n < 2) return "";
  const at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  let [px, py] = [u(points[0][0]), u(points[0][1])];
  let d = `M${px} ${py}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const xs = [
      u(b[0] + (c[0] - a[0]) / 6) - px,
      u(b[1] + (c[1] - a[1]) / 6) - py,
      u(c[0] - (e[0] - b[0]) / 6) - px,
      u(c[1] - (e[1] - b[1]) / 6) - py,
      u(c[0]) - px,
      u(c[1]) - py,
    ];
    d += "c" + xs.join(" ").replaceAll(" -", "-");
    px = u(c[0]);
    py = u(c[1]);
  }
  return closed ? d + "z" : d;
}

export const line = (points, closed = false) =>
  "M" + points.map(([x, y]) => `${u(x)} ${u(y)}`).join("L") + (closed ? "z" : "");

export const ring = (cx, cy, rx, ry = rx) =>
  `M${u(cx - rx)} ${u(cy)}a${u(rx)} ${u(ry)} 0 1 0 ${u(2 * rx)} 0a${u(rx)} ${u(ry)} 0 1 0 ${-u(2 * rx)} 0z`;

/** Arc from angle a to angle b (radians, clockwise on the page). */
export function arc(cx, cy, r, a, b, ry = r) {
  const [x0, y0, x1, y1] = [
    cx + r * Math.cos(a),
    cy + ry * Math.sin(a),
    cx + r * Math.cos(b),
    cy + ry * Math.sin(b),
  ];
  return `M${u(x0)} ${u(y0)}A${u(r)} ${u(ry)} 0 ${Math.abs(b - a) > Math.PI ? 1 : 0} ${b > a ? 1 : 0} ${u(x1)} ${u(y1)}`;
}

/** Cuts a polyline where the test fails; gives back the pieces that stay. */
export function keep(points, test) {
  const pieces = [];
  let piece = [];
  for (const p of points) {
    if (test(p)) piece.push(p);
    else {
      if (piece.length > 1) pieces.push(piece);
      piece = [];
    }
  }
  if (piece.length > 1) pieces.push(piece);
  return pieces;
}

/** One sheet. Strokes of the same colour and width are gathered into one path, which keeps files small. */
export class Sheet {
  constructor(width, height, weight = 1, ground = COLOR.night) {
    Object.assign(this, { width, height, weight, ground, parts: [], defs: [] });
  }
  #push(kind, key, attributes, d) {
    const last = this.parts.at(-1);
    // Shapes stay apart: gathered in one path, two that overlap would cut holes in each other.
    if (kind === "stroke" && last && last.key === key) last.d.push(d);
    else this.parts.push({ kind, key, attributes, d: [d] });
  }
  fill(d, color, extra = "") {
    this.#push("fill", `f${color}${extra}`, `fill="${color}"${extra}`, d);
  }
  stroke(d, color, mm, extra = "") {
    const w = Math.max(12, u(mm * this.weight));
    this.#push(
      "stroke",
      `s${color}${w}${extra}`,
      `fill="none" stroke="${color}" stroke-width="${w}"${extra}`,
      d,
    );
  }
  dot(x, y, r, color) {
    const w = Math.max(18, Math.round(u(2 * r * Math.sqrt(this.weight)) / 6) * 6);
    this.#push(
      "stroke",
      `s${color}${w}`,
      `fill="none" stroke="${color}" stroke-width="${w}"`,
      `M${u(x)} ${u(y)}h0`,
    );
  }
  /** Many dots of one colour and size; written as short steps from one to the next. */
  dots(points, r, color) {
    const row = (p) => Math.floor(p[1] / 2);
    const way = (p) => (row(p) % 2 ? -p[0] : p[0]);
    const sorted = points.toSorted((a, b) => row(a) - row(b) || way(a) - way(b));
    let [px, py] = [0, 0];
    let d = "M0 0";
    for (const [x, y] of sorted) {
      d += `m${u(x) - px} ${u(y) - py}h0`.replace(" -", "-");
      [px, py] = [u(x), u(y)];
    }
    const attributes = `fill="none" stroke="${color}" stroke-width="${Math.max(18, u(2 * r))}"`;
    this.parts.push({ kind: "stroke", key: "", attributes, d: [d] });
  }
  /** The one light that walks through the whole book. */
  light(x, y, r, { halo = 5, step = 1.5, ground = this.ground } = {}) {
    for (let i = halo; i >= 1; i--) {
      this.stroke(
        ring(x, y, r + step * i * (1 + i * 0.13)),
        mix(ground, COLOR.gold, 0.92 - (0.74 * i) / halo),
        0.17,
      );
    }
    this.fill(ring(x, y, r + step * 0.42), ground);
    this.fill(ring(x, y, r), COLOR.gold);
    this.fill(ring(x, y, r * 0.62), COLOR.light);
  }
  svg() {
    const body = this.parts.map((p) => `<path ${p.attributes} d="${p.d.join("")}"/>`).join("\n");
    const [w, h] = [u(this.width), u(this.height)];
    const back =
      this.ground === "none" ? "" : `<path fill="${this.ground}" d="M0 0h${w}v${h}H0z"/>\n`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}mm" height="${this.height}mm" viewBox="0 0 ${w} ${h}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\n${back}${body}\n</svg>\n`;
  }
}
