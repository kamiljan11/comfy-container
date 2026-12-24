// The drawings. Each one gets a sheet and a stage { cx, cy, R, W, H, floor } in millimetres
// and draws around the centre of that stage; the page and the phone only differ in the stage.
import { COLOR, TAU, arc, curve, line, mix, polar, range, ring, seeded } from "./ink.mjs";

const { night, deep, gold, light, teal } = COLOR;
const onNight = (t) => mix(night, gold, t);
const tealOn = (t) => mix(night, teal, t);

/** Few, small and still. Stars keep away from the drawing. */
function stars(s, { W, floor, cx, cy, R }, seed, count, clear = 1.12) {
  const rnd = seeded(seed);
  for (let i = 0, tries = 0; i < count && tries < 4000; tries++) {
    const [x, y] = [rnd() * W, rnd() * floor];
    if (Math.hypot(x - cx, y - cy) < R * clear) continue;
    s.dot(x, y, rnd() < 0.12 ? 0.34 : 0.15, onNight(0.3 + rnd() * 0.45));
    i++;
  }
}

/** A knot with five lobes, one for each form of not seeing; the light is held inside. */
export function suffering(s, g) {
  const { cx, cy, R } = g;
  s.fill(ring(cx, cy, R * 1.02), deep);
  const strands = 7;
  const half = R * 0.105;
  const N = 400;
  const centre = (t) => {
    const r = R * (0.665 + 0.205 * Math.cos((5 * t) / 2));
    return [cx + r * Math.sin(t), cy - r * Math.cos(t)];
  };
  const point = (i, off) => {
    const t = (i / N) * 2 * TAU;
    const [a, b] = [centre(t - 0.002), centre(t + 0.002)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [x, y] = centre(t);
    return [x - ((b[1] - a[1]) / len) * off, y + ((b[0] - a[0]) / len) * off];
  };
  // The band is laid down in ten pieces, over and under in turn.
  const pieces = 10;
  const band = (k) => {
    const from = Math.round((k * N) / pieces);
    const to = Math.round(((k + 1) * N) / pieces);
    const idx = range(Math.round((to - from) / 2) + 1, (i) => from + i * 2);
    const edge = half * 1.28;
    s.fill(
      line([...idx.map((i) => point(i, -edge)), ...idx.map((i) => point(i, edge)).reverse()], true),
      deep,
    );
    for (let j = 0; j < strands; j++) {
      const off = half * ((2 * j) / (strands - 1) - 1);
      const mid = 1 - Math.abs((2 * j) / (strands - 1) - 1);
      s.stroke(
        curve(idx.map((i) => point(i, off))),
        mix(deep, gold, 0.55 + 0.45 * mid),
        0.2 + 0.16 * mid,
      );
    }
  };
  for (let k = 0; k < pieces; k += 1) if (k % 2) band(k);
  for (let k = 0; k < pieces; k += 1) if (!(k % 2)) band(k);
  s.light(cx, cy, R * 0.05, { halo: 5, step: R * 0.028, ground: deep });
}

/** The part of a circle that stands above the horizon. */
function risen(s, x, y, r, horizon, color, mm) {
  const dip = (horizon - y) / r;
  if (dip > 0.99) return s.stroke(ring(x, y, r), color, mm);
  const a = Math.asin(dip);
  return s.stroke(arc(x, y, r, Math.PI - a, TAU + a), color, mm);
}

/** A rising helix: five turns, each wider than the one below, and above the last one the light. */
export function levels(s, g) {
  const { cx, cy, R } = g;
  const turns = 5;
  const bottom = cy + R * 1.02;
  const top = cy - R * 0.3;
  const crown = cy - R * 0.72;
  const flat = 0.17;
  const at = (turn, k = 1) => {
    const p = turn / turns;
    const a = Math.PI + turn * TAU;
    const w = R * (0.3 + 0.66 * p ** 1.1) * k;
    const y = bottom + (top - bottom) * p;
    return [cx + w * Math.cos(a), y - w * flat * Math.sin(a)];
  };
  // Short pieces, so that a strand grows dim on the far side and bright on the near one.
  const piece = 1 / 8;
  const near = (turn) => 0.5 + 0.5 * Math.sin(TAU * (turn + piece / 2));
  const pieces = range(turns * 8, (i) => i * piece).sort((a, b) => near(a) - near(b));
  for (const turn of pieces) {
    const tone = (0.22 + 0.78 * near(turn)) * (0.7 + (0.3 * turn) / turns);
    for (let j = 7; j >= 0; j--) {
      const pts = range(5, (_, q) => at(turn + q * piece, 1 - j * 0.05));
      s.stroke(curve(pts), onNight(tone * (1 - j * 0.08)), j ? 0.2 : 0.3 + 0.22 * near(turn));
    }
  }
  // The whole bundle turns once more, inward and upward, and ends in the light.
  for (let j = 7; j >= 0; j--) {
    const reach = 1 - j * 0.07;
    const pts = range(25, (_, t) => {
      const u = t * reach;
      const [x, y] = at(turns + u * 0.75, (1 - j * 0.05) * (1 - u) ** 0.8);
      return [x, y + (crown - y) * u ** 1.6];
    });
    s.stroke(curve(pts), onNight(0.62 - j * 0.05), j ? 0.2 : 0.3);
  }
  for (let t = 0; t < turns; t++) s.dot(...at(t + 0.25), 0.8 + t * 0.16, light);
  s.light(cx, crown, R * 0.08, { halo: 5, step: R * 0.03 });
  stars(s, g, 11, 34, 1.2);
}

/** For a moment the summit touches the light: one line of the mountain reaches it. */
export function peak(s, g) {
  const { cx, cy, R, W } = g;
  const summit = cy - R * 0.36;
  const ground = cy + R * 0.82;
  const glow = R * 0.15;
  const ly = summit - glow;
  for (let i = 9; i >= 1; i--)
    s.stroke(ring(cx, ly, glow + i * R * 0.036 * (1 + i * 0.05)), onNight(0.7 - i * 0.06), 0.17);
  // Two flanks: steep under the summit, long at the foot, with shoulders that differ.
  const flank = (side, t) => {
    const wide = R * (side < 0 ? 1.16 : 1.26);
    const shoulder = Math.sin(t * (side < 0 ? 9.5 : 11.5)) * 0.03 * Math.sin(Math.PI * t);
    return [
      cx + side * wide * (0.34 * t + 0.66 * t ** 2.3),
      summit + (ground - summit) * Math.min(1, t + shoulder),
    ];
  };
  const left = range(31, (_, t) => flank(-1, t));
  const right = range(31, (_, t) => flank(1, t));
  s.fill(line([...left.toReversed(), ...right], true), deep);
  const lines = 15;
  for (let i = 0; i < lines; i++) {
    const v = (2 * i) / (lines - 1) - 1;
    if (v === 0) continue;
    const pts = range(19, (_, t) => {
      const edge = flank(v < 0 ? -1 : 1, t);
      const share = Math.abs(v) ** (1.15 - 0.15 * t);
      const drift = Math.sin(t * 7 + i * 1.7) * R * 0.014 * Math.sin(Math.PI * t) * (1 - v * v);
      return [cx + (edge[0] - cx) * share + drift, edge[1]];
    });
    s.stroke(curve(pts), mix(deep, gold, v > 0 ? 0.36 : 0.8), 0.25);
  }
  s.stroke(curve([...left.toReversed(), ...right.slice(1)]), gold, 0.34);
  // The one line that goes all the way up.
  const ridge = range(13, (_, t) => [
    cx + Math.sin(t * 6) * R * 0.012 * (1 - t),
    ground + (summit - ground) * t,
  ]);
  s.stroke(curve(ridge), light, 0.42);
  s.stroke(
    line([
      [0, ground],
      [W, ground],
    ]),
    onNight(0.55),
    0.2,
  );
  s.fill(ring(cx, ly, glow), gold);
  s.fill(ring(cx, ly, glow * 0.66), light);
  stars(s, { ...g, cy: ly, R: R * 0.8, floor: ground - 6 }, 23, 26, 1);
}

/** The veil of the visible world parts, and behind it there is depth. */
export function spirituality(s, g) {
  const { cx, cy, R, W, H, floor } = g;
  const tall = R * 1.12;
  // Above the words the opening closes a little sooner, so that its point stays inside the veil.
  const open = (y) => {
    const half = y < cy || floor === H ? tall : R * 0.98;
    return Math.abs(y - cy) < half
      ? R * 0.62 * Math.cos((Math.PI * (y - cy)) / (2 * half)) ** 1.7
      : 0;
  };
  const reach = W / 2 + 6;
  const ys = range(41, (_, t) => cy - tall + 2 * tall * t);
  const shape = [
    ...ys.map((y) => [cx - open(y), y]),
    ...ys.toReversed().map((y) => [cx + open(y), y]),
  ];
  s.fill(line(shape, true), deep);
  const rnd = seeded(31);
  for (let i = 0; i < 46; i++) {
    const y = cy + (rnd() * 2 - 1) * tall * 0.8;
    const x = cx + (rnd() * 2 - 1) * Math.max(0, open(y) - 3);
    const tone = mix(deep, light, 0.45 + rnd() * 0.5);
    if (Math.hypot(x - cx, y - cy) > R * 0.27) s.dot(x, y, rnd() < 0.15 ? 0.34 : 0.16, tone);
  }
  const n = 27;
  const faded = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const d = (reach * (i + 0.35)) / n;
      const tone = 0.95 - 0.72 * (i / n) ** 0.6;
      const strand = (from, to, steps) =>
        range(steps, (_, t) => {
          const y = from + (to - from) * t;
          const w = open(y);
          return [cx + side * (w + (d * (reach - w)) / reach), y];
        });
      if (floor === H) {
        s.stroke(curve(strand(0, H, 27)), onNight(tone), i ? 0.2 : 0.38);
        continue;
      }
      // On the page the veil does not end in a cut: every thread grows dim in six short steps.
      const calm = cy + R * 0.7;
      s.stroke(curve(strand(0, calm, 19)), onNight(tone), i ? 0.2 : 0.38);
      const step = (floor - calm) / 6;
      for (let k = 0; k < 6; k++) {
        // Few tones, so that threads of one tone are written as one path.
        const dim = Math.round(tone * (1 - (k + 1) / 7) * 16);
        const piece = strand(calm + k * step, calm + (k + 1) * step, 3);
        faded[dim] = (faded[dim] ?? "") + curve(piece);
      }
    }
  }
  faded.forEach((d, dim) => d && s.stroke(d, onNight(dim / 16), 0.2));
  s.light(cx, cy, R * 0.1, { halo: 6, step: R * 0.03, ground: deep });
}

