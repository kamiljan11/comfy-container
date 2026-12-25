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

const MAIL = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/;
/** The address of the books as the author gives it to friends. */
const BOOKS = /(kamiljan\.com\/#beyond)/;

/** The same tree with every address of one kind in plain text made a link. `address` has one group. */
function link(
  list: InlineNode[],
  split: (text: string) => string[],
  hrefOf: (found: string) => string,
): InlineNode[] {
  return list.flatMap((n): InlineNode[] => {
    if (n.kind === "em" || n.kind === "strong")
      return [{ ...n, children: link(n.children, split, hrefOf) }];
    if (n.kind !== "text") return [n];
    // text and addresses take turns, as split() with one group gives them
    return split(n.text)
      .map((text, i): InlineNode => {
        const plain: InlineNode = { kind: "text", text };
        return i % 2 ? { kind: "link", href: hrefOf(text), children: [plain] } : plain;
      })
      .filter((x) => x.kind !== "text" || x.text !== "");
  });
}

/** Mail addresses as links, for a page where they can be tapped. */
export const linkMail = (list: InlineNode[]) =>
  link(
    list,
    (s) => s.split(MAIL),
    (mail) => `mailto:${mail}`,
  );

/** On the site the address of the books opens them without a way round by the home page. */
export const linkAddresses = (list: InlineNode[]) =>
  link(
    linkMail(list),
    (s) => s.split(BOOKS),
    () => "/ksiazki",
  );

/** A sign that opens the text, and the text without it. */
export function leadingMark(src: Inline): [MarkName | null, Inline] {
  const m = /^\s*\[\[([a-z]+)\]\]\s*/.exec(src);
  return m && m[1] in MARKS ? [m[1] as MarkName, src.slice(m[0].length)] : [null, src];
}

/** A short name a chapter uses without saying what it means, and the place of the book that explains it. */
export interface NameLink {
  name: string;
  href: string;
}

/** Text and one word in turns: the word counts only where it stands alone. */
function aroundWord(text: string, word: string): string[] {
  const out = [""];
  text.split(/([\p{L}\p{N}]+)/u).forEach((part, i) => {
    if (i % 2 && part === word) out.push(part, "");
    else out[out.length - 1] += part;
  });
  return out;
}

/** The same tree with these names made links, where they stand as a word of their own. No word
 *  changes: the name only leads somewhere. A name is letters and digits. */
export const linkNames = (list: InlineNode[], names: NameLink[]): InlineNode[] =>
  names.reduce(
    (out, n) =>
      link(
        out,
        (s) => aroundWord(s, n.name),
        () => n.href,
      ),
    list,
  );
