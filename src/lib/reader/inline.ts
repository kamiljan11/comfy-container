import { MARKS, type Inline, type MarkName } from "../books/model.ts";

/** The small markdown of the book model (src/lib/books/model.ts) as a tree, for the reader and the
 *  EPUB. The blog's inline.ts has another syntax (code, no em, no escapes), hence a second parser. */
export type InlineNode =
  | { kind: "text"; text: string }
  | { kind: "mark"; name: MarkName }
  | { kind: "em"; children: InlineNode[] }
  | { kind: "strong"; children: InlineNode[] }
  | { kind: "link"; href: string; children: InlineNode[] };

const SAFE_HREF = /^(https?:\/\/|\/|#|mailto:)/;

/** Index of `mark` at or after `from`, jumping over escaped characters; -1 when it never comes. */
function findMark(src: string, mark: string, from: number): number {
  for (let i = from; i < src.length; i++) {
    if (src[i] === "\\") i++;
    else if (src.startsWith(mark, i)) {
      // a single star must not close on the first half of a double one
      if (mark === "*" && src[i + 1] === "*") i++;
      else return i;
    }
  }
  return -1;
}

export function parseInline(src: Inline): InlineNode[] {
  const out: InlineNode[] = [];
  let text = "";
  const flush = () => {
    if (text) out.push({ kind: "text", text });
    text = "";
  };
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === "\\" && i + 1 < src.length) {
      text += src[i + 1];
      i += 2;
      continue;
    }
    if (c === "*") {
      const star = src[i + 1] === "*" ? "**" : "*";
      const end = findMark(src, star, i + star.length);
      if (end > i + star.length) {
        flush();
        out.push({
          kind: star === "**" ? "strong" : "em",
          children: parseInline(src.slice(i + star.length, end)),
        });
        i = end + star.length;
        continue;
      }
    }
    const mark = c === "[" ? /^\[\[([a-z]+)\]\]/.exec(src.slice(i, i + 20)) : null;
    if (mark && mark[1] in MARKS) {
      flush();
      out.push({ kind: "mark", name: mark[1] as MarkName });
      i += mark[0].length;
      continue;
    }
    if (c === "[") {
      const close = findMark(src, "]", i + 1);
      const end = close > 0 && src[close + 1] === "(" ? src.indexOf(")", close + 2) : -1;
      const href = end > 0 ? src.slice(close + 2, end) : "";
      if (SAFE_HREF.test(href)) {
        flush();
        out.push({ kind: "link", href, children: parseInline(src.slice(i + 1, close)) });
        i = end + 1;
        continue;
      }
    }
    text += c;
    i++;
  }
  flush();
  return out;
}

/** A mail address, or the address of the books as the author gives it to friends. */
const ADDRESS = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+|kamiljan\.com\/#beyond)/;
const hrefOf = (address: string) => (address.includes("@") ? `mailto:${address}` : "/ksiazki");

/** The same tree with every such address in plain text made a link, for a page where it can be tapped. */
export function linkAddresses(list: InlineNode[]): InlineNode[] {
  return list.flatMap((n): InlineNode[] => {
    if (n.kind === "em" || n.kind === "strong")
      return [{ ...n, children: linkAddresses(n.children) }];
    if (n.kind !== "text") return [n];
    // split() with one group: text and addresses take turns
    return n.text
      .split(ADDRESS)
      .map((text, i): InlineNode => {
        const plain: InlineNode = { kind: "text", text };
        return i % 2 ? { kind: "link", href: hrefOf(text), children: [plain] } : plain;
      })
      .filter((x) => x.kind !== "text" || x.text !== "");
  });
}

/** A sign that opens the text, and the text without it. */
export function leadingMark(src: Inline): [MarkName | null, Inline] {
  const m = /^\s*\[\[([a-z]+)\]\]\s*/.exec(src);
  return m && m[1] in MARKS ? [m[1] as MarkName, src.slice(m[0].length)] : [null, src];
}