/** One centre, three circles: the light, the one who sees, the field without an edge. */
export function consciousness(s, g) {
  const { cx, cy, R, W, H, floor } = g;
  s.fill(ring(cx, cy, R * 0.56), deep);
  const rnd = seeded(3);
  for (let i = 0; i < 144; i++) {
    const a = (i / 144) * TAU;
    const from = R * (0.23 + 0.03 * rnd());
    const to = R * (i % 3 ? 0.36 + 0.09 * rnd() : 0.5);
    s.stroke(
      line([polar(cx, cy, from, a), polar(cx, cy, to, a)]),
      mix(deep, gold, i % 3 ? 0.6 : 0.95),
      0.2,
    );
  }
  s.stroke(ring(cx, cy, R * 0.56), gold, 0.4);
  for (let k = 0; k < 17; k++) {
    const r = R * (0.62 + k * 0.058 + k * k * 0.0022);
    const n = Math.round(66 + k * 5);
    for (let i = 0; i < n; i++) {
      const [x, y] = polar(cx, cy, r, ((i + (k % 2) / 2) / n) * TAU);
      if ((floor < H && y > floor - 2) || x < -1 || x > W + 1 || y < -1) continue;
      // Above the words the field grows dim instead of being cut.
      const dim = floor < H ? Math.min(1, (floor - y) / 16) : 1;
      s.dot(x, y, (0.36 - k * 0.012) * (0.6 + 0.4 * dim), onNight((0.92 - k * 0.046) * dim));
    }
  }
  s.light(cx, cy, R * 0.1, { halo: 3, step: R * 0.026, ground: deep });
}

