// Builds src/data/books/{short,full,sample}.json from the markdown of the site:
//   node scripts/books/build-model.ts
// The source is a capture of a web page, so the structure is put back here: the
// repeating shapes by rule, the rest from book-tables.ts.
import { readFileSync, writeFileSync } from "node:fs";
import { blockStrings, MARKS } from "../../src/lib/books/model.ts";
import type {
  Block,
  Book,
  Chapter,
  LinkBlock,
  ListBlock,
  ListItem,
  ListRole,
  Part,
} from "../../src/lib/books/model.ts";
import { eachText, setTypographically } from "../../src/lib/books/typography.ts";
import * as T from "./book-tables.ts";
import { british } from "./british.ts";
import { FULL_DECIDED, SHORT_DECIDED, inNamedOrder } from "./decisions.ts";
import { FULL_NOTES, FULL_SLIPS, SHORT_NOTES, SHORT_SLIPS, READ_NOTE, type Note } from "./slips.ts";

const ROOT = new URL("../../", import.meta.url);
const FULL_FILES = [1, 2, 3, 4, 5, 6].map((n) => `sps-part-${n}.md`);
export const SOURCES = { short: ["sps2.md"], full: FULL_FILES } as const;

export function sourceLines(key: Book["key"]): string[] {
  return SOURCES[key]
    .flatMap((file) =>
      readFileSync(new URL(`src/content/spirituality/${file}`, ROOT), "utf8")
        .replace(/^\uFEFF?---\n[\s\S]*?\n---\n/, "")
        .split("\n"),
    )
    .map((l) => l.trim())
    .filter(Boolean);
}

export function applyEdits(lines: string[], edits: T.Edit[]): string[] {
  let out = lines;
  for (const edit of edits) {
    let hits = 0;
    const next: string[] = [];
    for (let i = 0; i < out.length; i++) {
      if (out[i] !== edit.from) {
        next.push(out[i]);
        continue;
      }
      const end = edit.through ? out.indexOf(edit.through, i) : i;
      if (end < 0) throw new Error(`no end for edit: ${edit.from}`);
      next.push(...edit.to);
      i = end;
      hits++;
    }
    if (!hits) throw new Error(`edit matches nothing: ${edit.from}`);
    out = next;
  }
  return out;
}

/** How often `part` stands in `text`. */
const timesIn = (text: string, part: string) => text.split(part).length - 1;

