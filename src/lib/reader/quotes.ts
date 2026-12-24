import type { Book } from "../books/model.ts";
import type { Plates } from "./pages.ts";

/** Straight quotes become typographic ones, by the rule of the printed book (scripts/books/pdf/typeset.js);
 *  no other character changes. The small markdown of the model is stepped over: a star, a stroke or a
 *  bracket is not the letter before a quote, and the address of a link stays as it is. */
export function curlQuotes(src: string): string {
  if (!/["']/.test(src)) return src;
  const token = /\]\([^)]*\)|\[\[[a-z]+\]\]|\\(?=[*[\]\\])|\*|\[|\]|[\s\S]/g;
  const parts = src.match(token) ?? [];
  const visible = (p: string) => p.length === 1 && !/[*[\]\\]/.test(p);
  let before = "";
  return parts
    .map((part, i) => {
      if (!visible(part)) return part;
      let out = part;
      if (part === '"' || part === "'") {
        const after = parts.slice(i + 1).find(visible) ?? " ";
        const opens = (before === "" || /[\s([{—–\-/“‘]/.test(before)) && !/\s/.test(after);
        out = part === '"' ? (opens ? "“" : "”") : opens ? "‘" : "’";
      }
      before = out;
      return out;
    })
    .join("");
}

/** Fields that are names for the program, not words for the reader. */
const NOT_WORDS = new Set(["id", "href", "to", "kind", "role", "key", "plate"]);

function curlAll<T>(value: T): T {
  if (typeof value === "string") return curlQuotes(value) as T;
  if (Array.isArray(value)) return value.map(curlAll) as T;
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).map(([k, v]) => [k, NOT_WORDS.has(k) ? v : curlAll(v)]),
  ) as T;
}

/** A book, or the words of the drawings, with the quotes of a printed page. */
export const curlBook = <T extends Book | Plates>(book: T): T => curlAll(book);
