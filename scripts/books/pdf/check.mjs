// Checks the finished PDF files from the outside, without trusting the build:
//   node scripts/books/pdf/check.mjs [short|full]
// Every word in order, heads, contents and index numbers, links, bookmarks, fonts, language,
// size, the rules of the house (judge.mjs) and, where it was built, the file for the printer.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { blockStrings, pictureSources, plainText } from "../../../src/lib/books/model.ts";
import { META } from "./meta.mjs";
import { PdfFile } from "./pdf-file.mjs";
import { elements, heard, readHeard, strangers, tagFaults } from "./tag-rules.mjs";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const OUT = `${ROOT}.books-out/`;
const LIMIT = 8 * 1024 * 1024;
/** The weakest scans of the book at the size they are set (see SKLAD.md); nothing may fall under it. */
const LEAST_PPI = 195;
const BLEED = 8.504;
const run = (cmd, ...args) => execFileSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28 });
const json = (path) => JSON.parse(readFileSync(path, "utf8"));

/** Letters and signs without white space, dashes and quote shapes: what may not change. */
const bare = (s) =>
  s
    .normalize("NFC")
    .replace(/[“”"]/g, '"')
    .replace(/[‘’']/g, "'")
    .replace(/[\s\u00AD\u2010-\u2015\-\uFFFC]/g, "");

function firstDifference(a, b) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i === a.length && i === b.length ? null : i;
}

const pagesOf = (file) => run("pdftotext", "-raw", file, "-").split("\f").slice(0, -1);
const WITH_FOLIO = ["text", "contents", "index", "credits"];

function check(key) {
  const file = OUT + META[key].file;
  const book = json(`${ROOT}src/data/books/${key}.json`);
  const plates = json(`${ROOT}src/data/books/plates.json`);
  const report = json(`${OUT}${key}.report.json`);
  const starts = json(`${OUT}${key}.pages.json`);
  const text = pagesOf(file);
  const results = [];
  const say = (name, ok, detail = "") => results.push([ok ? "ok  " : "FAIL", name, detail]);

  // Heads and folios: read off the page, then taken away before the words are compared.
  const wrongHeads = [];
  const words = [];
  text.forEach((t, i) => {
    const page = report.pages[i];
    const lines = t.trimEnd().split("\n");
    const folio = String(i + 1);
    if (WITH_FOLIO.includes(page.kind) && lines.pop()?.trim() !== folio) {
      wrongHeads.push(`${folio}: folio`);
    }
    if (page.headText) {
      const chapter = book.chapters.find((c) => c.id === page.chapter);
      const expected =
        (i + 1) % 2 ? (chapter ? (chapter.short ?? chapter.title) : book.title) : book.title;
      if (bare(lines.pop() ?? "") !== bare(expected)) wrongHeads.push(`${folio}: head`);
    }
    words.push(lines.join("\n"));
  });
  say("page count", text.length === report.pages.length, `${text.length}`);
  say("heads and folios", !wrongHeads.length, wrongHeads.slice(0, 5).join(", "));

  // Words: the disclaimer with the imprint, front, parts, chapters with their plates, back.
  const kinds = new Set(["text", "plate", "part", "notice"]);
  const pdf = words.filter((_, i) => kinds.has(report.pages[i].kind)).join("\n");
  const notice = book.back.flatMap((b) => (b.kind === "p" ? [b.text] : []));
  const inOrder = (blocks) =>
    blocks.flatMap((b) => {
      if (b.kind === "practice") {
        return [b.title, b.when ?? "", ...inOrder(b.blocks), ...inOrder(b.links)];
      }
      // Under a picture: the author's caption, then our line about the permission.
      if (b.kind === "figure") return [b.caption ?? "", b.credit ?? ""];
      if (b.kind !== "list" || b.role !== "steps") return blockStrings(b);
      const from = (b.start ?? 1) - 1;
      const items = b.items.flatMap((it, n) => [
        `${from + n + 1}`,
        it.head ?? "",
        it.text,
        it.note ?? "",
      ]);
      return [b.title ?? "", ...items];
    });
  // A heading at the end of the front matter that names what follows stands on the part page.
  const carried = report.named.carried ?? [];
  const front = inOrder(book.front);
  if (carried.length) front.splice(front.length - carried.length, carried.length);
  const expected = [...notice, ...book.imprint, ...front];
  let part = 0;
  for (const c of book.chapters) {
    if (c.part !== null && c.part !== part) {
      part = c.part;
      const p = book.parts[part - 1];
      const before = part === 1 ? carried : [];
      expected.push(...before, `Part ${["", "One", "Two"][part]}`, p.title, p.intro ?? "");
      if (p.picture) expected.push(p.credit ?? "");
    }
    if (c.number) expected.push(`Chapter ${c.number}`);
    expected.push(c.title);
    if (key === "short" && c.plate) {
      const shown = plates[c.plate]?.blocks ?? [];
      // The titles of lists on a plate are set in capitals.
      const set = shown.map((b) =>
        b.kind === "list" && b.title ? { ...b, title: b.title.toUpperCase() } : b,
      );
      expected.push(...inOrder(set));
    }
    expected.push(...inOrder(c.blocks));
  }
  const a = bare(expected.map(plainText).join(" "));
  const b = bare(pdf);
  const at = firstDifference(a, b);
  say(
    "every word in order",
    at === null,
    at === null
      ? `${a.length} signs`
      : `at ${at}: model "${a.slice(at - 30, at + 40)}" pdf "${b.slice(at - 30, at + 40)}"`,
  );
  if (at !== null) {
    const order = (s) => s.split("").sort().join("");
    say("same signs in any order", order(a) === order(b), `${a.length} and ${b.length}`);
  }

  // The same words again as a voice gets them: from the tag tree, not from the page.
  const voice = readHeard(new PdfFile(readFileSync(file)));
  const all = elements(voice.tree);
  // A block is heard apart from its neighbours; a run inside a line is not.
  const said = (e) => {
    const inside = e.kids.map((k) =>
      k.s ? said(k) : kinds.has(report.pages[k.no - 1]?.kind) ? (k.text ?? "") : "",
    );
    return /^(P|H\d|LI|Caption|Lbl)$/.test(e.s) ? ` ${inside.join("")} ` : inside.join("");
  };
  const spoken = said(voice.tree);
  const model = expected.map(plainText).join(" ");
  // What the page sets between a name and its text is no word of the model.
  const odd = strangers(spoken, model);
  const astray = firstDifference(bare(model), bare(spoken));
  say(
    "every word heard whole and in order",
    astray === null && !odd.length,
    `${odd.length} broken words ${odd.slice(0, 6).join(", ")}${astray === null ? "" : `; order differs at ${astray}: "${bare(spoken).slice(astray - 20, astray + 30)}"`}`,
  );
  const tagged = tagFaults(voice);
  say(
    "tags: headings, lists, pictures, links, decoration",
    !tagged.length,
    `${all.length} tags, ${tagged.length} faults ${tagged.slice(0, 4).join(" | ")}`,
  );
  const everyBlock = [
    ...book.front,
    ...book.chapters.flatMap((c) => c.blocks),
    ...book.back,
  ].flatMap((b) => (b.kind === "practice" ? [b, ...b.blocks] : [b]));
  const numbers = everyBlock
    .filter((b) => b.role === "steps")
    .flatMap((b) => b.items.map((_, i) => String((b.start ?? 1) + i)));
  const labels = all.filter((e) => e.s === "Lbl").map((e) => heard(e).trim());
  say(
    "steps have their numbers",
    numbers.join() === labels.join(),
    `${labels.length} of ${numbers.length}`,
  );
  const names = everyBlock
    .filter((b) => b.kind === "idea" || (b.role === "questions" && b.title))
    .map((b) => bare(plainText(b.title)));
  const headings = all.filter((e) => /^H\d$/.test(e.s)).map((e) => bare(heard(e)));
  const spare = [...headings];
  const missed = names.filter((n) => {
    const i = spare.indexOf(n);
    if (i >= 0) spare.splice(i, 1);
    return i < 0;
  });
  say(
    "exercises and key ideas are headings",
    !missed.length,
    `${names.length - missed.length} of ${names.length}, ${headings.length} headings`,
  );
  const alts = [
    ...everyBlock.filter((b) => b.kind === "figure").map((b) => b.alt),
    ...book.parts.flatMap((p) => (p.picture ? [p.picture.alt] : [])),
  ];
  const told = new Set(all.filter((e) => e.s === "Figure").map((e) => e.alt));
  say(
    "every picture has the description of the model",
    alts.every((t) => told.has(t)),
    `${alts.filter((t) => told.has(t)).length} of ${alts.length}`,
  );

  // Contents: the printed number, the page it names and the title found there.
  const contents = bare(
    report.pages.flatMap((p, i) => (p.kind === "contents" ? [words[i]] : [])).join("\n"),
  );
  const wrong = book.chapters.filter((c) => {
    const page = starts[c.id];
    return (
      !contents.includes(bare(c.title) + page) || !bare(text[page - 1]).includes(bare(c.title))
    );
  });
  say(
    "contents numbers",
    !wrong.length,
    `${book.chapters.length} chapters ${wrong.map((c) => c.id)}`,
  );
  const lands = (e) => e.page && bare(text[e.page - 1]).includes(bare(e.label).slice(0, 40));
  const second = report.named.contents;
  const lostSecond = second.filter((e) => !contents.includes(bare(e.label) + e.page) || !lands(e));
  say(
    "contents, second level",
    !lostSecond.length,
    `${second.length} headings ${lostSecond.map((e) => e.label).slice(0, 3)}`,
  );
  for (const [name, kind] of [
    ["exercises", "index"],
    ["credits", "credits"],
  ]) {
    const list = report.named[name];
    if (!list.length) continue;
    // A few credits may stand under the index, on its last page.
    const holds = (p) => p.kind === kind || (kind === "credits" && p.credits);
    const lines = report.pages.flatMap((p, i) => (holds(p) ? [words[i]] : [])).join("\n");
    const printed = bare(lines);
    // A credit names its page first; an index line names it last.
    const there = (e) =>
      printed.includes(kind === "credits" ? e.page + bare(e.label) : bare(e.label));
    // The number is looked for with the white space kept: the next entry may open with a figure.
    const numbered = (e) => kind === "credits" || new RegExp(`(^|\\D)${e.page}(\\D|$)`).test(lines);
    // An exercise is named by its topic; on the page the index gives stand the words of the
    // exercise itself.
    const found = (e) => bare(text[e.page - 1]).includes(bare(e.probe));
    const lost = list.filter(
      (e) => !e.page || !there(e) || !numbered(e) || (kind === "index" && !found(e)),
    );
    say(
      kind === "index" ? "index of exercises" : "picture credits",
      !lost.length,
      `${list.length} entries ${lost.map((e) => e.label).slice(0, 3)}`,
    );
  }

  // The credits are the lines of the model, in the order of the book.
  const sources = pictureSources(book);
  say(
    "picture credits are those of the model",
    report.named.credits.map((e) => e.label).join("|") === sources.join("|"),
    `${sources.length} lines`,
  );
  // Every warning of the model stands whole on one page, framed, under the advice it belongs to.
  const warned = everyBlock.filter((b) => b.kind === "idea" && b.tone === "warning");
  const framed = report.pages.flatMap((p) => p.frames ?? []);
  const titles = warned.filter((b) => text.some((t) => bare(t).includes(bare(plainText(b.title)))));
  say(
    "warnings framed and whole",
    framed.length === warned.length &&
      titles.length === warned.length &&
      !framed.some((f) => f.first),
    `${warned.length} in the model, ${framed.length} frames, ${framed.filter((f) => f.first).length} parted from the advice above`,
  );
  const raw = readFileSync(file, "latin1");
  const dests = run("pdfinfo", "-dests", file).split("\n");
  const pageOfDest = (id) => {
    const line = dests.find((l) => l.includes(`"${id}"`));
    return line ? Number(line.trim().split(/\s+/)[0]) : 0;
  };
  const inner = new Set([...raw.matchAll(/\/Dest \/([^\s/>\]]+)/g)].map((m) => m[1]));
  const targets = [
    ...book.chapters.map((c) => [c.id, starts[c.id]]),
    ...book.parts.map((_, i) => [`part-${i + 1}`, starts[`part-${i + 1}`]]),
    ...["exercises", "picture-credits"].filter((id) => starts[id]).map((id) => [id, starts[id]]),
    ...[...second, ...report.named.exercises, ...report.named.credits].map((e) => [
      e.anchor,
      e.page,
    ]),
  ];
  const unlinked = targets.filter(([id]) => !inner.has(id)).map(([id]) => id);
  const off = targets.filter(([id, page]) => pageOfDest(id) !== page).map(([id]) => id);
  say(
    "inner links land on their page",
    !unlinked.length && !off.length,
    `${targets.length} targets; not linked: ${unlinked.slice(0, 5)}; off: ${off.slice(0, 5)}`,
  );

  const links = run("pdfinfo", "-url", file)
    .split("\n")
    .slice(1)
    .map((l) => l.trim().split(/\s+/))
    .filter((l) => l.length >= 3)
    .map(([page, , url]) => ({ page: Number(page), url }));
  const urls = links.map((l) => l.url);
  const other = key === "short" ? json(`${OUT}full.pages.json`) : null;
  const deep = urls.filter((u) => u.includes("#page="));
  const good = deep.every((u) => Object.values(other ?? {}).includes(Number(u.split("#page=")[1])));
  say(
    "outside links",
    good,
    `${urls.length} links, ${new Set(urls).size} different, ${deep.length} to a page of the other book`,
  );
  // Every address of the author that is printed can be clicked, and no pointer is empty.
  const body = text.join("\n");
  const count = (re) => (body.match(re) ?? []).length;
  const mails = count(/hello@kamiljan\.com/g);
  const sites = count(/kamiljan\.com(?:\/#beyond)?(?![\w.@])/g) - mails;
  const mailLinks = urls.filter((u) => u.startsWith("mailto:")).length;
  const siteLinks = urls.filter((u) => /^https:\/\/kamiljan\.com\/?(#beyond)?$/.test(u)).length;
  say(
    "addresses can be clicked",
    mailLinks >= mails && siteLinks >= sites,
    `${mails} e-mail addresses, ${mailLinks} links; ${sites} site addresses, ${siteLinks} links`,
  );
  const pointers = text.flatMap((t, i) =>
    /\bclick here\b|\bLearn more\b(?! about)|\bWatch “/.test(t) &&
    !links.some((l) => l.page === i + 1)
      ? [i + 1]
      : [],
  );
  say("no pointer without a link", !pointers.length, `pages ${pointers.join(", ") || "none"}`);

  const fonts = run("pdffonts", file).split("\n").slice(2).filter(Boolean);
  const loosened = fonts.filter((l) => !/ yes yes yes /.test(l) || /Type 3/.test(l));
  say(
    "fonts embedded, none as drawings",
    !loosened.length,
    `${fonts.length} fonts ${loosened.join("; ")}`,
  );
  const info = run("pdfinfo", file);
  say(
    "tagged, language, title, bookmarks, page labels",
    /Tagged:\s+yes/.test(info) &&
      /\/Lang \(en/.test(raw) &&
      /DisplayDocTitle true/.test(raw) &&
      /\/Outlines/.test(raw) &&
      /\/PageLabels/.test(raw),
    /Title:\s+(.*)/.exec(info)[1],
  );
  say(
    "bookmarks",
    /\/Outlines/.test(raw),
    `${(raw.match(/\/Type \/Outlines[\s\S]{0,60}/) ?? [""])[0].replace(/\s+/g, " ")}`,
  );
  const images = run("pdfimages", "-list", file)
    .split("\n")
    .slice(2)
    .filter(Boolean)
    .map((l) => Number(l.trim().split(/\s+/)[12]));
  say(
    `pictures at ${LEAST_PPI} dots per inch or more`,
    images.every((x) => x >= LEAST_PPI),
    `${images.length} pictures, least ${Math.min(...images, Infinity)}, under 300: ${images.filter((x) => x < 299).length}`,
  );
  const size = statSync(file).size;
  say("under 8 MB", size < LIMIT, `${(size / 1024 / 1024).toFixed(2)} MB`);

  // The rules of the house, measured while the pages were set (judge.mjs).
  const s = report.summary;
  say(
    "rules of the house",
    !report.faults.length,
    report.faults.length
      ? report.faults.slice(0, 4).join(" | ")
      : `word spaces ${s.setSpaces.join("-")} em (natural ${s.naturalSpace}), least page ${s.leastFill}, longest panel ${s.longestPanel} pages, spiral closes ${s.chaptersClosedBySpiral}`,
  );

  // The file for the printer, when it was built: same pages, 3 mm more on every side.
  const print = file.replace(".pdf", "-print.pdf");
  if (existsSync(print) && statSync(print).mtimeMs >= statSync(file).mtimeMs - 600000) {
    const inside = pagesOf(print);
    const same = inside.filter((t, i) => i > 0 && bare(t) !== bare(text[i])).length;
    const boxes = run("pdfinfo", "-box", "-f", "1", "-l", String(inside.length), print);
    const media = [...boxes.matchAll(/MediaBox:\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/g)];
    const trim = [...boxes.matchAll(/TrimBox:\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/g)];
    const right = trim.filter((t, i) => {
      const [m] = [media[i]];
      return (
        Math.abs(Number(t[1]) - BLEED) < 0.01 &&
        Math.abs(Number(m[3]) - Number(t[3]) - BLEED) < 0.01 &&
        Math.abs(Number(m[4]) - Number(t[4]) - BLEED) < 0.01 &&
        Math.abs(Number(m[3]) - 437) < 0.1 &&
        Number(m[4]) === 612
      );
    }).length;
    const cover = run("pdfinfo", print.replace(".pdf", "-cover.pdf"));
    const printFonts = run("pdffonts", print).split("\n").slice(2).filter(Boolean);
    say(
      "print file: same pages, 3 mm bleed, cover apart",
      inside.length === text.length &&
        !same &&
        right === inside.length &&
        /Pages:\s+1\b/.test(cover) &&
        printFonts.every((l) => / yes yes yes /.test(l)),
      `${inside.length} pages, ${same} differ in words, ${right} with trim box 420 x 595.3 pt in a sheet of 437 x 612 pt`,
    );
  } else say("print file", true, "not built (node scripts/books/pdf/build.mjs --print)");

  console.log(`\n${key}: ${file}`);
  for (const r of results) console.log(`  ${r.join("  ")}`);
  return results.every((r) => r[0] !== "FAIL");
}

const wanted = process.argv.slice(2);
const fine = (wanted.length ? wanted : ["short", "full"]).map(check);
process.exit(fine.every(Boolean) ? 0 : 1);