/** Seeds of one growth: from the smallest point to the widest circle, by the golden angle. */
export function evolution(s, g) {
  const { cx, cy, R } = g;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const n = 377;
  const spot = (i) => polar(cx, cy, R * 1.05 * Math.sqrt((i + 6) / (n + 6)), i * golden - 0.6);
  s.fill(ring(cx, cy, R * 0.58), deep);
  const under = (i) => ((i + 6) / (n + 6) < 0.3 ? deep : night);
  for (let first = 8; first < 29; first++) {
    const arm = range(Math.ceil((n - first) / 21), (i) => spot(first + i * 21));
    s.stroke(curve(arm), mix(night, teal, 0.55), 0.17);
  }
  for (let i = 8; i < n; i++) {
    const p = i / n;
    s.dot(
      ...spot(i),
      0.2 + 0.78 * p,
      mix(under(i), mix(teal, gold, Math.min(1, 0.25 + p * 1.1)), 0.95),
    );
  }
  s.light(cx, cy, R * 0.06, { halo: 2, step: R * 0.022, ground: deep });
}

/** The ring is swept, thins out and turns to dust; the light in the middle stays whole. */
export function central(s, g) {
  const { cx, cy, R } = g;
  const rnd = seeded(77);
  const strands = 24;
  for (let j = 0; j < strands; j++) {
    const v = j / (strands - 1);
    const body = Math.sin(Math.PI * v);
    const r = R * (0.68 + 0.27 * v);
    const start = -1.95 + rnd() * 0.12;
    const end = start + TAU * (0.5 + 0.3 * rnd() + 0.06 * body);
    s.stroke(
      arc(cx, cy, r, start, end),
      onNight(0.5 + 0.45 * body + 0.05 * rnd()),
      0.22 + 0.22 * body,
    );
    let a = end + 0.03;
    while (a < start + TAU * 0.985) {
      const loss = Math.max(0, (a - start) / TAU - 0.5) * 2;
      const drift = R * 0.2 * loss ** 2 * rnd() * (v + 0.2);
      if (rnd() > loss * 0.72)
        s.dot(...polar(cx, cy, r + drift, a), 0.27 - 0.15 * loss, onNight(0.9 - 0.62 * loss));
      a += 0.06 + 0.035 * loss + rnd() * 0.03;
    }
  }
  s.light(cx, cy, R * 0.16, { halo: 7, step: R * 0.036 });
}

