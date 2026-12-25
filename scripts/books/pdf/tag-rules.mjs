// What a voice gets from a finished PDF, and the rules it is held to (a part of PDF/UA that
// can be told by a script; veraPDF checks more). check.mjs runs them on the files,
// pdf-rules.test.ts shows each one red.
import { readPages, readTree } from "./tags.mjs";

/** The tags of PDF 1.7 the books may use; any other needs a line in the role map. */
const STANDARD = new Set(
  (
    "Document Part Art Sect Div BlockQuote Caption TOC TOCI Index NonStruct Private P H H1 H2 H3 " +
    "H4 H5 H6 L LI Lbl LBody Table TR TH TD Span Quote Note Reference BibEntry Code Link Annot " +
    "Figure Formula Form"
  ).split(" "),
);
const isElement = (k) => k.s !== undefined;

export const elements = (e) => [e, ...e.kids.filter(isElement).flatMap(elements)];
/** Text of an element as it is heard; the description of a picture is not text. */
export const heard = (e) => e.kids.map((k) => (isElement(k) ? heard(k) : (k.text ?? ""))).join("");

/** A file as a tree with the text of every leaf, and what stands around the tree. */
export function readHeard(file) {
  const pages = readPages(file);
  const numbers = new Map(pages.map((p, i) => [p.ref.no, i]));
  const { roots } = readTree(file);
  const reached = pages.map(() => new Set());
  const annots = new Set();
  const fill = (e) => {
    for (const k of e.kids) {
      if (isElement(k)) fill(k);
      else if (k.annot) {
        annots.add(k.annot);
        k.says = file.objects.get(k.annot).value.get("Contents")?.toString();
      } else {
        const at = numbers.get(k.page);
        reached[at].add(k.id);
        k.no = at + 1;
        k.text = pages[at].marks.get(k.id)?.heard ?? "";
      }
    }
  };
  roots.forEach(fill);
  const roles = file.at(file.root, "StructTreeRoot", "RoleMap");
  return {
    tree: { s: "Root", kids: roots },
    roles: [...(roles?.keys() ?? [])],
    pages: pages.map((p, i) => ({
      no: i + 1,
      bare: p.bare,
      lost: [...p.marks].filter(([id, m]) => m.text.trim() && !reached[i].has(id)).length,
      tabs: file.get(p.page.get("Tabs"))?.name,
      links: (file.get(p.page.get("Annots")) ?? []).filter((r) => !annots.has(r.no)).length,
    })),
  };
}

const short = (e) => heard(e).trim().slice(0, 40);
const pageOf = (e) =>
  elements(e)
    .flatMap((x) => x.kids)
    .find((k) => k.no)?.no ?? "?";

export function tagFaults({ tree, roles, pages }) {
  const faults = [];
  const fault = (e, what) => faults.push(`p. ${pageOf(e)}: ${what}`);
  let level = 0;
  for (const e of elements(tree).slice(1)) {
    const kids = e.kids.filter(isElement);
    if (!STANDARD.has(e.s) && !roles.includes(e.s)) fault(e, `tag ${e.s} without a role`);
    const h = /^H(\d)$/.exec(e.s);
    if (h) {
      if (Number(h[1]) > level + 1) fault(e, `heading jumps from ${level} to ${h[1]}: ${short(e)}`);
      level = Number(h[1]);
      if (elements(e).some((x) => x.s === "Figure")) fault(e, `a sign in a heading: ${short(e)}`);
    }
    if (e.s === "Figure") {
      if (!e.alt?.trim()) fault(e, "a picture without a description");
      if (!e.attributes?.some((a) => a?.get?.("BBox"))) fault(e, "a picture without its place");
    }
    if (e.s === "L") {
      if (kids.some((k) => !["L", "LI", "Caption"].includes(k.s)))
        fault(e, `a list holds a ${kids.find((k) => k.s !== "LI").s}`);
      const signs = kids.map((li) => /^\s*$/.test(textBefore(li)) && firstPicture(li)?.alt);
      const twice = signs.find((s, i) => s && signs.indexOf(s) !== i);
      if (twice) fault(e, `"${twice}" is said again before every item`);
    }
    if (
      e.s === "LI" &&
      (kids.length !== e.kids.length || kids.some((k) => !/^Lbl$|^LBody$/.test(k.s)))
    )
      fault(e, `an item without label or body: ${short(e)}`);
    if (e.s === "Link" && !e.kids.some((k) => k.annot && k.says))
      fault(e, `a link that does not say where it goes: ${short(e)}`);
  }
  for (const p of pages) {
    if (p.bare) faults.push(`p. ${p.no}: ${p.bare} things neither tagged nor decoration`);
    if (p.lost) faults.push(`p. ${p.no}: ${p.lost} pieces of text outside the tree`);
    if (p.links) faults.push(`p. ${p.no}: ${p.links} links outside the tree`);
    if (p.tabs !== "S") faults.push(`p. ${p.no}: the Tab key does not follow the text`);
  }
  return faults;
}

const firstPicture = (e) => elements(e).find((x) => x.s === "Figure" && x.alt?.length < 20);
/** Text of an item that stands before its first sign. */
function textBefore(e) {
  let out = "";
  const walk = (x) =>
    x.kids.some((k) => {
      if (k.s === "Figure") return true;
      if (isElement(k)) return walk(k);
      out += k.text ?? "";
      return false;
    });
  return walk(e) ? out : "none";
}

const words = (s) =>
  s
    .normalize("NFC")
    .replace(/[“”"‘’']/g, "'")
    .split(/[\s\u2013-\u2015]+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .filter(Boolean);
/** Words that are heard and stand nowhere in `known`: halves of broken words, or two run together. */
export function strangers(said, known) {
  const all = new Set(words(known).map((w) => w.toLowerCase()));
  return words(said).filter((w) => !all.has(w.toLowerCase()));
}
