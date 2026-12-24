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

/** A rising helix: five turns, each wider than the one below, opening to the light. */
export function levels(s, g) {
  const { cx, cy, R } = g;
  const turns = 5;
  const bottom = cy + R * 1.04;
  const top = cy - R * 0.5;
  const at = (turn, k = 1) => {
    const p = turn / turns;
    const a = Math.PI + turn * TAU;
    const w = R * (0.1 + 0.95 * p ** 1.35) * k;
    const y = bottom + (top - bottom) * p ** 0.95;
    return [cx + w * Math.cos(a), y - w * 0.27 * Math.sin(a)];
  };
  // Short pieces, so that a strand grows dim on the far side and bright on the near one.
  const piece = 1 / 8;
  const near = (turn) => 0.5 + 0.5 * Math.sin(TAU * (turn + piece / 2));
  const pieces = range(turns * 8, (i) => i * piece).sort((a, b) => near(a) - near(b));
  for (const turn of pieces) {
    const tone = (0.2 + 0.8 * near(turn)) * (0.7 + (0.3 * turn) / turns);
    for (let j = 7; j >= 0; j--) {
      if (turn + piece > turns - 0.25 - j * 0.09) continue;
      const pts = range(5, (_, q) => at(turn + q * piece, 1 - j * 0.05));
      s.stroke(curve(pts), onNight(tone * (1 - j * 0.08)), j ? 0.2 : 0.3 + 0.22 * near(turn));
    }
  }
  // The outer strand alone leaves the others and winds into the light.
  const crown = cy - R * 0.98;
  const last = range(29, (_, t) => {
    const [x, y] = at(turns - 0.25 + t * 1.1, (1 - t) ** 0.9);
    return [x, y + (crown - y) * t ** 1.5];
  });
  s.stroke(curve(last), onNight(0.6), 0.26);
  for (let t = 0; t < turns; t++) s.dot(...at(t + 0.25), 0.8 + t * 0.16, light);
  s.light(cx, crown, R * 0.08, { halo: 6, step: R * 0.042 });
  stars(s, g, 11, 34, 1.2);
}

/** The summit touches the light; the lines of the mountain run on under the ground as roots. */
export function peak(s, g) {
  const { cx, cy, R, W } = g;
  const summit = cy - R * 0.4;
  const ground = cy + R * 0.42;
  const sun = R * 0.36;
  const sy = summit - R * 0.08;
  for (let i = 11; i >= 1; i--)
    risen(s, cx, sy, sun + i * R * 0.042 * (1 + i * 0.05), ground, onNight(0.68 - i * 0.05), 0.17);
  s.fill(ring(cx, sy, sun), gold);
  s.fill(ring(cx, sy, sun * 0.84), mix(gold, light, 0.6));
  // Two flanks: steep under the summit, long at the foot, with shoulders that differ.
  const flank = (side, t) => {
    const wide = R * (side < 0 ? 1.12 : 1.2);
    const shoulder = Math.sin(t * (side < 0 ? 9.5 : 11.5)) * 0.035 * Math.sin(Math.PI * t);
    return [
      cx + side * wide * (0.42 * t + 0.58 * t ** 2.1),
      summit + (ground - summit) * Math.min(1, t + shoulder),
    ];
  };
  const left = range(31, (_, t) => flank(-1, t));
  const right = range(31, (_, t) => flank(1, t));
  s.fill(line([...left.toReversed(), ...right], true), deep);
  const lines = 15;
  const feet = [];
  for (let i = 0; i < lines; i++) {
    const v = (2 * i) / (lines - 1) - 1;
    const pts = range(19, (_, t) => {
      const edge = flank(v < 0 ? -1 : 1, t);
      const share = Math.abs(v) ** (1.15 - 0.15 * t);
      const drift = Math.sin(t * 7 + i * 1.7) * R * 0.014 * Math.sin(Math.PI * t) * (1 - v * v);
      return [cx + (edge[0] - cx) * share + drift, edge[1]];
    });
    s.stroke(curve(pts), mix(deep, gold, v > 0.05 ? 0.42 : 0.95), 0.27);
    feet.push([pts.at(-1)[0], v]);
  }
  s.stroke(curve([...left.toReversed(), ...right.slice(1)]), gold, 0.34);
  s.stroke(
    line([
      [0, ground],
      [W, ground],
    ]),
    onNight(0.55),
    0.2,
  );
  const rnd = seeded(9);
  const root = (x, y, angle, length, depth) => {
    const bend = (rnd() - 0.5) * 0.5;
    const pts = range(5, (_, t) => [
      x + Math.sin(angle + bend * t) * length * t,
      y + Math.cos(angle + bend * t) * length * t,
    ]);
    s.stroke(curve(pts), onNight(0.95 - depth * 0.17), 0.5 - depth * 0.1);
    if (depth === 3) return;
    const [ex, ey] = pts.at(-1);
    const fork = 0.24 + rnd() * 0.16;
    for (const way of [1, -1])
      root(ex, ey, (angle + bend) * 0.94 + way * fork, length * (0.66 + rnd() * 0.16), depth + 1);
  };
  for (const [x, v] of feet.filter((_, i) => i % 2 === 1))
    root(x, ground, v * 0.62, R * (0.27 - 0.08 * Math.abs(v)), 0);
  stars(s, { ...g, cy: sy, R: R * 0.95, floor: ground - 4 }, 23, 26, 1);
}