/** A full circle at rest above still water. Fourteen rings, as many as the qualities named with it. */
export function happiness(s, g) {
  const { cx, cy, R, W, floor } = g;
  const sy = cy - R * 0.2;
  const horizon = cy + R * 0.42;
  for (let i = 14; i >= 1; i--)
    risen(s, cx, sy, R * (0.27 + i * 0.05), horizon, onNight(0.95 - i * 0.052), 0.22);
  s.fill(ring(cx, sy, R * 0.27), gold);
  s.fill(ring(cx, sy, R * 0.227), mix(gold, light, 0.6));
  s.stroke(
    line([
      [0, horizon],
      [W, horizon],
    ]),
    onNight(0.7),
    0.24,
  );
  const rnd = seeded(14);
  const depth = Math.min(floor - horizon - 3, R * 0.85);
  const rows = 17;
  for (let j = 1; j <= rows; j++) {
    const t = j / rows;
    const y = horizon + depth * t ** 1.35;
    const wide =
      R * (0.3 + 0.62 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.12))) * (1 - 0.55 * t);
    const half = [wide * (0.8 + 0.3 * rnd()), wide * (0.8 + 0.3 * rnd())];
    s.stroke(
      line([
        [cx - half[0], y],
        [cx + half[1], y],
      ]),
      onNight(1 - 0.55 * t),
      0.5 - 0.22 * t,
    );
    for (const side of [0, 1]) {
      const way = side ? 1 : -1;
      let x = half[side] + 3 + rnd() * 6;
      while (x < (W / 2) * (1 - 0.35 * t)) {
        const len = 4 + rnd() * 16;
        s.stroke(
          line([
            [cx + way * x, y],
            [cx + way * (x + len), y],
          ]),
          tealOn(0.75 - 0.5 * t),
          0.2,
        );
        x += len + 3 + rnd() * 9;
      }
    }
  }
}

/** A plain bowl of water with one gold rim. The light above is mirrored in it; eight rings, one for each principle, go out from the mirror. */
export function practical(s, g) {
  const { cx, cy, R } = g;
  const rim = cy + R * 0.3;
  const wide = R * 0.9;
  const tilt = 0.25;
  const tall = R * 0.62;
  const foot = wide * 0.36;
  const clay = mix(deep, teal, 0.3);
  // The wall of the bowl from the rim down to the foot, as a potter throws it: full, then drawn in.
  const wall = (side) =>
    range(25, (_, t) => {
      const r = foot + (wide - foot) * Math.cos((t * Math.PI) / 2) ** 0.62;
      return [cx + side * r, rim + tall * t];
    });
  const base = rim + tall;
  const under = range(17, (_, t) => [
    cx - foot * Math.cos(Math.PI * t),
    base + foot * tilt * Math.sin(Math.PI * t),
  ]);
  s.fill(ring(cx, base + foot * tilt * 0.9, wide * 0.92, wide * 0.092), mix(night, deep, 0.55));
  s.stroke(ring(cx, base + foot * tilt * 0.9, wide * 1.22, wide * 0.122), tealOn(0.34), 0.18);
  s.fill(line([...wall(-1), ...under, ...wall(1).toReversed()], true), clay);
  // The inside of the wall, and the water a little below the rim.
  s.fill(ring(cx, rim, wide, wide * tilt), mix(night, deep, 0.75));
  const level = rim + wide * tilt * 0.13;
  const water = wide * 0.93;
  s.fill(ring(cx, level, water, water * tilt * 0.93), night);
  for (let i = 8; i >= 1; i--) {
    const r = water * 0.96 * (i / 8) ** 0.85;
    s.stroke(ring(cx, level, r, r * tilt * 0.93), onNight(0.92 - i * 0.085), 0.2);
  }
  s.fill(ring(cx, level, R * 0.07, R * 0.07 * tilt), light);
  s.stroke(ring(cx, rim, wide, wide * tilt), gold, 0.62);
  s.light(cx, cy - R * 0.6, R * 0.11, { halo: 6, step: R * 0.034 });
}

/** One way in, no crossroads: the oldest labyrinth. Seven rounds, and on each of them one mark: the seven practices. */
export function path(s, g) {
  const { cx, cy, R } = g;
  const gap = R * 0.117;
  const radius = (c) => R - (c - 1) * gap;
  const south = Math.PI / 2;
  const order = [3, 2, 1, 4, 7, 6, 5];
  const pts = [];
  const lane = gap * 0.5;
  // How far beside the southern axis a round must end, so that its turn has room.
  const inset = (a, b) => (Math.abs(radius(a) - radius(b)) / 2) * 0.98 + lane * 1.5;
  const slack = (c, room) => Math.asin(Math.min(0.95, room / radius(c)));
  for (let t = 0; t <= 6; t++)
    pts.push([cx, cy + R * 1.2 - (R * 1.2 - radius(3) - lane) * (t / 6)]);
  let side = 1;
  order.forEach((c, i) => {
    const r = radius(c);
    const next = order[i + 1];
    const from = i ? slack(c, inset(order[i - 1], c)) : slack(c, lane);
    const to = next ? slack(c, inset(c, next)) : slack(c, lane);
    const steps = Math.max(24, Math.round(r * 1.4));
    for (let k = 0; k <= steps; k++) {
      pts.push(polar(cx, cy, r, south + side * (from + ((TAU - from - to) * k) / steps)));
    }
    if (next) {
      // A round turn beside the axis into the next round.
      const p = pts.at(-1);
      const q = polar(cx, cy, radius(next), south - side * slack(next, inset(c, next)));
      const middle = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const r2 = Math.hypot(p[0] - q[0], p[1] - q[1]) / 2;
      const start = Math.atan2(p[1] - middle[1], p[0] - middle[0]);
      const way = Math.sign(p[1] - q[1]) * side;
      for (let k = 1; k < 8; k++) pts.push(polar(...middle, r2, start + (way * Math.PI * k) / 8));
    }
    side = -side;
  });
  const last = pts.at(-1);
  pts.push([cx, last[1] - gap * 0.8], [cx, cy + gap * 0.9]);
  s.fill(ring(cx, cy, R * 1.07), deep);
  s.stroke(curve(pts), gold, R * 0.05);
  s.stroke(curve(pts), deep, R * 0.035);
  s.stroke(curve(pts), mix(deep, gold, 0.5), 0.18);
  for (let c = 1; c <= 7; c++) {
    s.fill(ring(cx, cy - radius(c), R * 0.04), deep);
    s.fill(ring(cx, cy - radius(c), R * 0.024), light);
  }
  s.light(cx, cy, R * 0.055, { halo: 1, step: R * 0.03, ground: deep });
}