/** Kamil Jan's decisions of 24.12.2026: each change is made exactly as often as its table says. */
export function applyChanges(lines: string[], changes: T.Change[]): string[] {
  let out = `${lines.join("\n")}\n`;
  for (const { before, after, times = 1 } of changes) {
    const found = timesIn(out, before);
    if (found !== times) throw new Error(`change found ${found} times, not ${times}: ${before}`);
    out = out.split(before).join(after);
  }
  return out
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

/** What he decided on 24.12.2026. */
export const FIRST: Record<Book["key"], T.Change[]> = {
  short: [...T.SHORT_SPELLING, ...T.SHORT_CUTS, ...SHORT_SLIPS],
  full: [...T.FULL_SPELLING, ...T.FULL_CUTS, ...T.FULL_POINTERS, ...FULL_SLIPS],
};
/** And on 25.12.2026. */
const SECOND = { short: SHORT_DECIDED, full: FULL_DECIDED };

/** The lines of August as the book has them today; only the spelling (british.ts) comes later. */
export function decide(key: Book["key"], august: string[]): string[] {
  const lines = applyChanges(august, FIRST[key]);
  return applyChanges(key === "full" ? inNamedOrder(lines) : lines, SECOND[key]);
}

/** A heading or caption of the tables, spelled as the book now spells it. */
let spell = (s: string) => s;
const speller = (changes: T.Change[]) => (s: string) =>
  changes.reduce((t, c) => t.split(c.before).join(c.after), s);

/** The address of a chapter. It was given out on 24.12.2026 and stays when the title changes: links,
 *  saved places and the search engines go on finding the page. */
let address = (title: string) => slug(title);

type Bullet = "dot" | "think" | "num";

interface Line {
  text: string;
  bullet?: Bullet;
  /** The number the author gave this step. */
  step?: number;
  /** The author's signs standing before the text. */
  signs: string;
  hashes: boolean;
  bold: boolean;
  dash: boolean;
}

const SIGNS = Object.entries(MARKS).map(([name, sign]) => ({
  name,
  pattern: new RegExp(`${sign.replace("\uFE0F", "")}\uFE0F?`, "gu"),
}));
const LEADING =
  /^(?:(🔹|👉|⭐|🙏|▪|🧠|💖|🧘|👁|🌿|✨|🌍|🧭|⚡|📘|🏞|👼|🚪)|(🤔)|(✏)|([0-9]\uFE0F?\u20E3))\uFE0F?\s*/u;

const withSigns = (s: string) =>
  SIGNS.reduce((t, { name, pattern }) => t.replace(pattern, `[[${name}]]`), s);

const clean = (s: string) =>
  withSigns(s)
    .replace(/\p{Extended_Pictographic}|\uFE0F|\u200B|\u200D|⇧/gu, "")
    .replace(/ {2,}/g, " ")
    .trim();

const wordCount = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** One source line to what it is: marker, heading hashes, emphasis, words. */
function read(raw: string): { line: Line; numbered?: boolean } {
  let rest = raw;
  const line: Line = { text: "", signs: "", hashes: false, bold: false, dash: false };
  for (let m = LEADING.exec(rest); m; m = LEADING.exec(rest)) {
    const [whole, dot, think, write, keycap] = m;
    if (dot && dot !== "🙏") line.bullet = "dot";
    if (dot === "🙏") line.bullet ??= "dot";
    if (think) {
      line.bullet = "think";
      line.signs += "[[think]]";
    }
    if (write) line.signs += "[[write]]";
    if (keycap) {
      line.bullet = "num";
      line.step = Number.parseInt(keycap, 10);
    }
    rest = rest.slice(whole.length);
  }
  const hashes = /^#{1,3}\s+/.exec(rest);
  if (hashes) {
    line.hashes = true;
    rest = rest.slice(hashes[0].length);
  }
  rest = rest.replace(/^_(.*)_$/, "$1");
  const bold = /^\*\*([^*]+)\*\*$/.exec(rest);
  if (bold) {
    line.bold = true;
    rest = bold[1];
  }
  const dash = /^[-–—]\s+/.exec(rest);
  if (dash) {
    line.dash = true;
    rest = rest.slice(dash[0].length);
  }
  line.text = clean(rest);
  if (T.NOT_A_BULLET.includes(line.text)) delete line.bullet;
  return { line };
}

const count = (s: string, c: string) => s.split(c).length - 1;

/** The line closes a bracket that the one above left open. */
const unclosed = (above: string, below: string) =>
  count(above, "(") > count(above, ")") && count(below, ")") > count(below, "(");

/** Markers on their own lines, punctuation and words the capture split off. */
export function toLines(raw: string[]): Line[] {
  const expanded = raw.flatMap((l) => {
    for (const { before, bullet } of T.BREAK_BEFORE) {
      const at = l.indexOf(before);
      if (at > 0) return [l.slice(0, at).trim(), `${bullet ? "🔹 " : ""}${l.slice(at)}`];
    }
    return [l];
  });
  const split = expanded.flatMap((l) =>
    l.indexOf("🔹", 2) > 0 ? l.split(/(?=🔹)/u).map((s) => s.trim()) : [l],
  );

  const lines: Line[] = [];
  let pending: Line | undefined;
  for (const source of split.filter(Boolean)) {
    const { line } = read(source);
    if (!line.text || /^(\[\[(think|write)\]\])+$/.test(line.text)) {
      pending ??= { text: "", signs: "", hashes: false, bold: false, dash: false };
      pending.bullet = line.bullet ?? pending.bullet;
      pending.step = line.step ?? pending.step;
      pending.signs += line.signs + line.text;
      continue;
    }
    const prev = lines.at(-1);
    if (/^\[\[(video|look)\]\]$/.test(line.text) && prev) {
      prev.text += ` ${line.text}`;
      continue;
    }
    if (T.THINK_AS_ICON.includes(line.text)) line.bullet = "dot";
    if (pending) {
      line.bullet ??= pending.bullet;
      line.step ??= pending.step;
      line.signs = pending.signs + line.signs;
      pending = undefined;
    }
    const numbered = /^(\*\*)?[0-9]+\.\s+/.exec(line.text);
    if (numbered && !T.H2.has(line.text)) {
      line.bullet = "num";
      line.step = Number.parseInt(numbered[0].replace("**", ""), 10);
      line.text = (numbered[1] ?? "") + line.text.slice(numbered[0].length);
    }
    if (prev && !line.bullet) {
      const punct = /^[.,:;)]/.exec(line.text);
      if (punct && /^[.:]$/.test(punct[0]) && prev.bullet && wordCount(prev.text) <= 10) {
        prev.text += punct[0];
        line.text = line.text.slice(1).trim();
        if (!line.text) continue;
      } else if (punct) {
        prev.text += line.text;
        continue;
      }
      if (/^—/.test(line.text) && !/[.!?:]$/.test(prev.text)) {
        prev.text += line.text;
        continue;
      }
      if (
        T.JOIN_NEXT.some((end) => prev.text.endsWith(end)) ||
        unclosed(prev.text, line.text) ||
        /\($/.test(prev.text) ||
        /^\(e\.g\./.test(line.text) ||
        (/^[a-z]/.test(line.text) && !/[.!?:”"]$/.test(prev.text) && wordCount(prev.text) > 10)
      ) {
        prev.text += /\($/.test(prev.text) ? line.text : ` ${line.text}`;
        continue;
      }
    }
    lines.push(line);
  }
  return lines;
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const shown = (l: Line) => (l.signs ? `${l.signs} ${l.text}` : l.text);

const startsWithAny = (s: string, list: string[]) => list.some((p) => s.startsWith(p));

const REFLECTION =
  /^(Reflection:?|Think Critically|Visualizing the Cosmic Journey of Consciousness:)$/;
const LINK = /^\[(.+)\]\(([^)]+)\)$/;
const READ_ON = /^Read (the full chapter|this chapter in)/;
const HOLY = /^(Mindfulness|Self-Awareness|Reflection): "/;

function headingLevel(l: Line): 2 | 3 | undefined {
  // The same words are also the name of a step in the path.
  if (l.bullet && l.text === "Activation Sessions:") return undefined;
  if (T.H2.has(l.text)) return 2;
  if (T.H3.has(l.text)) return 3;
  return undefined;
}

const caption = (l: Line) => T.CAPTIONS.find((c) => spell(c.from) === l.text);

/** A line that can never belong to the list item or reflection above it. */
function isBoundary(l: Line): boolean {
  return Boolean(
    headingLevel(l) ||
    caption(l) ||
    l.bold ||
    LINK.test(l.text) ||
    READ_ON.test(l.text) ||
    REFLECTION.test(l.text) ||
    l.text === "Key Idea:" ||
    startsWithAny(l.text, T.STOPS),
  );
}

/** A line followed by list lines is the list's title. */
function isListTitle(l: Line, next?: Line): boolean {
  return Boolean(next?.bullet && !l.bullet && l.text.length <= 110 && /:$/.test(l.text));
}

function readList(
  lines: Line[],
  start: number,
): { items: ListItem[]; end: number; heads: boolean } {
  const bullet = lines[start].bullet;
  const items: ListItem[] = [];
  let i = start;
  let absorbs: boolean | undefined;
  let heads = false;
  while (i < lines.length && lines[i].bullet === bullet && !headingLevel(lines[i])) {
    const l = lines[i++];
    if (bullet === "num" && l.step !== (lines[start].step ?? 0) + items.length)
      throw new Error(`step ${l.step} out of order: ${l.text}`);
    const inline = /^\*\*(.+?)\*\*\s*(?:[-–—]\s*)?(.+)$/.exec(l.text);
    let item: ListItem = inline ? { head: inline[1], text: inline[2] } : { text: l.text };
    const next = lines[i];
    const free = next && !next.bullet && !isBoundary(next) && !isListTitle(next, lines[i + 1]);
    const headLike = !/\?$/.test(l.text) && (/:$/.test(l.text) || wordCount(l.text) <= 14);
    const take = Boolean(free && !inline && (next.dash || (headLike && absorbs !== false)));
    if (take) {
      item = { head: l.text, text: shown(next) };
      heads = true;
      i++;
    }
    absorbs ??= take;
    while (i < lines.length && !lines[i].bullet && startsWithAny(lines[i].text, T.CONTINUES)) {
      item.note = item.note ? `${item.note} ${shown(lines[i])}` : shown(lines[i]);
      i++;
    }
    if (l.signs) {
      if (item.head) item.head = `${l.signs} ${item.head}`;
      else item.text = `${l.signs} ${item.text}`;
    }
    items.push(item);
  }
  return { items, end: i, heads };
}

function roleOf(bullet: Bullet, items: ListItem[], title: string): ListRole {
  if (bullet === "think") return "questions";
  if (/micro-definitions/i.test(title)) return "definitions";
  if (bullet === "num") return "steps";
  const short =
    items.every((i) => !i.head && wordCount(i.text) <= 12 && !/\?$/.test(i.text)) &&
    items.filter((i) => /\.$/.test(i.text)).length <= 1;
  return short && items.length >= 3 ? "words" : "plain";
}

/** What every form of the book must know about a list besides its role. */
function listTraits(first: Line, items: ListItem[]): Pick<ListBlock, "start" | "entries"> {
  if (first.step && first.step > 1) return { start: first.step };
  const mean = items.reduce((sum, i) => sum + i.text.length, 0) / items.length;
  return items.length >= 24 && mean > 140 && items.every((i) => i.head) ? { entries: true } : {};
}

const link = (l: Line): LinkBlock | undefined => {
  const m = LINK.exec(l.text);
  return m ? { kind: "link", text: m[1], href: m[2] } : undefined;
};

/** The line under a picture of a living artist or an agency; empty before the decisions. */
let credited = (_id: string): { credit?: string; source?: string } => ({});

function practices(lines: Line[]): Block[] {
  const out: Block[] = [];
  let i = 0;
  const isStart = (l: Line) => l.bullet && /\(Practice [^)]*\)$/.test(l.text);
  /** What no longer belongs to a session. */
  const isOutside = (l: Line) => caption(l) || READ_ON.test(l.text);
  while (i < lines.length) {
    const l = lines[i];
    if (!isStart(l)) {
      const stop = lines.findIndex((x, n) => n > i && isStart(x));
      const end = stop < 0 ? lines.length : stop;
      out.push(...blocksOf(lines.slice(i, end)));
      i = end;
      continue;
    }
    const [, title, when] = /^(.*?) \((Practice [^)]*)\)$/.exec(l.text) as RegExpExecArray;
    const blocks: Block[] = [];
    for (i++; i < lines.length && !isStart(lines[i]) && !isOutside(lines[i]); i++) {
      const x = lines[i];
      if (/^Develop your own \w+ session\.$/.test(x.text))
        blocks.push({ kind: "h", level: 3, text: x.text });
      else blocks.push(link(x) ?? { kind: "p", text: shown(x) });
    }
    const links: LinkBlock[] = [];
    while (blocks.at(-1)?.kind === "link") links.unshift(blocks.pop() as LinkBlock);
    out.push({ kind: "practice", title, when, blocks, links });
  }
  return out;
}

export function blocksOf(lines: Line[]): Block[] {
  const out: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    const next = lines[i + 1];
    const level = headingLevel(l);
    const cap = caption(l);
    const plain = link(l);
    if (plain) {
      out.push(plain);
      i++;
    } else if (READ_ON.test(l.text)) {
      out.push({ kind: "link", text: shown(l), href: T.FULL_URL });
      i++;
    } else if (cap) {
      let end = i;
      if (cap.through) end = lines.findIndex((x, n) => n >= i && x.text === cap.through);
      const credit = credited(cap.id);
      if (end < 0) throw new Error(`caption has no end: ${cap.from}`);
      const text = lines
        .slice(i, end + 1)
        .map(shown)
        .join(" ");
      out.push({ kind: "figure", id: cap.id, alt: cap.alt, caption: text, ...credit });
      i = end + 1;
    } else if (REFLECTION.test(l.text)) {
      const items: ListItem[] = [];
      const marked = Boolean(next?.bullet);
      let n = i + 1;
      while (
        n < lines.length &&
        !isBoundary(lines[n]) &&
        !isListTitle(lines[n], lines[n + 1]) &&
        Boolean(lines[n].bullet) === marked
      )
        items.push({ text: shown(lines[n++]) });
      if (!items.length) throw new Error(`empty reflection after ${lines[i - 1]?.text}`);
      out.push({ kind: "list", role: "questions", title: shown(l), items });
      i = n;
    } else if (l.text === "Key Idea:") {
      const text: string[] = [];
      let n = i + 1;
      while (
        n < lines.length &&
        !lines[n].bullet &&
        !isBoundary(lines[n]) &&
        !/Micro-Definitions/i.test(lines[n].text)
      )
        text.push(shown(lines[n++]));
      out.push({ kind: "idea", title: l.text, text });
      i = n;
    } else if (level) {
      out.push({ kind: "h", level, text: shown(l) });
      const picture = T.PICTURES_AFTER[l.text];
      if (picture && next && /^(Begin|Free|Discover)/.test(next.text))
        out.push({ kind: "figure", ...picture, ...credited(picture.id) });
      i++;
    } else if (l.bullet) {
      const { items, end } = readList(lines, i);
      const role = roleOf(l.bullet, items, "");
      out.push({ kind: "list", role, ...listTraits(l, items), items });
      i = end;
    } else if (isListTitle(l, next)) {
      const { items, end } = readList(lines, i + 1);
      const role = roleOf(next.bullet as Bullet, items, l.text);
      out.push({ kind: "list", role, title: shown(l), ...listTraits(next, items), items });
      i = end;
    } else if (HOLY.test(l.text)) {
      const items: ListItem[] = [];
      for (; i < lines.length && HOLY.test(lines[i].text); i++) {
        const at = lines[i].text.indexOf(":");
        items.push({ head: lines[i].text.slice(0, at + 1), text: lines[i].text.slice(at + 2) });
      }
      out.push({ kind: "list", role: "plain", items });
    } else if (l.bold) {
      out.push({ kind: "h", level: 3, text: shown(l) });
      i++;
    } else {
      const quote = /^("The unexamined life[^"]*") — (Socrates)$/.exec(l.text);
      if (quote) out.push({ kind: "quote", text: quote[1], by: quote[2] });
      else out.push({ kind: l.text.startsWith("In the end") ? "closing" : "p", text: shown(l) });
      i++;
    }
  }
  return out;
}

function faq(lines: Line[]): Block[] {
  const out: Block[] = [];
  for (let i = 0; i < lines.length;) {
    const l = lines[i];
    if (!l.text.endsWith("?")) {
      out.push(link(l) ?? { kind: "p", text: shown(l) });
      i++;
      continue;
    }
    out.push({ kind: "faq", q: shown(l), a: shown(lines[i + 1]) });
    i += 2;
  }
  return out;
}

/** The warnings go behind the block they belong to; one that finds no place stops the builder. */
export function withNotes(chapters: Chapter[], notes: Note[]): void {
  for (const { chapter, after, item, title, text } of notes) {
    const blocks = chapters.find((c) => c.id === address(chapter))?.blocks ?? [];
    const has = (b: Block) => blockStrings(b).some((s) => s.includes(after));
    const at = blocks.findIndex(has);
    const found = blocks[at];
    const run = found?.kind === "practice" ? found.blocks : blocks;
    if (at < 0) throw new Error(`no place for the note "${title}": ${after}`);
    if (item) {
      const own = found.kind === "list" && found.items.find((i) => i.text.includes(after));
      if (!own || own.note) throw new Error(`no item for the note "${title}": ${after}`);
      own.note = READ_NOTE;
    }
    run.splice(run.findIndex(has) + 1, 0, { kind: "idea", tone: "warning", title, text });
  }
}

/** Commas that ended the lines of a list on the web page. */
const withoutCommas = (b: Block): Block =>
  b.kind === "list" && b.role === "words"
    ? { ...b, items: b.items.map((i) => ({ ...i, text: i.text.replace(/[,.]$/, "") })) }
    : b;

/** `decided: false` gives the book as it read in August, for the comparison with the old PDF. */
export function build(key: Book["key"], decided = true): Book {
  const short = key === "short";
  const specs = short ? T.SHORT_CHAPTERS : T.FULL_CHAPTERS;
  const august = applyEdits(sourceLines(key), short ? T.SHORT_EDITS : T.FULL_EDITS);
  spell = decided ? speller([...FIRST[key], ...SECOND[key]]) : (s) => s;
  address = decided ? (title) => slug(speller(FIRST[key])(title)) : slug;
  credited = (id) => ({
    ...(decided && T.WITH_PERMISSION.includes(id) ? { credit: T.PERMISSION } : {}),
    ...(decided && T.SOURCES[id] ? { source: T.SOURCES[id] } : {}),
  });
  const lines = toLines(decided ? decide(key, august) : august);

  const front: Line[] = [];
  const back: Line[] = [];
  const parts: Part[] = [];
  const intros: string[][] = [];
  const raw: { spec: T.ChapterSpec; part: number | null; lines: Line[] }[] = [];
  let target: Line[] = front;
  let inIntro = false;
  for (const line of lines) {
    const part = /^PART [0-9]+ - (.+)$/i.exec(line.text);
    const spec = specs[raw.length];
    if (part && line.hashes) {
      parts.push({ title: part[1] });
      intros.push([]);
      inIntro = true;
    } else if (
      spec &&
      line.text.replace(/ \[\[think\]\]$/, "") === spell(spec.src) &&
      (line.hashes || !short)
    ) {
      const inPart = spec.numbered || spec.src === "Preface";
      target = [];
      raw.push({ spec, part: inPart ? parts.length : null, lines: target });
      inIntro = false;
    } else if (line.text.startsWith("DISCLAIMER.")) {
      target = back;
      back.push(line);
    } else if (inIntro) intros[parts.length - 1].push(shown(line));
    else target.push(line);
  }
  if (raw.length !== specs.length)
    throw new Error(`${key}: chapter not found: ${specs[raw.length].src}`);
  parts.forEach((p, i) => {
    if (intros[i].length) p.intro = intros[i].join(" ");
    if (p.intro?.startsWith(T.PART_CAPTION))
      Object.assign(p, { picture: T.PART_PICTURE }, credited(T.PART_PICTURE.id));
  });

  let number = 0;
  const chapters: Chapter[] = raw.map(({ spec, part, lines: own }) => {
    const title = spell(spec.src);
    const id = address(spec.src);
    let blocks: Block[];
    if (spec.src === "Activation Sessions") blocks = practices(own);
    else if (spec.src === "The GuideBook's FAQ") blocks = faq(own);
    else blocks = blocksOf(own);
    const first = blocks[0];
    if (first?.kind === "list" && !first.title && first.items.length === 1 && !first.items[0].head)
      blocks[0] = { kind: "p", text: first.items[0].text };
    for (const b of blocks)
      if (b.kind === "link" && b.href === T.FULL_URL && spec.full)
        b.to = decided ? slug(speller(T.FULL_SPELLING)(fullTitle(spec.full))) : spec.full;
    if (spec.numbered && blocks[0]?.kind === "p") blocks[0] = { ...blocks[0], kind: "lead" };
    return {
      id,
      part,
      number: spec.numbered ? ++number : null,
      title,
      ...(spec.short ? { short: spec.short } : {}),
      blocks,
      ...(spec.plate ? { plate: spec.plate } : {}),
    };
  });

  const book: Book = {
    key,
    title: short ? "Simplified Practical Spirituality²" : "Simplified Practical Spirituality",
    edition: short ? "The Short Version" : "The Complete Guidebook",
    ...{ about: T.EDITION[key].about, date: T.EDITION.date, imprint: T.EDITION[key].imprint },
    front: blocksOf(front),
    parts,
    chapters,
    back: blocksOf(back),
  };
  if (!decided) return book;
  withNotes(chapters, short ? SHORT_NOTES : FULL_NOTES);
  for (const c of chapters) c.blocks = c.blocks.map(withoutCommas);
  return setTypographically(eachText(book, british));
}

/** The heading of the full book that a short chapter points to, by its id of August. */
const fullTitle = (id: string) => {
  const spec = T.FULL_CHAPTERS.find((c) => slug(c.src) === id);
  if (!spec) throw new Error(`no chapter of the complete book: ${id}`);
  return spec.src;
};

export const toJson = (book: Book) => `${JSON.stringify(book, null, 2)}\n`;

/** The one chapter the other makers started from. */
export function sample(short: Book): Book {
  return { ...short, front: [], parts: [short.parts[0]], chapters: [short.chapters[0]], back: [] };
}

if (import.meta.main) {
  const short = build("short");
  const out = { short, full: build("full"), sample: sample(short) };
  for (const [name, book] of Object.entries(out))
    writeFileSync(new URL(`src/data/books/${name}.json`, ROOT), toJson(book));
  console.log(
    Object.entries(out)
      .map(([n, b]) => `${n}: ${b.chapters.length} chapters`)
      .join(", "),
  );
}