/** The veil of the visible world parts, and behind it there is depth. */
export function spirituality(s, g) {
  const { cx, cy, R, W, H, floor } = g;
  const tall = R * 1.12;
  const open = (y) =>
    Math.abs(y - cy) < tall ? R * 0.62 * Math.cos((Math.PI * (y - cy)) / (2 * tall)) ** 1.7 : 0;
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
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const d = (reach * (i + 0.35)) / n;
      const hem =
        floor === H ? H : Math.min(floor, cy + R * (1.06 - 0.06 * Math.cos((d / reach) * 9)));
      const pts = range(27, (_, t) => {
        const w = open(hem * t);
        return [cx + side * (w + (d * (reach - w)) / reach), hem * t];
      });
      s.stroke(curve(pts), onNight(0.95 - 0.72 * (i / n) ** 0.6), i ? 0.2 : 0.38);
    }
  }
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

/** A plain bowl, eight rings high, that holds the light: the sacred in a thing of every day. */
export function practical(s, g) {
  const { cx, cy, R } = g;
  const rim = cy + R * 0.08;
  const tilt = 0.2;
  const wide = R * 0.84;
  const tall = R * 0.72;
  const radius = (t) => wide * (0.3 + 0.7 * Math.sqrt(Math.max(0, 1 - (t * 0.94) ** 2.6)));
  const body = range(25, (_, t) => [radius(t), rim + tall * t]);
  const foot = radius(1);
  for (let i = 0; i < 5; i++) {
    const r = wide * (0.62 + i * 0.2);
    s.stroke(ring(cx, rim + tall + foot * tilt, r, r * tilt), tealOn(0.62 - i * 0.11), 0.2);
  }
  // Where on a round the edge of the bowl lies, as the eye sees it from a little above.
  const touch = (t) => {
    const slope = (radius(Math.min(1, t + 0.005)) - radius(Math.max(0, t - 0.005))) / (tall * 0.01);
    return Math.asin(Math.min(0.98, -tilt * slope * (t < 1 && t > 0 ? 1 : 2)));
  };
  const outline = (side) =>
    range(40, (_, t) => {
      const r = radius(t);
      return [cx + side * r * Math.cos(touch(t)), rim + tall * t + r * tilt * Math.sin(touch(t))];
    });
  s.fill(ring(cx, rim + tall, foot, foot * tilt), deep);
  s.fill(line([...outline(-1), ...outline(1).toReversed()], true), deep);
  for (let i = 1; i < 24; i++) {
    const a = (Math.PI * i) / 24;
    const pts = body
      .filter((_, k) => k % 2 === 0)
      .map(([r, y]) => [cx - r * Math.cos(a), y + r * tilt * Math.sin(a)]);
    s.stroke(curve(pts), mix(deep, gold, 0.3), 0.15);
  }
  for (let k = 1; k <= 8; k++) {
    const t = (k / 8) ** 1.1;
    s.stroke(
      arc(cx, rim + tall * t, radius(t), Math.PI - touch(t), touch(t), radius(t) * tilt),
      mix(deep, gold, 0.95 - k * 0.05),
      0.26,
    );
  }
  s.stroke(curve(outline(-1)) + curve(outline(1)), gold, 0.3);
  s.fill(ring(cx, rim, wide, wide * tilt), night);
  for (let i = 1; i <= 7; i++) {
    const r = wide * 0.94 * (i / 7) ** 0.9;
    s.stroke(ring(cx, rim + R * 0.012, r, r * tilt), onNight(1 - i * 0.1), 0.2);
  }
  s.stroke(ring(cx, rim, wide, wide * tilt), gold, 0.5);
  s.fill(ring(cx, rim + R * 0.012, R * 0.075, R * 0.021), light);
  s.light(cx, cy - R * 0.56, R * 0.12, { halo: 7, step: R * 0.036 });
}

