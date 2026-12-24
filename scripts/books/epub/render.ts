// The pages of the EPUB: book model in, XHTML out. Pure, so src/lib/reader/epub.test.ts can compare
// every word with the model. The look is in style.css; nothing here sets a size or a colour.
import type {
  Block,
  Inline,
  LinkBlock,
  ListBlock,
  MarkName,
} from "../../../src/lib/books/model.ts";
import { leadingMark, parseInline, type InlineNode } from "../../../src/lib/reader/inline.ts";
import { MARK_LABELS } from "../../../src/lib/reader/marks.ts";
import {
  bookOfFile,
  headingLevel,
  otherBook,
  type BookKey,
  type ReaderPage,
} from "../../../src/lib/reader/pages.ts";

const SITE = "https://kamiljan.com/ksiazki";

export interface Drawing {
  /** Where the page finds the file, "../images/peak.svg". */
  src: string;
  alt: string;
}

export interface Context {
  book: BookKey;
  /** The author's signs as SVG markup without size, drawn in the colour of the text. */
  signs: Record<MarkName, string>;
  /** Picture of a `figure` id; undefined when there is no file. */
  figure: (id: string) => string | undefined;
}

export const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A link to our own PDF means the book; the text reader on the site is the better door to it. */
function address(href: string): string {
  const book = bookOfFile(href);
  return esc(book ? `${SITE}/${book}` : href);
}

export function inline(src: Inline, ctx: Context): string {
  const mark = (name: MarkName) =>
    ctx.signs[name].replace(
      "<svg ",
      `<svg class="sign" role="img" aria-label="${MARK_LABELS[name]}" `,
    );
  const render = (nodes: InlineNode[]): string =>
    nodes
      .map((n) => {
        if (n.kind === "text") return esc(n.text);
        if (n.kind === "mark") return mark(n.name);
        const inner = render(n.children);
        return n.kind === "link"
          ? `<a href="${address(n.href)}">${inner}</a>`
          : `<${n.kind}>${inner}</${n.kind}>`;
      })
      .join("");
  return render(parseInline(src));
}

function list(b: ListBlock, ctx: Context): string {
  const tag = b.role === "steps" ? "ol" : "ul";
  const items = b.items.map((item) => {
    const [sign, text] = leadingMark(item.text);
    const parts = [
      item.head ? `<strong>${inline(item.head, ctx)}</strong>` : "",
      sign ? inline(`[[${sign}]]`, ctx) : "",
      text ? inline(text, ctx) : "",
      item.note ? `<span class="note">${inline(item.note, ctx)}</span>` : "",
    ];
    return `<li>${parts.filter(Boolean).join(" ")}</li>`;
  });
  const title = b.title ? `<h2 class="label">${inline(b.title, ctx)}</h2>` : "";
  return `<section class="${b.role}">${title}<${tag}>${items.join("\n")}</${tag}></section>`;
}

function link(b: LinkBlock, ctx: Context): string {
  const href = b.to ? `${SITE}/${otherBook(ctx.book)}/${b.to}` : address(b.href);
  return `<p class="link"><a href="${href}">${inline(b.text, ctx)}</a></p>`;
}

/** "Used with permission." under a work of somebody else. */
const credit = (line: Inline | undefined, ctx: Context): string =>
  line ? `<span class="credit">${inline(line, ctx)}</span>` : "";

/** The last page: where the pictures of the book come from. */
export const sourcesPage = (title: string, lines: Inline[], ctx: Context): string =>
  `<h1>${esc(title)}</h1>\n<ul class="sources">${lines.map((l) => `<li>${inline(l, ctx)}</li>`).join("\n")}</ul>`;

export function block(b: Block, ctx: Context, level?: 2 | 3): string {
  switch (b.kind) {
    case "lead":
    case "p":
    case "closing":
      return `<p class="${b.kind}">${inline(b.text, ctx)}</p>`;
    case "h": {
      const tag = `h${level ?? b.level}`;
      return `<${tag}${b.level === 3 ? ' class="small"' : ""}>${inline(b.text, ctx)}</${tag}>`;
    }
    case "list":
      return list(b, ctx);
    case "idea":
      return `<section class="idea"><h2 class="label">${inline(b.title, ctx)}</h2>${b.text
        .map((t) => `<p>${inline(t, ctx)}</p>`)
        .join("")}</section>`;
    case "quote":
      return `<blockquote class="quote"><p>${inline(b.text, ctx)}</p>${
        b.by ? `<p class="by">${inline(b.by, ctx)}</p>` : ""
      }</blockquote>`;
    case "practice":
      return `<section class="practice"><h2>${inline(b.title, ctx)}</h2>${
        b.when ? `<p class="when">${inline(b.when, ctx)}</p>` : ""
      }${b.blocks.map((x) => block(x, ctx)).join("\n")}${b.links.map((l) => link(l, ctx)).join("\n")}</section>`;
    case "link":
      return link(b, ctx);
    case "figure": {
      const src = ctx.figure(b.id);
      const img = src ? `<img src="${esc(src)}" alt="${esc(b.alt)}"/>` : "";
      const under = [b.caption ? inline(b.caption, ctx) : "", credit(b.credit, ctx)].join("");
      return img || under
        ? `<figure>${img}${under ? `<figcaption>${under}</figcaption>` : ""}</figure>`
        : "";
    }
    case "faq":
      return `<section class="faq"><h2>${inline(b.q, ctx)}</h2><p>${inline(b.a, ctx)}</p></section>`;
  }
}

export const blocks = (all: Block[], ctx: Context): string =>
  all.map((b, i) => block(b, ctx, headingLevel(all, i))).join("\n");

/** One XHTML file. `type` is the epub:type of the body's section, `role` its ARIA twin. */
export function page(title: string, body: string, type: string, role?: string): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en">
<head>
<meta charset="utf-8"/>
<title>${esc(title)}</title>
<link rel="stylesheet" type="text/css" href="../style.css"/>
</head>
<body>
<section epub:type="${type}"${role ? ` role="${role}"` : ""}>
${body}
</section>
</body>
</html>
`;
}

const picture = (d: Drawing) =>
  `<div class="plate"><img src="${esc(d.src)}" alt="${esc(d.alt)}"/></div>`;

export function partPage(p: ReaderPage, ctx: Context, drawing?: Drawing): string {
  const part = p.opensPart;
  if (!part) return "";
  return `<p class="number">Part ${["one", "two", "three"][part.number - 1] ?? part.number}</p>
<h1>${inline(part.title, ctx)}</h1>
${drawing ? picture(drawing) : ""}
${drawing ? credit(part.credit, ctx) : ""}
${part.intro ? `<p class="intro">${inline(part.intro, ctx)}</p>` : ""}`;
}

export function chapterPage(p: ReaderPage, title: string, ctx: Context, drawing?: Drawing): string {
  const words = p.plate?.blocks.length
    ? `<div class="plate-words">${p.plate.blocks.map((b) => block(b, ctx)).join("\n")}</div>`
    : "";
  return `<header>
${p.number !== null ? `<p class="number">Chapter ${p.number}</p>` : ""}
<h1>${esc(title)}</h1>
${drawing ? picture(drawing) : ""}
${words}
</header>
${blocks(p.blocks, ctx)}`;
}
