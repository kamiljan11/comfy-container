// The drawing orders of one page: what is painted, by whom, and in which marked piece.
// Chrome opens and closes its marked pieces across q/Q and leaves heads, page numbers and
// ornaments outside any piece. Here the page is read into a tree of its brackets (q...Q,
// BT...ET) and written again with every painted thing either in a piece of the tag tree or
// marked as decoration. Nothing that is painted changes.
import { Name, readValue, textOf, writeValue } from "./pdf-file.mjs";

const BUILDS = new Set(["m", "l", "c", "v", "y", "h", "re"]);
const PAINTS = new Set(["f", "F", "f*", "B", "B*", "b", "b*", "S", "s"]);
const SHOWS = new Set(["Tj", "TJ", "'", '"']);
const OPENS = { q: "Q", BT: "ET" };

const times = (a, b) => [
  a[0] * b[0] + a[1] * b[2],
  a[0] * b[1] + a[1] * b[3],
  a[2] * b[0] + a[3] * b[2],
  a[2] * b[1] + a[3] * b[3],
  a[4] * b[0] + a[5] * b[2] + b[4],
  a[4] * b[1] + a[5] * b[3] + b[5],
];
const point = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

/**
 * Reads a page. `source` = its orders as text, `codesOf(font)` = Map code -> text,
 * `drawn(name)` = { image, box, matrix } of an outside drawing.
 * Returns { root, marks, bare }: marks = Map MCID -> { text (the letters drawn), heard (the same
 * with ActualText followed), image, box in page points, letters }, bare = how many things are
 * painted that are neither in a piece nor marked as decoration.
 */
export function readPage(source, { codesOf, drawn }) {
  const root = { kids: [] };
  const holders = [root];
  const pieces = [];
  const marks = new Map();
  const saved = [];
  let bare = 0;
  let state = { matrix: [1, 0, 0, 1, 0, 0], font: null };
  let operands = [];
  let from = 0;
  let path = null;
  let loose = "";
  const top = () => holders.at(-1);
  const flat = () => {
    if (loose) top().kids.push({ text: loose });
    loose = "";
  };
  const owner = () => pieces.findLast((p) => p.id !== undefined)?.id ?? null;
  const paint = (text, points, more = {}) => {
    flat();
    const id = owner();
    const unit = { text, paints: true, owner: id, said: more.said };
    top().kids.push(unit);
    if (id === null) {
      if (!pieces.some((p) => p.decoration)) bare += 1;
      return;
    }
    const mark = marks.get(id);
    if (more.said) mark.letters.push({ holder: top(), unit });
    mark.text += more.said ?? "";
    if (!pieces.some((p) => p.actual !== undefined)) mark.heard += more.said ?? "";
    mark.image ||= Boolean(more.image);
    for (const [x, y] of points) {
      const b = mark.box;
      mark.box = b
        ? [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]
        : [x, y, x, y];
    }
  };
  const corners = ([x0, y0, x1, y1], m) =>
    [
      [x0, y0],
      [x1, y0],
      [x0, y1],
      [x1, y1],
    ].map(([x, y]) => point(m, x, y));

  for (let at = 0; ;) {
    const [value, end] = readValue(source, at);
    if (value === undefined) break;
    at = end;
    if (!value?.op) {
      operands.push(value);
      continue;
    }
    const op = value.op;
    const text = `${source.slice(from, end).trim()}\n`;
    const args = operands;
    from = end;
    operands = [];
    if (op === "BI") throw new Error("A picture inside the drawing orders is not expected");
    if (BUILDS.has(op)) {
      path ??= { text: "", points: [] };
      path.text += text;
      if (op === "re") {
        const [x, y, w, h] = args;
        path.points.push(...corners([x, y, x + w, y + h], state.matrix));
      } else
        for (let i = 0; i < args.length; i += 2)
          path.points.push(point(state.matrix, args[i], args[i + 1]));
    } else if (PAINTS.has(op)) {
      paint(path.text + text, path.points);
      path = null;
    } else if (path && op === "n") {
      loose += path.text + text;
      path = null;
    } else if (path) path.text += text;
    else if (SHOWS.has(op)) {
      const codes = codesOf(state.font);
      const said = args
        .flat()
        .filter((a) => a?.raw !== undefined)
        .map(({ raw }) => {
          let out = "";
          for (let i = 0; i + 1 < raw.length; i += 2)
            out += codes.get((raw.charCodeAt(i) << 8) | raw.charCodeAt(i + 1)) ?? "\uFFFD";
          return out;
        })
        .join("");
      paint(text, [], { said });
    } else if (op === "Do") {
      const { image, box, matrix } = drawn(args[0].name);
      paint(text, corners(box, times(matrix, state.matrix)), { image });
    } else if (op === "sh") paint(text, []);
    else if (op === "BDC" || op === "BMC") {
      const id = args[1] instanceof Map ? args[1].get("MCID") : undefined;
      const decoration = args[0] instanceof Name && args[0].name === "Artifact";
      const keep = id === undefined && !decoration;
      const actual = args[1] instanceof Map ? args[1].get("ActualText")?.toString() : undefined;
      if (actual !== undefined && owner() !== null) marks.get(owner()).heard += actual;
      pieces.push({ id, keep, decoration, actual });
      if (id !== undefined && !marks.has(id))
        marks.set(id, { text: "", heard: "", image: false, box: null, letters: [] });
      if (keep) {
        flat();
        const holder = { open: text, close: "EMC\n", ends: "EMC", kids: [] };
        top().kids.push(holder);
        holders.push(holder);
      }
    } else if (op === "EMC") {
      if (pieces.pop().keep) {
        flat();
        if (holders.pop().ends !== "EMC") throw new Error("A marked piece ends across a bracket");
      }
    } else if (OPENS[op]) {
      flat();
      const holder = { open: text, close: `${OPENS[op]}\n`, ends: OPENS[op], kids: [] };
      top().kids.push(holder);
      holders.push(holder);
      if (op === "q") saved.push(state);
      state = { ...state };
    } else if (op === "Q" || op === "ET") {
      flat();
      if (holders.pop().ends !== op) throw new Error(`${op} closes another bracket`);
      if (op === "Q") state = saved.pop();
    } else {
      if (op === "cm") state = { ...state, matrix: times(args, state.matrix) };
      if (op === "Tf") state = { ...state, font: args[0].name };
      loose += text;
    }
  }
  flat();
  if (holders.length > 1) throw new Error("A bracket of the page is never closed");
  return { root, marks, bare };
}

