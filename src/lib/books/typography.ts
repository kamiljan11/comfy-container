import type { Block, Book, Inline } from "./model.ts";

/** Markup is no neighbour of a quotation mark: `*"Yes"*` opens and closes like `"Yes"`. */
const neighbour = (src: string, from: number, step: 1 | -1): string => {
  for (let i = from; i >= 0 && i < src.length; i += step) if (!/[*[]/.test(src[i])) return src[i];
  return "";
};

/** Straight quotation marks become typographic ones, a hyphen that stands between spaces becomes a
 *  dash. The addresses of links stay as they are, and no word changes. The rule for quotation marks is
 *  that of the PDF (scripts/books/pdf/typeset.js), so its own pass finds nothing left to do. */
export function typographic(src: Inline): Inline {
  const address = /\]\([^)]*\)/g;
  const kept: [number, number][] = [...src.matchAll(address)].map((m) => [
    m.index,
    m.index + m[0].length,
  ]);
  let out = "";
  for (let i = 0; i < src.length; i++) {
    const link = kept.find(([from]) => from === i);
    if (link) {
      out += src.slice(...link);
      i = link[1] - 1;
      continue;
    }
    const c = src[i];
    if (c !== '"' && c !== "'") {
      out += c;
      continue;
    }
    const before = neighbour(src, i - 1, -1);
    const after = neighbour(src, i + 1, 1);
    const opens = (!before || /[\s({—–\-/“‘"]/.test(before)) && /\S/.test(after);
    out += c === '"' ? (opens ? "“" : "”") : opens ? "‘" : "’";
  }
  return out.replace(/(?<=\S) - (?=\S)/g, " – ").replace(/(?<=\p{L})–(?=\p{L})/gu, "-");
}

/** Keys of the model whose value is a name for the program and not a text to read. */
const NAMES = new Set(["id", "kind", "role", "tone", "href", "to", "plate", "key"]);

/** The same tree with `change` made to every text in it. */
export function eachText<T extends Book | Block | Block[]>(
  tree: T,
  change: (text: Inline) => Inline,
): T {
  const walk = (value: unknown, key = ""): unknown => {
    if (typeof value === "string") return NAMES.has(key) ? value : change(value);
    if (Array.isArray(value)) return value.map((v) => walk(v, key));
    if (value && typeof value === "object")
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, k)]));
    return value;
  };
  return walk(tree) as T;
}

/** The same tree with every text in it set typographically. */
export const setTypographically = <T extends Book | Block | Block[]>(tree: T): T =>
  eachText(tree, typographic);