/** A week as a dial: seven days round, five practices, one bead for every time they are done. */
export function activation(s, g) {
  const { cx, cy, R } = g;
  s.fill(ring(cx, cy, R * 0.3), deep);
  const day = (d) => (d / 7) * TAU - Math.PI / 2;
  for (let d = 0; d < 7; d++) {
    s.stroke(
      line([polar(cx, cy, R * 0.36, day(d - 0.5)), polar(cx, cy, R * 1.12, day(d - 0.5))]),
      onNight(0.3),
      0.18,
    );
  }
  const every = range(7, (d) => d);
  const beads = [[0], every.flatMap((d) => [d - 0.2, d + 0.2]), [2, 5], every, [4]];
  beads.forEach((days, k) => {
    const r = R * (1.02 - k * 0.145);
    s.stroke(ring(cx, cy, r), onNight(0.62 - k * 0.04), 0.24);
    for (const d of days) {
      const [x, y] = polar(cx, cy, r, day(d));
      s.fill(ring(x, y, R * 0.044), night);
      s.stroke(ring(x, y, R * 0.03), gold, 0.28);
      s.fill(ring(x, y, R * 0.017), days.length < 3 ? light : gold);
    }
  });
  s.light(cx, cy, R * 0.09, { halo: 4, step: R * 0.03, ground: deep });
}

/** Scattered lines meet a clear lens and come out as one direction. Ten lines, ten qualities. */
export function mindset(s, g) {
  const { cx, cy, R, W } = g;
  const tall = R * 0.98;
  const lens = (y) => R * 0.2 * (1 - ((y - cy) / tall) ** 2);
  const bend = (y) => y + (cy - y) * 0.06;
  const focus = [Math.min(cx + R * 1.12, W - 19), cy];
  const rays = range(10, (_, t) => cy + (2 * t - 1) * tall * 0.84);
  const rnd = seeded(41);
  for (const y of rays) {
    const [p1, p2, sway] = [rnd() * 6, rnd() * 6, R * (0.1 + 0.1 * rnd())];
    const entry = cx - lens(y);
    const pts = range(21, (_, t) => {
      const wave = Math.sin(t * 13 + p1) + 0.7 * Math.sin(t * 7 + p2);
      return [entry * t - (1 - t), y + sway * (1 - t) ** 0.8 * wave];
    });
    s.stroke(curve(pts), tealOn(0.95), 0.28);
    const [ex, ey] = [cx + lens(y), bend(y)];
    const out = focus[1] + ((focus[1] - ey) / (focus[0] - ex)) * (W + 2 - focus[0]);
    s.stroke(line([focus, [W + 2, out]]), onNight(0.55), 0.22);
    s.stroke(line([[ex, ey], focus]), onNight(0.95), 0.3);
  }
  const side = (k) =>
    range(25, (_, t) => [cx + lens(cy - tall + 2 * tall * t) * k, cy - tall + 2 * tall * t]);
  s.fill(line([...side(-1), ...side(1).toReversed()], true), deep);
  for (const y of rays)
    s.stroke(
      line([
        [cx - lens(y), y],
        [cx + lens(y), bend(y)],
      ]),
      mix(deep, gold, 0.42),
      0.2,
    );
  for (const k of [-1, 1]) s.stroke(curve(side(k)), gold, 0.46);
  s.light(...focus, R * 0.075, { halo: 5, step: R * 0.036 });
}