/** Letters `from` to `to` of a piece are to be read as `text`, whatever is drawn. */
export function readAs(mark, from, to, text) {
  let at = 0;
  const some = mark.letters.filter(({ unit }) => {
    const start = at;
    at += unit.said.length;
    return start >= from && at <= to;
  });
  const holder = some[0]?.holder;
  if (!holder || some.some((l) => l.holder !== holder))
    throw new Error(`"${mark.text}": the letters ${from} to ${to} are not one run`);
  const first = holder.kids.indexOf(some[0].unit);
  const last = holder.kids.indexOf(some.at(-1).unit);
  const kids = holder.kids.slice(first, last + 1);
  const open = `/Span <</ActualText ${writeValue(textOf(text))}>>BDC\n`;
  const span = { open, close: "EMC\n", kids };
  holder.kids.splice(first, kids.length, span);
  for (const l of some) l.holder = span;
}

/**
 * Writes the page again. `ownerOf(mcid)` gives the owner of a piece, or null for decoration;
 * `open(owner)` is asked once for every new piece and returns the order that opens it.
 */
export function writePage({ root }, ownerOf, open) {
  const owners = new Map();
  const known = (node) => {
    let set = owners.get(node);
    if (!set) {
      set = new Set();
      if (node.paints) set.add(node.owner === null ? null : ownerOf(node.owner));
      for (const kid of node.kids ?? []) for (const o of known(kid)) set.add(o);
      owners.set(node, set);
    }
    return set;
  };
  const words = (node) => (node.said ?? "") + (node.kids ?? []).map(words).join("");
  const whole = (node) =>
    node.kids ? (node.open ?? "") + node.kids.map(whole).join("") + (node.close ?? "") : node.text;
  const write = (node) => {
    let out = node.open ?? "";
    const { kids } = node;
    for (let i = 0; i < kids.length; i++) {
      const set = known(kids[i]);
      if (!set.size) out += whole(kids[i]);
      else if (set.size > 1) out += write(kids[i]);
      else {
        // As far as nothing of another owner is painted, it is one piece.
        const [owner] = set;
        let last = i;
        for (let k = i + 1; k < kids.length; k++) {
          const next = known(kids[k]);
          if (next.size > 1 || (next.size && !next.has(owner))) break;
          if (next.size) last = k;
        }
        const piece = kids.slice(i, last + 1);
        const text = piece.map(words).join("").trim();
        const mark =
          owner !== null
            ? open(owner)
            : text
              ? "/Artifact <</Type /Pagination>>BDC\n"
              : "/Artifact BMC\n";
        out += `${mark}${piece.map(whole).join("")}EMC\n`;
        i = last;
      }
    }
    return out + (node.close ?? "");
  };
  return write(root);
}