/** One way in, no crossroads: the oldest labyrinth, seven rounds, eight marks on the way. */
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
  const lengths = [0];
  pts
    .slice(1)
    .forEach(([x, y], i) => lengths.push(lengths[i] + Math.hypot(x - pts[i][0], y - pts[i][1])));
  for (let m = 0; m < 8; m++) {
    const target = lengths.at(-1) * (0.03 + (0.9 * m) / 7);
    s.dot(...pts[lengths.findIndex((l) => l >= target)], R * 0.027, light);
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
      s.fill(ring(x, y, R * 0.052), night);
      s.stroke(ring(x, y, R * 0.036), gold, 0.3);
      s.fill(ring(x, y, R * 0.022), days.length < 3 ? light : gold);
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
      mix(deep, gold, 0.6),
      0.26,
    );
  for (const k of [-0.66, -0.33, 0.33, 0.66]) s.stroke(curve(side(k)), mix(deep, gold, 0.4), 0.16);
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
  const y = cy + R * 0.06;
  for (let i = 0; i < 9; i++) {
    const r = R * (0.98 - i * 0.052);
    s.stroke(arc(cx, y, r, Math.PI, TAU), onNight(1 - i * 0.075), 0.32 - i * 0.012);

    for (let k = 1; k < 48; k++)
      s.dot(...polar(cx, y, r, (Math.PI * k) / 48), 0.24, tealOn(0.98 - i * 0.07));
  }
  s.stroke(
    line([
      [0, y],
      [W, y],
    ]),
    onNight(0.75),
    0.26,
  );
  const orb = R * 0.15;
  const [east, west] = [cx - R * 0.772, cx + R * 0.772];
  for (const x of [east, west]) {
    s.fill(ring(x, y, orb * 1.75), night);
    s.stroke(ring(x, y, orb * 1.42), x === east ? gold : tealOn(1), 0.24);
  }
  s.fill(ring(east, y, orb), gold);
  s.fill(ring(east, y, orb * 0.7), light);
  s.fill(ring(west, y, orb), mix(night, light, 0.85));
  s.fill(ring(west - orb * 0.42, y - orb * 0.16, orb * 0.86), night);
}

/** Five drops fall on one water; their rings meet. */
export function micro(s, g) {
  const { cx, cy, R } = g;
  const drops = range(5, (i) => polar(cx, cy, R * 0.56, (i / 5) * TAU - Math.PI / 2));
  for (const [x, y] of drops) {
    for (let k = 10; k >= 1; k--)
      s.stroke(ring(x, y, R * (0.05 + k * 0.047)), onNight(0.98 - k * 0.062), 0.22);
  }
  for (const [x, y] of drops) {
    s.fill(ring(x, y, R * 0.052), night);
    s.fill(ring(x, y, R * 0.034), light);
  }
  s.light(cx, cy, R * 0.075, { halo: 1, step: R * 0.025 });
}

/** A winding stair seen from above; every step goes further in. */
export function reflection(s, g) {
  const { cx, cy, R } = g;
  const perTurn = 20;
  const steps = 58;
  const radius = (i) => R * 1.08 * 0.9685 ** i;
  const angle = (i) => (i / perTurn) * TAU - Math.PI * 0.62;
  for (let i = 0; i < steps; i++) {
    const [r, a, b] = [radius(i), angle(i), angle(i + 1)];
    const lit = 0.5 + 0.5 * Math.cos((a + b) / 2 + 0.9);
    const inward = i / steps;
    const outer = range(6, (_, t) => polar(cx, cy, r, a + (b - a) * t));
    const stone = mix(night, deep, 0.35 + 0.65 * lit);
    s.fill(
      line([...outer, [cx, cy]], true),
      mix(stone, gold, 0.72 * inward ** 1.3 * (0.35 + 0.65 * lit) + (i % 2) * 0.035),
    );
    s.stroke(curve(outer), onNight(0.7 + 0.3 * inward), 0.3);
    s.stroke(
      line([outer[0], polar(cx, cy, Math.max(R * 0.13, radius(i + perTurn)), a)]),
      onNight(0.4 + 0.45 * inward),
      0.2,
    );
  }
  s.fill(ring(cx, cy, R * 0.19), night);
  s.light(cx, cy, R * 0.085, { halo: 2, step: R * 0.028 });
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

/** Lines of a field that cannot be seen, drawn as if they could. */
export function sensitivity(s, g) {
  const { cx, cy, R } = g;
  s.fill(ring(cx, cy, R * 0.34), deep);
  for (let i = 14; i >= 0; i--) {
    const size = R * (0.3 + 0.075 * i + 0.0085 * i * i);
    for (const side of [-1, 1]) {
      const pts = range(33, (_, t) => {
        const a = Math.PI * (0.02 + 0.96 * t);
        const r = size * Math.sin(a) ** 2;
        return [cx + side * r * Math.sin(a) * 0.92, cy - r * Math.cos(a) * 0.98];
      });
      s.stroke(curve(pts), onNight(1 - i * 0.048), 0.36 - i * 0.012);
    }
  }
  s.stroke(
    line([
      [cx, cy - R * 1.2],
      [cx, cy + R * 1.1],
    ]),
    onNight(0.5),
    0.2,
  );
  s.light(cx, cy, R * 0.07, { halo: 3, step: R * 0.026, ground: deep });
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
  const points = range(11, (i) => polar(cx, cy, R * 0.25 * 1.145 ** i, i * 0.86 + 0.9));
  stars(s, { ...g, R: 0 }, 101, 130, 0);
  s.stroke(line(points), onNight(0.6), 0.22);
  points.forEach(([x, y], i) => {
    s.fill(ring(x, y, 1.9), night);
    if (i % 4 === 0) s.stroke(ring(x, y, 1.5), onNight(0.7), 0.2);
    s.dot(x, y, 0.45 + (i % 3) * 0.17, light);
  });
  s.light(cx, cy, R * 0.05, { halo: 2, step: R * 0.026 });
}