/** A flower of twenty-two petals, one for each quality, opened from one light. */
export function best(s, g) {
  const { cx, cy, R } = g;
  const n = 22;
  s.fill(ring(cx, cy, R * 0.6), deep);
  const petal = (a, from, to, half) => {
    const edge = (way) =>
      range(9, (_, t) => {
        const w = half * Math.sin(Math.PI * t ** 0.86) ** 0.9 * way || 0;
        const [x, y] = polar(cx, cy, from + (to - from) * t, a);
        return [x - Math.sin(a) * w, y + Math.cos(a) * w];
      });
    return curve(edge(1)) + curve(edge(-1));
  };
  const turn = (i) => (i / n) * TAU - Math.PI / 2;

  for (let i = 0; i < n; i++)
    s.stroke(petal(turn(i), R * 0.2, R * 0.9, R * 0.1), onNight(0.6), 0.18);
  for (let i = 0; i < n; i++) {
    s.stroke(petal(turn(i), R * 0.2, R * 0.94, R * 0.17), gold, 0.3);
    s.dot(...polar(cx, cy, R, turn(i)), 0.42, light);
  }
  s.light(cx, cy, R * 0.095, { halo: 2, step: R * 0.026, ground: deep });
}

/** Morning and evening stand on one horizon; day goes over it, night goes under it. */
export function formal(s, g) {
  const { cx, cy, R, W } = g;
  const y = cy + R * 0.04;
  const orb = R * 0.16;
  const span = R * 0.82;
  for (let i = 0; i < 9; i++) {
    const r = span + R * (0.2 - i * 0.05);
    s.stroke(arc(cx, y, r, Math.PI, TAU), onNight(1 - i * 0.07), 0.36 - i * 0.014);
    const dots = Math.round(r * 1.25);
    for (let k = 1; k < dots; k++)
      s.dot(...polar(cx, y, r, (Math.PI * k) / dots), 0.27, tealOn(1 - i * 0.06));
  }
  s.stroke(
    line([
      [0, y],
      [W, y],
    ]),
    onNight(0.75),
    0.26,
  );
  const [east, west] = [cx - span, cx + span];
  for (const x of [east, west]) s.fill(ring(x, y, orb * 1.9), night);
  // Morning: the full light. Evening: the same circle, empty, with a thin lit edge towards the day.
  s.stroke(ring(east, y, orb * 1.48), gold, 0.26);
  s.fill(ring(east, y, orb), gold);
  s.fill(ring(east, y, orb * 0.7), light);
  s.stroke(ring(west, y, orb * 1.48), tealOn(1), 0.26);
  s.fill(ring(west, y, orb), mix(night, light, 0.88));
  s.fill(ring(west + orb * 0.3, y, orb * 0.92), night);
  s.stroke(ring(west, y, orb), mix(night, light, 0.5), 0.2);
}

/** Five drops fall on one water; their rings meet. */
export function micro(s, g) {
  const { cx, cy, R } = g;
  const drops = range(5, (i) => polar(cx, cy, R * 0.56, (i / 5) * TAU - Math.PI / 2));
  for (const [x, y] of drops) {
    for (let k = 8; k >= 1; k--)
      s.stroke(ring(x, y, R * (0.05 + k * 0.058)), onNight(1 - k * 0.07), 0.27 - k * 0.008);
  }
  for (const [x, y] of drops) {
    s.fill(ring(x, y, R * 0.06), night);
    s.fill(ring(x, y, R * 0.04), light);
  }
  s.light(cx, cy, R * 0.07, { halo: 1, step: R * 0.025 });
}

/** A shell cut open: one smooth spiral, and chamber after chamber the way goes further in, to the light. */
export function reflection(s, g) {
  const { cx, cy, R } = g;
  const perTurn = 10;
  const turns = 2.9;
  const grow = Math.log(2.75) / TAU;
  const last = turns * TAU;
  const raw = (a, k = 1) => {
    const r = k * Math.exp(grow * (a - last));
    return [r * Math.cos(a - 0.5), r * Math.sin(a - 0.5)];
  };
  // The shell is placed by its outline, not by its pole, so that it sits in the middle of the stage.
  const rim = range(121, (_, t) => raw(last - TAU + TAU * t));
  const xs = rim.map((p) => p[0]);
  const ys = rim.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = (2 * R) / Math.max(x1 - x0, y1 - y0);
  const at = (a, k = 1) => {
    const [x, y] = raw(a, k);
    return [cx + (x - (x0 + x1) / 2) * scale, cy + (y - (y0 + y1) / 2) * scale];
  };
  const pole = at(0, 0);
  const bow = (p, back, q) =>
    range(9, (_, t) => [
      (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * back[0] + t * t * q[0],
      (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * back[1] + t * t * q[1],
    ]);
  const mouth = bow(at(last), at(last - 0.2, 0.7), at(last - TAU));
  s.fill(line([...range(121, (_, t) => at(last - TAU + TAU * t)), ...mouth], true), deep);
  // Chamber walls: each one a bow from the outer whorl to the whorl inside it, hollow towards the mouth.
  const first = 0.55 * TAU;
  const chambers = Math.floor(((last - first) / TAU) * perTurn);
  for (let k = 1; k <= chambers; k++) {
    const a = last - (k * TAU) / perTurn;
    const inward = k / chambers;
    const [p, q] = [at(a), a - TAU > first ? at(a - TAU) : at(a, 0.2)];
    const back = at(a - 0.42, 0.66);
    s.stroke(curve(bow(p, back, q)), mix(deep, gold, 0.42 + 0.5 * inward), 0.2 + 0.1 * inward);
  }
  const spiral = range(Math.round(turns * 40) + 1, (_, t) => at(first + (last - first) * t));
  s.stroke(curve(spiral), gold, 0.5);
  s.stroke(curve(mouth), gold, 0.5);
  s.light(...pole, R * 0.06, { halo: 2, step: R * 0.024, ground: deep });
}

/** One trunk, five boughs and five roots; what is under the ground carries what is above. */
export function lifestyle(s, g) {
  const { cx, cy, R, W } = g;
  const ground = cy + R * 0.62;
  s.fill(ring(cx, cy - R * 0.2, R * 0.82), deep);
  const rnd = seeded(8);
  const tips = [];
  const grow = (x, y, angle, length, depth, up) => {
    const bend = (rnd() - 0.5) * 0.35;
    const pts = range(4, (_, t) => [
      x + Math.sin(angle + bend * t) * length * t,
      y - up * Math.cos(angle + bend * t) * length * t,
    ]);
    s.stroke(
      curve(pts),
      up > 0 ? gold : onNight(0.75 - depth * 0.13),
      [0.95, 0.66, 0.46, 0.32, 0.22][depth],
    );
    const [ex, ey] = pts.at(-1);
    if (depth === (up > 0 ? 4 : 3)) {
      if (up > 0) tips.push([ex, ey]);
      return;
    }
    const fork = 0.27 + rnd() * 0.16;
    for (const way of [1, -1])
      grow(ex, ey, angle + bend + way * fork, length * (0.7 + rnd() * 0.1), depth + 1, up);
  };
  const crotch = cy + R * 0.12;
  for (const v of [-1, -0.5, 0, 0.5, 1]) {
    // The strands of the trunk part into the five boughs above and the five roots below.
    const bough = [cx + v * R * 0.13, crotch - R * 0.06];
    const strand = [
      [cx + v * R * 0.17, ground],
      [cx + v * R * 0.055, cy + R * 0.4],
      [cx + v * R * 0.05, crotch + R * 0.08],
      bough,
    ];
    s.stroke(curve(strand), gold, 0.85);
    grow(...bough, v * 1.12, R * (0.28 - 0.03 * Math.abs(v)), 0, 1);
    grow(cx + v * R * 0.17, ground, v * 1.15, R * 0.17, 1, -1);
  }
  tips.forEach(([x, y], i) => s.dot(x, y, i % 3 ? 0.42 : 0.62, i % 3 ? gold : light));
  s.stroke(
    line([
      [0, ground],
      [W, ground],
    ]),
    onNight(0.55),
    0.2,
  );
}

/** Still water. A drop of light has touched it, and the finest rings answer far out, past the edge of the page. */
export function sensitivity(s, g) {
  const { cx, cy, R, W, floor } = g;
  const y = cy + R * 0.34;
  const far = W * 0.72;
  // As open as the room above the words allows: flat over a list, fuller on an open page.
  const tilt = Math.min(0.3, (floor - 5 - y) / far);
  const rnd = seeded(29);
  for (let r = R * 0.2; r < far; r *= 1.31) {
    const p = Math.min(1, r / far);
    const tone = onNight(0.8 * (1 - p) ** 1.1 + 0.22);
    const mm = 0.27 - 0.13 * p;
    if (p < 0.62) {
      s.stroke(ring(cx, y, r, r * tilt), tone, mm);
      continue;
    }
    // Far out a ring is only heard in places.
    let a = rnd() * TAU;
    const stop = a + TAU;
    while (a < stop) {
      const len = (0.9 + rnd() * 1.3) * (1.5 - p);
      s.stroke(arc(cx, y, r, a, Math.min(stop, a + len), r * tilt), tone, mm);
      a += len + (0.1 + rnd() * 0.3) * p;
    }
  }
  s.fill(ring(cx, y, R * 0.045, R * 0.045 * tilt), light);
  s.light(cx, y - R * 0.5, R * 0.05, { halo: 3, step: R * 0.024 });
  stars(s, { ...g, cx, cy: y - R * 0.5, R: R * 0.3, floor: y - R * 0.28 }, 5, 22, 1);
}

/** Two centres, one figure: what goes out from one goes round the other and comes back. */
export function exchange(s, g) {
  const { cx, cy, R } = g;
  const a = R * 0.62;
  for (const side of [-1, 1]) s.fill(ring(cx + side * a, cy, R * 0.15), deep);
  for (const b of [0.4, 0.56, 0.7, 0.81, 0.9, 0.965]) {
    for (const side of [-1, 1]) {
      const pts = range(48, (i) => {
        const phi = (i / 48) * TAU;
        let [lo, hi] = [0, a];
        for (let k = 0; k < 40; k++) {
          const m = (lo + hi) / 2;
          if (m * Math.hypot(m * Math.cos(phi) + 2 * a, m * Math.sin(phi)) < (b * a) ** 2) lo = m;
          else hi = m;
        }
        return [cx + side * (a + lo * Math.cos(phi)), cy + lo * Math.sin(phi)];
      });
      s.stroke(curve(pts, true), onNight(0.45 + 0.5 * b), 0.24);
    }
  }
  [1.0005, 1.035, 1.075, 1.125, 1.185, 1.255, 1.335, 1.425].forEach((b, i) => {
    const pts = range(192, (k) => {
      const t = (k / 192) * TAU;
      const r = a * Math.sqrt(Math.cos(2 * t) + Math.sqrt(b ** 4 - Math.sin(2 * t) ** 2));
      return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
    });
    s.stroke(curve(pts, true), i ? onNight(0.86 - i * 0.09) : gold, i ? 0.22 : 0.5);
  });
  for (const side of [-1, 1])
    s.light(cx + side * a, cy, R * 0.06, { halo: 0, step: R * 0.02, ground: deep });
}

/** Part one. The calm surface sinks towards one place, and there is light at the bottom of it. */
export function partOne(s, g) {
  const { cx, cy, R, W } = g;
  const lines = 24;
  const bottom = cy + R * 0.76;
  for (let i = 0; i < lines; i++) {
    const t = i / (lines - 1);
    const y0 = cy - R * 0.95 + R * 1.0 * t ** 1.1;
    const sag = (bottom - R * 0.16 - y0) * (0.03 + 0.97 * t ** 1.9);
    const spread = R * (0.72 - 0.4 * t);
    const pts = range(41, (_, q) => {
      const e = 2 * q - 1;
      const dx = Math.sign(e) * Math.abs(e) ** 1.7 * (W / 2 + 2);
      return [cx + dx, y0 + sag / (1 + (dx / spread) ** 2) ** 1.5];
    });
    s.stroke(curve(pts), onNight(0.24 + 0.74 * t), 0.18 + 0.18 * t);
  }
  s.light(cx, bottom, R * 0.075, { halo: 5, step: R * 0.028 });
}

/** Part two. Ten stones lie in still water, one for each practice; they lead to the light. */
export function partTwo(s, g) {
  const { cx, cy, R, W } = g;
  const horizon = cy - R * 0.1;
  const low = cy + R * 1.02;
  const sun = R * 0.24;
  for (let i = 12; i >= 1; i--) {
    risen(
      s,
      cx,
      horizon,
      sun + i * R * 0.05 * (1 + i * 0.05),
      horizon,
      onNight(0.8 - i * 0.055),
      0.2,
    );
  }
  s.fill(`${arc(cx, horizon, sun, Math.PI, TAU)}z`, gold);
  s.fill(`${arc(cx, horizon, sun * 0.8, Math.PI, TAU)}z`, light);
  s.stroke(
    line([
      [0, horizon],
      [W, horizon],
    ]),
    onNight(0.75),
    0.24,
  );
  const rnd = seeded(52);
  for (let j = 1; j <= 15; j++) {
    const t = (j / 15) ** 1.7;
    const y = horizon + (low - horizon) * t;
    let x = -rnd() * 20;
    while (x < W) {
      const length = (5 + rnd() * 16) * (0.5 + t);
      s.stroke(
        line([
          [x, y],
          [x + length, y],
        ]),
        tealOn(0.7 - 0.42 * t),
        0.18,
      );
      x += length + (3 + rnd() * 10) * (0.6 + t);
    }
  }
  for (let k = 9; k >= 0; k--) {
    // k = 0 is the nearest stone; the others grow small towards the horizon.
    const near = 0.72 ** k;
    const y = horizon + (low - R * 0.1 - horizon) * near;
    const x = cx + (k % 2 ? 1 : -1) * R * 0.2 * near;
    const rx = R * 0.25 * near + 0.5;
    const ry = rx * 0.27;
    for (const far of [1.65, 1.35]) s.fill(ring(x, y, rx * far, ry * far), night);
    for (const far of [1.62, 1.32])
      s.stroke(ring(x, y, rx * far, ry * far), tealOn(0.95 - 0.25 * far + 0.2), 0.18);
    s.fill(ring(x, y + ry * 0.34, rx, ry), mix(night, deep, 0.8));
    s.fill(ring(x, y, rx, ry), mix(deep, gold, 0.2 + 0.055 * k));
    s.stroke(ring(x, y, rx, ry), gold, 0.18 + 0.24 * near);
  }
}

/** Preface of the full book: single stars, and the figure that somebody saw in them. */
export function preface(s, g) {
  const { cx, cy, R } = g;
  const n = 12;
  const points = range(n, (i) => polar(cx, cy, R * 0.3 * 1.135 ** i, i * 0.74 + 0.9));
  stars(s, { ...g, R: 0 }, 101, 150, 0);
  s.stroke(line([[cx, cy], ...points]), onNight(0.7), 0.34);
  points.forEach(([x, y], i) => {
    const big = i % 4 === 3;
    s.fill(ring(x, y, big ? 2.6 : 1.9), night);
    if (big) s.stroke(ring(x, y, 2.1), onNight(0.75), 0.24);
    s.fill(ring(x, y, big ? 1.05 : 0.62 + (i % 3) * 0.14), big ? light : mix(gold, light, 0.5));
  });
  s.fill(ring(cx, cy, R * 0.16), night);
  s.light(cx, cy, R * 0.065, { halo: 4, step: R * 0.026 });
}
