// Runs inside the page. Puts the whole book together: display pages, text pages, contents,
// the index of exercises, the picture credits, heads and numbers.
(() => {
  const C = window.Compose;
  const { PAGE, ST, ornament, MM, textPages, lineHtml, linePart, flow, layPage } = C;
  const T = window.Typeset;
  const WORDS = ["", "One", "Two", "Three", "Four"];
  const NIGHT = { family: "Cormorant Garamond", weight: 600, bold: 700 };
  const DISPLAY = {
    edition: { ...NIGHT, size: 21, lh: 26, italic: true, weight: 500, cls: "d-edition" },
    half: { ...NIGHT, size: 25, lh: 31, cls: "d-half" },
    title: { ...NIGHT, size: 43, lh: 48, cls: "d-title" },
    author: { ...NIGHT, size: 25, lh: 30, cls: "d-author" },
    part: { ...NIGHT, size: 48, lh: 52, cls: "d-cream" },
    over: { ...NIGHT, size: 21, lh: 26, italic: true, weight: 500, cls: "d-gold" },
    chapter: { ...NIGHT, size: 37, lh: 40, cls: "d-cream" },
    chapterSmall: { ...NIGHT, size: 31, lh: 34, cls: "d-cream" },
    // Light type on the night ground is set in the medium cut: thin serifs fill in on paper.
    plateText: { family: "Literata", size: 13.4, lh: 20, weight: 500, cls: "d-words" },
    plateCaps: { ...NIGHT, size: 13.5, lh: 20, weight: 600, track: 1.5, cls: "d-gold d-caps" },
    plateItem: { family: "Literata", size: 13.4, lh: 19, weight: 500, bold: 600, cls: "d-words" },
    contents: { ...NIGHT, size: 37, lh: 42, cls: "d-title" },
  };
  const plain = (s) =>
    T.parseInline(s)
      .filter((c) => !c.mark)
      .map((c) => c.ch)
      .join("")
      .trim();

  /** Centred (or left) lines at y; returns html and the next y. */
  function set(text, st, y, o = {}) {
    const x = o.x ?? PAGE.x;
    const w = o.w ?? PAGE.w - 2 * PAGE.x;
    // `hang`: the turned lines of an item stand in by this much; the first line has the full width.
    const hang = o.hang || 0;
    const lines = T.breakLines(text, st, {
      align: "center",
      balance: true,
      ...o,
      width: w - hang,
      indent: -hang,
    });
    const tag = o.tag || "p";
    const inner = lines
      .map((l, i) => lineHtml(linePart(l, st, null, x + hang, w - hang), y + i * st.lh))
      .join("");
    return {
      html: `<${tag}${o.attrs || ""}>${inner}</${tag}>`,
      y: y + lines.length * st.lh,
      n: lines.length,
    };
  }
  /** Several texts one under another. */
  function column(y, items) {
    let html = "";
    for (const it of items) {
      if (it.gap) y += it.gap;
      if (it.raw)
        html += `<span class="sig" aria-hidden="true" style="left:${it.x}px;top:${y}px">${it.raw}</span>`;
      if (it.raw && it.h) y += it.h;
      if (it.text) {
        const r = set(it.text, it.st, y, it);
        html += r.html;
        y = r.y;
      }
    }
    return { html, y };
  }
  const orn = (name) => {
    const o = ornament(name);
    return { raw: o.raw, x: (PAGE.w - o.w) / 2, h: o.h };
  };

  /** A quiet sky for pages whose drawing does not exist yet. */
  function sky(seed, rings, quiet = null) {
    let s = seed;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    let out = "";
    for (let i = 0; i < 46; i++) {
      const r = (0.12 + rnd() * 0.32).toFixed(2);
      const [x, y] = [rnd() * 154, rnd() * 216];
      // No star behind the type.
      if (quiet && x > 30 && x < 124 && y > quiet[0] && y < quiet[1]) continue;
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#e2b25b" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"/>`;
    }
    for (let i = 0; i < rings; i++) {
      out += `<circle cx="77" cy="66" r="${8 + i * 5.5}" fill="none" stroke="#e2b25b" stroke-width=".22" opacity="${(0.75 - i * 0.075).toFixed(2)}"/>`;
    }
    return `<svg class="art" viewBox="0 0 154 216" aria-hidden="true">${out}</svg>`;
  }
  const art = (url, seed, rings = 8) =>
    url ? `<img class="art" src="${url}" alt="" aria-hidden="true">` : sky(seed, rings, [118, 206]);

  /** No word of a plate ends nearer to the foot of the page than this (18 mm). */
  const FLOOR = (210 - 18) * MM;
  /**
   * "Chapter N" stands over the title alone at one height, and over words of the plate at
   * another; where the words would otherwise not fit, it stands 4 mm higher, right under
   * the stage of the drawing.
   */
  const HEAD = { words: 124.5 * MM, high: 120.5 * MM, alone: 134 * MM };
  /** The second night page of an opener. */
  const SECOND = [36 * MM, FLOOR];

  const wordsIn = (blocks) =>
    blocks
      .flatMap((b) =>
        b.kind === "list"
          ? [b.title, ...b.items.flatMap((i) => [i.head, i.text, i.note])]
          : [b.text, b.title, b.q, b.a].flat(),
      )
      .filter(Boolean)
      .join(" ")
      .split(/\s+/)
      .filter(Boolean).length;

  /**
   * The words of a plate, in cream on the night ground, at `k` of their full size. Two forms
   * only: lines one under another in the middle (text, and lists of five items or fewer), and
   * two columns set from the left (longer lists). Titles of lists are small gold capitals.
   */
  function plateWords(blocks, y0, k) {
    const x0 = PAGE.x;
    const full = PAGE.body;
    // Where the words are many, the lines stand closer; the type never falls under 10 pt.
    const big = Math.max(1, k);
    const text = { ...DISPLAY.plateText, size: 13.4 * big, lh: 20 * k };
    const item = { ...DISPLAY.plateItem, size: 13.4 * big, lh: 19 * k };
    const caps = { ...DISPLAY.plateCaps, size: 13.5 * big, lh: 20 * k };
    const gutter = 22;
    const colW = (full - gutter) / 2;
    let y = y0;
    let html = "";
    // The smallest type of the plate, and the smallest in the regular cut (for the printer's rule).
    const least = { size: 99, light: 99 };
    const put = (t, st, at, o = {}) => {
      least.size = Math.min(least.size, st.size);
      if ((st.weight || 400) < 500 && !/\*\*/.test(t)) least.light = Math.min(least.light, st.size);
      const r = set(t, st, at, o);
      html += r.html;
      return r.y;
    };
    const wide = (t, strong) => T.textWidth(t || "", item, false, strong);
    /** Name and text of an item stand on one line where the line has room for both. */
    const oneLine = (it, w) => wide(it.head, true) + wide(it.text, false) + 8 < w;
    const linesOf = (it, w, apart = false) => {
      if (!it.head) return [it.text, it.note].filter(Boolean);
      const first =
        !apart && oneLine(it, w) ? [`**${it.head}** ${it.text}`] : [`**${it.head}**`, it.text];
      return [...first, it.note].filter(Boolean);
    };
    /** One pattern for a list: where one name cannot share its line, every name stands over its text. */
    const apartIn = (list, w) => list.some((it) => it.head && it.text && !oneLine(it, w));
    /** In a column from the left, a turned line hangs in, and the items stand apart. */
    const HANG = 12;
    const APART = 7;
    // Set in capitals and measured in capitals: measured in small letters, the line stood
    // off the middle of the page.
    const shout = (t) => (/\[\[/.test(t) ? t : t.toUpperCase());
    const title = (b, at) =>
      b.title ? put(shout(b.title), caps, at, { x: x0, w: full, balance: false }) + 5 * k : at;
    /** Items one under another; `first` = the number the first step carries. */
    const items = (b, some, first, x, w, at, align) => {
      const steps = b.role === "steps";
      const apart = apartIn(b.items, w);
      const hang = align === "left" ? HANG : 0;
      let cy = at;
      some.forEach((it, i) => {
        html += "<li>";
        const own = steps ? { ...it, head: `${first + i + 1} ${it.head || ""}`.trim() } : it;
        const said = linesOf(own, w, apart);
        said.forEach((t, n) => {
          // What stands under the name of an item hangs in as a turned line does.
          const o = n && hang ? { x: x + hang, w: w - hang } : { x, w, hang };
          cy = put(t, item, cy, { ...o, align, balance: align === "center" });
        });
        html += "</li>";
        // A name with its text under it needs more air than a line of its own.
        cy += (b.items.length <= 5 ? (said.length > 1 ? 9 : 5) : APART) * k;
      });
      return cy;
    };
    /** Lines an item takes in a column from the left. */
    const linesIn = (it, w) =>
      linesOf(it, w, apartIn([it], w)).reduce(
        (n, t, i) =>
          n +
          T.breakLines(t, item, { width: w - HANG, indent: i ? 0 : -HANG, align: "left" }).length,
        0,
      );
    blocks.forEach((b, i) => {
      if (b.kind !== "list") {
        for (const t of [b.title, b.text, b.q, b.a].flat().filter(Boolean)) {
          y += (blocks[i - 1]?.kind === "p" ? 3 : i ? 12 : 0) * k;
          y = put(t, text, y, { x: x0 + 6, w: full - 12, whole: true });
        }
        return;
      }
      y += (i ? 15 : 0) * k;
      y = title(b, y);
      html += b.role === "steps" ? "<ol>" : "<ul>";
      if (b.items.length <= 5) y = items(b, b.items, 0, x0, full, y, "center");
      else {
        // Two columns from the left; the pair stands in the middle of the page as one block.
        // The columns end at about the same height: the cut falls where the lines, not the
        // items, are halved, and the first column is never the shorter one.
        const tall = b.items.map((it) => linesIn(it, colW) * item.lh + APART * k);
        const whole = tall.reduce((a, c) => a + c, 0);
        let half = 1;
        let above = tall[0];
        while (half < b.items.length - 1 && above < whole / 2) above += tall[half++];
        const sides = [b.items.slice(0, half), b.items.slice(half)];
        const [wl, wr] = sides.map((side) =>
          Math.max(
            ...side.flatMap((it) =>
              linesOf(it, colW).flatMap((t, n) =>
                T.breakLines(t, item, {
                  width: colW - HANG,
                  indent: n ? 0 : -HANG,
                  align: "left",
                }).map((l, i) => l.nat + (n || i ? HANG : 0)),
              ),
            ),
          ),
        );
        const from = x0 + (full - (wl + gutter + wr)) / 2;
        const left = items(b, sides[0], 0, from, colW, y, "left");
        const right = items(b, sides[1], half, from + wl + gutter, colW, y, "left");
        y = Math.max(left, right);
      }
      html += b.role === "steps" ? "</ol>" : "</ul>";
    });
    return { html, y, least };
  }

  /** The largest size at which the words end above `floor`; null when none does. */
  function fitWords(blocks, y0, floor, largest = 1, least = 0.9) {
    for (let k = largest; k >= least - 0.001; k -= 0.01) {
      const r = plateWords(blocks, y0, k);
      if (r.y <= floor) return { ...r, k };
    }
    return null;
  }

  /**
   * The opening of a chapter: drawing, number, title and the words of its plate. One opener
   * for every chapter of both books. Words that do not fit, or that would crowd the page
   * (more than about sixty), go on to a second night page; a line that announces a list
   * ("... on many levels:") goes with its list.
   */
  function chapterPages(ch, plate) {
    const words = plate.words;
    // One size for titles; the smaller one only where a title would not stand in one line.
    const oneLine = T.textWidth(ch.title, DISPLAY.chapter, false, false) <= PAGE.body;
    const titleSt = oneLine ? DISPLAY.chapter : DISPLAY.chapterSmall;
    const tag = ch.part === null ? "h1" : "h2";
    const head = (y) =>
      column(y, [
        ...(ch.number === null ? [] : [{ text: `Chapter ${ch.number}`, st: DISPLAY.over }]),
        {
          gap: ch.number === null ? 0 : 6,
          text: ch.title,
          st: titleSt,
          tag,
          attrs: ` id="${ch.id}"`,
        },
      ]);
    const page = { kind: "plate", night: true, chapter: ch.id };
    const drawing = art(plate.url, ch.id.length * 7919 + 11);
    if (!words.length) {
      const top = head(HEAD.alone);
      return [{ ...page, html: drawing + top.html, foot: top.y, words: 0 }];
    }
    // How many blocks stay on the first page, with the title at height `at`.
    const place = (at) => {
      const top = head(at);
      for (let here = words.length; here >= 0; here--) {
        const first = words.slice(0, here);
        const announces = first.at(-1)?.kind === "p" && /:\s*$/.test(first.at(-1).text);
        if (here < words.length && announces) continue;
        if (wordsIn(first) > 64) continue;
        // A second page is a full one: never a line or two that were left over.
        if (here && here < words.length && wordsIn(words.slice(here)) < 30) continue;
        const fit = here ? fitWords(first, top.y + 9, FLOOR) : { html: "", y: top.y, k: 1 };
        if (fit) return { top, here, fit };
      }
      throw new Error(`No place for the title of ${ch.id}`);
    };
    const low = place(HEAD.words);
    const high = place(HEAD.high);
    const { top, here, fit } = high.here > low.here ? high : low;
    const pages = [
      {
        ...page,
        html: drawing + top.html + fit.html,
        foot: fit.y,
        scale: fit.k,
        least: fit.least,
        words: wordsIn(words.slice(0, here)),
      },
    ];
    if (here < words.length) {
      const rest = words.slice(here);
      // On a page of their own the words are set as large as reading text, if they are few.
      const more = fitWords(rest, SECOND[0], SECOND[1] - 60, 1.22, 0.9);
      if (!more) throw new Error(`The words of plate ${ch.plate} need a third page`);
      // The type sits a little above the middle of the page.
      const down = SECOND[0] + Math.max(0, (SECOND[1] - more.y) * 0.44);
      const laid = plateWords(rest, down, more.k);
      const star = column(down - 40, [orn("break")]);
      pages.push({
        ...page,
        second: true,
        html: sky(ch.id.length * 311 + 7, 0, [20, 205]) + star.html + laid.html,
        foot: laid.y,
        scale: more.k,
        least: laid.least,
        words: wordsIn(rest),
      });
    }
    return pages;
  }

  /**
   * A sign is spoken once and only where it says something: not beside words that say the
   * same ("Reflection", "Think Critically"), and not again before every question of a set.
   */
  function hush(blocks) {
    const quiet = (t) => t?.replace(/\[\[(\w+)\]\]/g, "[[$1~]]");
    const same = (t) => /\b(reflect|think)/i.test(plain(t));
    const think = (t) => t?.replace(/\[\[think\]\]/g, "[[think~]]");
    blocks.forEach((b, i) => {
      if (b.kind === "practice") hush(b.blocks);
      if (b.kind !== "list") return;
      if (b.title && same(b.title)) b.title = think(b.title);
      const labelled = Boolean(b.title) || blocks[i - 1]?.kind === "h";
      b.items.forEach((it, k) => {
        if (it.head) it.head = quiet(it.head);
        const asks = b.role === "questions" && (labelled || k > 0);
        const names = it.text.length < 60 && same(it.text);
        if (asks || names) it.text = it.text.replace(/^\[\[think\]\]/, "[[think~]]");
        // In a list of names the sign stands after the name, as it does in the headings of steps.
        if (names && b.role !== "questions" && !it.head)
          it.text = it.text.replace(/^(\[\[think~\]\])\s*(.+)$/, "$2 $1");
      });
    });
  }

  /**
   * Levels of headings without a gap: every heading one level under the last one that stands
   * above it. The size on the page belongs to the line, not to the level.
   */
  function steadyLevels(html) {
    const above = [];
    return html.replace(/<(\/?)h([1-6])(?=[\s>])/g, (_, end, level) => {
      if (end) return `</h${above.length}`;
      while (above.length && above.at(-1) >= Number(level)) above.pop();
      above.push(Number(level));
      return `<h${above.length}`;
    });
  }

  /** Deep copy of the book with a name on every place the contents and the index point to. */
  function named(source, matter) {
    const book = JSON.parse(JSON.stringify(source));
    for (const blocks of [book.front, ...book.chapters.map((c) => c.blocks), book.back])
      hush(blocks);
    let n = 0;
    const id = (kind) => `${kind}-${++n}`;
    const contents = { front: [], chapters: {} };
    const figures = [];
    // The contents: the headings that every form of the book lists (matter.ts).
    const place = (blocks, places, list) =>
      places.forEach((p) => {
        const b = blocks[p.block];
        b.anchor ??= id("h");
        if (b.kind === "list") b.top = true;
        list.push({ label: p.title, anchor: b.anchor });
      });
    place(book.front, matter.front, contents.front);
    for (const ch of book.chapters) {
      const own = matter.chapters[ch.id] ?? [];
      if (own.length) place(ch.blocks, own, (contents.chapters[ch.id] = []));
    }
    for (const blocks of [book.front, ...book.chapters.map((c) => c.blocks), book.back])
      for (const b of blocks)
        if (b.kind === "figure" && (b.caption || b.source)) {
          b.anchor = id("f");
          figures.push({ block: b, anchor: b.anchor });
        }
    // The exercises: topic and kind from the same module; `probe` = words of the place itself,
    // by which check.mjs finds it on the page the index names.
    const exercises = matter.exercises.map((g) => {
      const chapter = book.chapters.find((c) => c.id === g.id);
      const items = g.items.map((e) => {
        const b = chapter.blocks[e.block];
        const at = e.item === undefined ? b : b.items[e.item];
        at.anchor ??= id("x");
        const own = e.item === undefined && b.kind === "list" ? b.items[0] : at;
        const probe = plain(own.head || own.text || own.title).slice(0, 40);
        return { label: e.title, kind: e.kind, anchor: at.anchor, probe };
      });
      return { chapter, items };
    });
    return { book, contents, exercises, figures };
  }

  function build(data) {
    const { plates, figures, meta, otherPages, mode } = data;
    const { book, contents: toc, exercises, figures: pictures } = named(data.book, data.matter);
    const bookTitle = book.title;
    const pages = [];
    const missing = { plates: [], figures: [] };
    const ctx = {
      figure: (id) => {
        if (!figures[id]) missing.figures.push(id);
        return figures[id] || null;
      },
      target: (b) => (b.to && otherPages[b.to] ? `${b.href}#page=${otherPages[b.to]}` : b.href),
      // BOOK_ROWS=<chapter id>: the rows of that chapter with their pens, for the typesetter.
      watch: data.watch,
    };
    const plateOf = (id) => {
      const p = plates[id] || {};
      if (!p.url) missing.plates.push(id);
      return p;
    };

    // The cover: its art, and over it the letters where scripts/books/cover/build.py put them. In
    // the print file it is a file of its own, and the first leaf of the book is a quiet page of paper.
    const line = (t) => {
      const look = [
        `left:${t.left}mm`,
        `top:${t.middle}mm`,
        `font-size:${t.size}mm`,
        `letter-spacing:${t.track}em`,
        `color:${t.color}`,
        t.italic ? "font-style:italic" : "",
      ];
      return `<p style="${look.filter(Boolean).join(";")}">${T.esc(t.text)}</p>`;
    };
    const cover = {
      kind: "cover",
      night: true,
      html:
        art(plateOf(meta.cover).url, 4242, 0) +
        `<div class="front">${data.letters.map(line).join("")}</div>`,
    };
    const print = mode === "print";
    pages.push(print ? { kind: "leaf", html: column(92 * MM, [orn("break")]).html } : cover);

    // half title, facing the title
    const half = column(76 * MM, [
      orn("break"),
      { gap: 16, text: bookTitle, st: DISPLAY.half, w: 300, x: PAGE.w / 2 - 150 },
    ]);
    pages.push({ kind: "half", night: true, html: sky(97, 0, [70, 115]) + half.html });
    const title = column(46 * MM, [
      { text: bookTitle, st: DISPLAY.title },
      { gap: 14, text: book.edition, st: { ...DISPLAY.edition, cls: "d-gold-ink" } },
      { gap: 40, ...orn("break") },
      { gap: 40, text: meta.author, st: DISPLAY.author },
    ]);
    const place = column(187 * MM, [{ text: meta.site, st: { ...ST.small, cls: "t-small" } }]);
    pages.push({ kind: "title", html: title.html + place.html });

    // The imprint, and above it the disclaimer in the small type of an imprint page.
    const imprintLines = book.imprint.map((t, i) => ({
      gap: i ? 7 : 0,
      text: t,
      st: ST.small,
      align: "left",
      balance: false,
    }));
    const imprintHigh = column(0, imprintLines).y;
    const imprint = column(PAGE.top + PAGE.height - imprintHigh, imprintLines);
    let notice = "";
    let noticeEnd = 0;
    meta.disclaimer.forEach((t, i) => {
      const rows = C.textRows(t, ST.small, [C.el("p")], { indent: i ? 14 : 0 });
      notice += "<p>";
      rows.forEach((r) => {
        notice += lineHtml(r.parts[0], noticeEnd);
        noticeEnd += r.h;
      });
      notice += "</p>";
    });
    pages.push({
      kind: "notice",
      html: `<div class="block">${notice}</div>${imprint.html}`,
      over: noticeEnd > PAGE.height - imprintHigh - 24,
    });

    // The front matter: every heading opens a page, and so does the letter after the links.
    const front = book.front.map((b, i, all) => {
      const letter = b.kind === "p" && all[i - 1]?.kind === "link" && /,\s*$/.test(b.text);
      // The author's photograph stands small under his own words, on their page.
      if (b.kind === "figure" && b.caption) return { ...b, small: book.key === "short" ? 44 : 86 };
      // Before the parts there is no chapter: these headings stand as high as a part.
      if (b.kind === "h" && b.level === 2) return { ...b, fresh: true, top: true };
      return letter ? { ...b, fresh: true } : b;
    });
    // A heading that only names what follows the front matter stands on the page it names.
    let carried = [];
    const tail = front.findLastIndex((b) => b.kind === "h" && b.level === 2);
    if (tail >= 0 && front.length - tail <= 2 && front.slice(tail + 1).every((b) => b.kind === "p"))
      carried = front.splice(tail);
    toc.front = toc.front.filter((e) => !carried.some((b) => b.anchor === e.anchor));
    const carriedWords = carried.map((b) => b.text);
    if (book.key !== "full") toc.chapters = {};
    // The contents take the pages they need; their numbers are filled in at the end.
    const contentsAt = pages.length;
    const hasSources =
      pictures.some((f) => f.block.source) || book.parts.some((p) => p.source && p.picture);
    const after = [exercises.length && INDEX_TITLE, hasSources && CREDITS_TITLE].filter(Boolean);
    const contentsPages = contents(
      book,
      toc,
      {},
      {},
      after.map((title) => ({ title })),
    ).length;
    for (let i = 0; i < contentsPages; i++) pages.push({ kind: "contents" });

    const text = (blocks, m) => textPages(blocks, ctx, m);
    if (front.length)
      pages.push(...text([{ kind: "star" }, ...front], { head: bookTitle, chapter: "front" }));

    const starts = new Map();
    let part = 0;
    for (const ch of book.chapters) {
      if (ch.part !== null && ch.part !== part) {
        part = ch.part;
        const p = book.parts[part - 1];
        const own = p.picture && ctx.figure(p.picture.id);
        // The author's picture of a part stands with its words on the page after the plate.
        const intro = p.intro && !own ? [{ gap: 16, text: p.intro, st: DISPLAY.plateText }] : [];
        const over = carried.splice(0).map((b, i) => ({
          gap: i ? 2 : 0,
          text: b.text,
          st: i ? { ...DISPLAY.plateText, italic: true } : DISPLAY.over,
          tag: i ? "p" : "h1",
          w: 330,
          x: PAGE.w / 2 - 165,
        }));
        const lead = over.length ? column(99 * MM, over) : { html: "", y: 0 };
        const block = column(over.length ? Math.max(118 * MM, lead.y + 22) : 106 * MM, [
          { text: `Part ${WORDS[part]}`, st: DISPLAY.over },
          { gap: 8, text: p.title, st: DISPLAY.part, tag: "h1", attrs: ` id="part-${part}"` },
          ...intro.map((x) => ({ ...x, w: 330, x: PAGE.w / 2 - 165 })),
        ]);
        starts.set(`part-${part}`, pages.length + 1);
        pages.push({
          kind: "part",
          night: true,
          html: art(plateOf(`part-${part}`).url, part * 31337, 11) + lead.html + block.html,
          foot: block.y,
        });
        if (own) {
          const figure = {
            kind: "figure",
            ...p.picture,
            caption: p.intro,
            credit: p.credit,
            source: p.source,
            anchor: `f-part-${part}`,
          };
          pictures.push({ block: figure, anchor: figure.anchor });
          const rows = flow([figure], ctx);
          const used = rows.reduce((sum, r, k) => sum + r.h + (k ? r.gap : 0), 0);
          const laid = layPage(rows, { last: true, sink: Math.max(0, (PAGE.height - used) * 0.4) });
          pages.push({
            kind: "text",
            display: true,
            plate: true,
            chapter: `part-${part}`,
            body: laid.html,
            fill: laid.fill,
            lines: laid.lines,
            anchors: [figure.anchor],
            last: true,
            afterHead: 99,
          });
        }
      }
      starts.set(ch.id, pages.length + 1);
      if (ch.plate) pages.push(...chapterPages(ch, plateOf(ch.plate)));
      const m = { head: ch.short || ch.title, chapter: ch.id, closes: true };
      // A chapter without a picture opens with its title on the text page.
      const opener = { kind: "opener", text: ch.title, tag: ch.part === null ? "h1" : "h2" };
      const own = text(ch.plate ? ch.blocks : [opener, ...ch.blocks], m);
      if (!ch.plate) {
        own[0].anchor = ch.id;
        own[0].display = true;
      }
      // The pause in the middle of a long catalogue: a night page without words.
      const pause = own.findIndex((p) => p.pause);
      if (pause > 0) {
        const quiet = art(plateOf(ch.plate).rest, ch.id.length * 131 + 5, 0);
        own.splice(pause, 0, {
          kind: "plate",
          night: true,
          rest: true,
          chapter: ch.id,
          html: quiet,
        });
      }
      pages.push(...own);
    }
    pages.push(...text(book.back, { head: bookTitle, chapter: "back" }));

    // Where every named place has landed.
    const where = {};
    pages.forEach((p, i) => (p.anchors || []).forEach((a) => (where[a] = i + 1)));

    // The index of exercises and the picture credits: navigation, made of the author's own
    // headings and captions.
    const more = [];
    const credited = pictures
      .filter((f) => f.block.source)
      .sort((a, b) => where[a.anchor] - where[b.anchor]);
    // A handful of credits may stand under the index: what they need there, title and white included.
    const alone = credited.length ? creditPages(credited, where, bookTitle) : [];
    const below =
      alone.length === 1 && credited.length <= CREDITS_UNDER.most
        ? CREDITS_UNDER.above + alone[0].fill * PAGE.height
        : 0;
    const indexPages = exerciseIndex(exercises, where, bookTitle, below);
    if (indexPages.length) {
      starts.set("exercises", pages.length + 1);
      more.push({ id: "exercises", title: INDEX_TITLE });
      pages.push(...indexPages);
    }
    if (credited.length) {
      more.push({ id: "picture-credits", title: CREDITS_TITLE });
      // A handful of credits stands under the index on its last page, where that page has the
      // room for all of them; a longer list has a page of its own.
      const last = indexPages.at(-1);
      const from = last ? last.foot + CREDITS_UNDER.above : 0;
      const under =
        last && credited.length <= CREDITS_UNDER.most
          ? creditPages(credited, where, bookTitle, from)
          : [];
      if (under.length === 1 && under[0].fill <= 1) {
        starts.set("picture-credits", pages.length);
        Object.assign(last, {
          body: last.body + under[0].body,
          fill: under[0].fill,
          credits: true,
        });
      } else {
        starts.set("picture-credits", pages.length + 1);
        pages.push(...creditPages(credited, where, bookTitle));
      }
    }

    // last page
    const end = column(88 * MM, [
      orn("end"),
      { gap: 18, text: meta.author, st: { ...DISPLAY.author, cls: "d-cream" } },
      { gap: 4, text: meta.site, st: DISPLAY.plateText },
    ]);
    pages.push({ kind: "end", night: true, html: sky(1234, 0, [82, 125]) + end.html });

    const filled = contents(book, toc, Object.fromEntries(starts), where, more);
    if (filled.length !== contentsPages)
      throw new Error(`The contents need ${filled.length} pages, ${contentsPages} were kept free`);
    filled.forEach((p, i) => Object.assign(pages[contentsAt + i], p));

    const sheets = print ? [cover, ...pages] : pages;
    const html = sheets.map((p) => {
      const no = pages.indexOf(p) + 1;
      p.no = no;
      const inside = p.html || `<div class="block">${p.body}</div>`;
      // A picture alone on its page is a display page: the number stays, the head goes.
      const running = p.kind === "text" && !p.display && !p.plate;
      const h = running ? (no % 2 ? p.head : bookTitle) : "";
      p.headText = h;
      const headHtml = h ? `<div class="head" aria-hidden="true">${T.esc(curly(h))}</div>` : "";
      const folio = ["text", "contents", "index", "credits"].includes(p.kind)
        ? `<div class="folio" aria-hidden="true">${no}</div>`
        : "";
      const id = p.anchor ? ` id="${p.anchor}"` : "";
      return `<section class="page ${p.kind}${p.night ? " night" : ""}"${id}><div class="trim">${inside}${headHtml}${folio}</div></section>`;
    });
    document.querySelector("main").innerHTML = steadyLevels(html.join(""));
    const spaces = alignRight();
    return {
      starts: Object.fromEntries(starts),
      watched: ctx.watched,
      where,
      missing,
      spaces,
      // What the contents, the index and the credits name, with the page each one gives.
      named: {
        contents: [...toc.front, ...Object.values(toc.chapters).flat()].map((e) => ({
          label: e.label,
          page: where[e.anchor],
          anchor: e.anchor,
        })),
        exercises: exercises.flatMap((g) =>
          g.items.map((e) => ({
            label: e.label,
            kind: e.kind,
            probe: e.probe,
            page: where[e.anchor],
            anchor: e.anchor,
          })),
        ),
        credits: credited.map((f) => ({
          label: f.block.source,
          page: where[f.anchor],
          anchor: f.anchor,
        })),
        carried: carriedWords,
      },
      pages: pages.map(({ html: _h, body: _b, ...p }) => p),
    };
  }

  /**
   * Justified lines meet the margin exactly: measured once more as Chrome really sets them.
   * Returns the narrowest and the widest word space that results, in em, with their lines.
   */
  function alignRight() {
    const lines = [...document.querySelectorAll(".ln[data-right]")];
    const sheets = [...document.querySelectorAll(".page")];
    const now = lines.map((l) => {
      const range = document.createRange();
      range.selectNodeContents(l);
      const box = range.getBoundingClientRect();
      const block = l.closest(".block").getBoundingClientRect();
      const tail = / $/.test(l.textContent);
      const count = (l.textContent.trimEnd().match(/ /g) || []).length;
      return { right: box.right - block.left, tail, count };
    });
    const natural = T.textWidth(" ", { family: "Literata", size: 13.6 }) / 13.6;
    const out = { natural, narrowest: 9, widest: 0, tight: [], open: [] };
    lines.forEach((l, i) => {
      const { right, tail, count } = now[i];
      const ws = parseFloat(l.style.wordSpacing) || 0;
      const ls = parseFloat(l.style.letterSpacing) || 0;
      const size = parseFloat(getComputedStyle(l).fontSize);
      const space = T.textWidth(" ", { family: "Literata", size });
      const end = tail ? space + ws + ls : 0;
      const miss = Number(l.dataset.right) - (right - end);
      const fixed = count && Math.abs(miss) < 12 ? ws + miss / count : ws;
      if (fixed !== ws) l.style.wordSpacing = `${fixed.toFixed(3)}px`;
      l.removeAttribute("data-right");
      if (!count) return;
      // The space between two words; a hair of letter space (if any) lies on both sides of it.
      const em = (space + fixed + Math.min(ls, 0)) / size;
      const said = () =>
        `${em.toFixed(2)} p. ${sheets.indexOf(l.closest(".page")) + 1}: ${l.textContent.trim().slice(0, 60)}`;
      if (em < natural * 0.78) out.tight.push(said());
      if (em > 0.5) out.open.push(said());
      out.narrowest = Math.min(out.narrowest, em);
      out.widest = Math.max(out.widest, em);
    });
    return { ...out, lines: lines.length };
  }

  const curly = (s) =>
    T.parseInline(s.replace(/([*[\]\\])/g, "\\$1"))
      .map((c) => c.ch)
      .join("");

  /** Lines at fixed places, as the contents and the indexes need them. */
  const put = (t, style, x, w, y, align = "left") =>
    T.breakLines(t, style, { width: w, align })
      .map((line, i) => lineHtml(linePart(line, style, null, x, w), y + i * style.lh))
      .join("");
  /** The names and numbers of a line stand apart on the page; for a voice a space does it. */
  const APART = '<span class="ln t-small" style="left:0;top:0"> </span>';
  const linked = (id, top, height, inner, x = 0, w = PAGE.body) =>
    `<a class="row" href="#${id}" style="left:${x}px;width:${w}px;top:${top.toFixed(1)}px;height:${height}px">${inner}</a>`;
  const figure = (n, x, w, top, cls = "t-num-small") =>
    `<span class="ln ${cls}" style="left:${x}px;top:${top}px;width:${w}px;text-align:right">${n ?? ""}</span>`;
  const hair = (x, w, top) =>
    `<span class="sig" aria-hidden="true" style="left:${x}px;top:${top.toFixed(1)}px"><i class="rule hair" style="width:${w}px"></i></span>`;

  /**
   * Contents: front matter, parts, chapters and, under a chapter, its own headings. Laid out
   * the same way with or without numbers, so the pages it needs are known before the book is
   * set. Returns one object per page.
   */
  function contents(book, toc, starts, where, more = []) {
    const st = { family: "Literata", size: 13.6, lh: 19, cls: "t-body" };
    const sub = { family: "Literata", size: 11.4, lh: 16, cls: "t-small" };
    const chapters = book.chapters;
    // The short book repeats the same two headings in every chapter: one level is its map.
    const deep = book.key === "full";
    const count = chapters.length + more.length + toc.front.length;
    // A book with one level has air between its lines; with two levels the lines stand closer.
    const pitch = deep ? 27 : Math.min(34, Math.max(26, 1010 / count));
    const blocks = [];
    const entry = (label, id, page, n) => {
      const title = T.breakLines(label || "-", st, { width: PAGE.body - 74, align: "left" });
      const high = title.length * st.lh;
      const name = title.map((l, i) => lineHtml(linePart(l, st, null, 34, 300), i * st.lh));
      const no = n == null ? "" : `${figure(n, 0, 20, -1)}${APART}`;
      const inner = `${no}${name.join("")}${APART}${figure(page, PAGE.body - 40, 40, -1)}`;
      return { high, html: (y, under = "") => `<li>${linked(id, y, high, inner)}${under}</li>` };
    };
    const subEntry = (e) => {
      const title = T.breakLines(e.label, sub, { width: PAGE.body - 100, align: "left" });
      const high = title.length * sub.lh;
      const name = title.map((l, i) => lineHtml(linePart(l, sub, null, 34, 300), i * sub.lh));
      const inner = `${name.join("")}${APART}${figure(where[e.anchor], PAGE.body - 40, 40, 0, "t-small")}`;
      return { high, html: (y) => `<li>${linked(e.anchor, y, high, inner)}</li>` };
    };
    const chapterBlock = (c) => {
      const own = entry(c.title, c.id, starts[c.id], c.number);
      const subs = (toc.chapters[c.id] || []).map(subEntry);
      const high = own.high + subs.reduce((sum, s) => sum + s.high + 2, subs.length ? 5 : 0);
      return {
        h: high + pitch - st.lh,
        html: (y) => {
          let under = "";
          let at = y + own.high + 5;
          for (const s of subs) {
            under += s.html(at);
            at += s.high + 2;
          }
          const out = own.html(y, under && `<ul>${under}</ul>`);
          return out + hair(34, PAGE.body - 34, y + high + (pitch - st.lh) / 2 + 0.5);
        },
      };
    };
    const single = (label, id, page) => {
      const own = entry(label, id, page, null);
      return {
        h: own.high + pitch - st.lh,
        html: (y) => own.html(y) + hair(34, PAGE.body - 34, y + own.high + (pitch - st.lh) / 2),
      };
    };
    const firstPart = chapters.findIndex((c) => c.part !== null);
    const outside = (before) =>
      chapters.filter((c, i) => c.part === null && (before ? i < firstPart : i > firstPart));
    toc.front.forEach((e) => blocks.push(single(e.label, e.anchor, where[e.anchor])));
    outside(true).forEach((c) => blocks.push(chapterBlock(c)));
    if (blocks.length) blocks.at(-1).h += 12;
    book.parts.forEach((p, i) => {
      const label = put(`Part ${WORDS[i + 1]}`, ST.label, 0, 200, 0);
      const name = put(p.title, ST.h3, 0, PAGE.body - 40, 22);
      const page = figure(starts[`part-${i + 1}`], PAGE.body - 40, 40, 26);
      blocks.push({
        h: 62,
        part: true,
        // The name of a part stands between two lists, not in one.
        html: (y) =>
          `</ul><p>${linked(`part-${i + 1}`, y, 50, [label, name, page].join(APART))}</p><ul>`,
      });
      chapters.filter((c) => c.part === i + 1).forEach((c) => blocks.push(chapterBlock(c)));
      blocks.at(-1).h += 18;
    });
    outside(false).forEach((c) => blocks.push(chapterBlock(c)));
    more.forEach((m) => blocks.push(single(m.title, m.id, starts[m.id])));

    const pages = [];
    let y = 62;
    let html = `<h1>${put("Contents", DISPLAY.contents, 0, PAGE.body, -8)}</h1><ul>`;
    const close = () => {
      pages.push({ kind: "contents", body: `${html}</ul>`, fill: y / PAGE.height });
      html = "<ul>";
      y = 0;
    };
    blocks.forEach((b, i) => {
      // A part never ends a page; it stands with its first chapter. In a book of one level
      // the second part opens the second page.
      const needs = b.part ? b.h + blocks[i + 1].h : b.h;
      const second = b.part && !deep && !pages.length && blocks.slice(0, i).some((x) => x.part);
      if (y + needs - (pitch - st.lh) > PAGE.height || second) close();
      html += b.html(y);
      y += b.h;
    });
    close();
    return pages;
  }

  const INDEX_TITLE = "Exercises";
  const CREDITS_TITLE = "Picture credits";

  /**
   * The index of exercises: every reflection, practice and set of steps of the book under
   * the title of its chapter, in the order of the book, in two columns. Set as an index is:
   * a turned line hangs in by one em, a little white parts the entries and more of it stands
   * over a chapter name, and a column opens with a chapter name. A chapter stays in one
   * column where it can; one that is longer than its column goes on under its name again.
   */
  const INDEX = { hang: 11.4, entryGap: 3.5, headGap: 14, top: 62, gutter: 24 };
  /**
   * A chapter that the rest of its column cannot hold opens the next column when it has no
   * more lines than `few`, or when less than `white` of the column would stay empty.
   */
  const INDEX_WHOLE = { few: 9, white: 0.4 };
  /**
   * Fewer entries than this on the last page of the index: all its pages then end at the same
   * height, so that no page stands nearly empty. Otherwise only the two columns of the last
   * page are evened out.
   */
  const INDEX_FEW = 12;
  function exerciseIndex(groups, where, bookTitle, below = 0) {
    if (!groups.length) return [];
    const colW = (PAGE.body - INDEX.gutter) / 2;
    const st = { family: "Literata", size: 11.4, lh: 15.5, cls: "t-index" };
    const head = {
      family: "Cormorant Garamond",
      size: 15.5,
      lh: 18,
      weight: 600,
      cls: "t-index-head",
    };
    const inW = colW - 26;
    const safe = (t) => t.replace(/([*[\]\\])/g, "\\$1");
    const headBox = (g, again) => {
      const said = again ? `${safe(g.chapter.title)} *(continued)*` : safe(g.chapter.title);
      const title = T.breakLines(said, head, { width: colW, align: "left" });
      return {
        h: title.length * head.lh + 4,
        gap: INDEX.headGap,
        head: true,
        html: (x, y) =>
          `</ul><h2>${title.map((l, i) => lineHtml(linePart(l, head, null, x, colW), y + i * head.lh)).join("")}</h2><ul>`,
      };
    };
    const entryBox = (e) => {
      // The words that tell one exercise from another stand first, the kind after them.
      const told = e.kind ? `${safe(e.label)} · *${safe(e.kind)}*` : safe(e.label);
      const w = inW - INDEX.hang;
      const label = T.breakLines(told, st, { width: w, indent: -INDEX.hang, align: "left" });
      const high = label.length * st.lh;
      return {
        h: high,
        gap: INDEX.entryGap,
        html: (x, y) => {
          const lines = label.map((l, i) =>
            lineHtml(linePart(l, st, null, INDEX.hang, w), i * st.lh),
          );
          const page = figure(where[e.anchor], colW - 26, 26, 0, "t-index");
          return `<li>${linked(e.anchor, y, high, [lines.join(""), page].join(APART), x, colW)}</li>`;
        },
      };
    };
    const sets = groups.map((g) => ({ g, boxes: [headBox(g), ...g.items.map(entryBox)] }));
    const tallOf = (boxes) => boxes.reduce((sum, b, i) => sum + b.h + (i ? b.gap : 0), 0);
    /** Pours the chapters into columns; `high(n)` = the height of column n. */
    const pour = (high) => {
      const columns = [];
      let cur = null;
      const open = () => {
        cur = { y: 0, room: high(columns.length), placed: [] };
        columns.push(cur);
      };
      const put_ = (b) => {
        if (cur.y) cur.y += b.gap;
        cur.placed.push([b, cur.y]);
        cur.y += b.h;
      };
      open();
      for (const { g, boxes } of sets) {
        const tall = tallOf(boxes);
        const left = cur.room - cur.y;
        // A chapter that the rest of the column cannot hold opens the next one, unless that
        // would leave much of this column white and the chapter is a long one.
        if (cur.y && INDEX.headGap + tall > left) {
          const next = high(columns.length);
          if (tall <= next && (boxes.length <= INDEX_WHOLE.few || left < INDEX_WHOLE.white * next))
            open();
        }
        boxes.forEach((b, i) => {
          let needs = (cur.y ? b.gap : 0) + b.h;
          // A chapter name keeps two entries under it; the last entry never goes on alone.
          const with_ = b.head ? boxes.slice(1, 3) : i === boxes.length - 2 ? [boxes[i + 1]] : [];
          needs += with_.reduce((sum, x) => sum + x.gap + x.h, 0);
          if (cur.y && needs > cur.room - cur.y) {
            open();
            if (!b.head) put_(headBox(g, true));
          }
          put_(b);
        });
      }
      return columns;
    };
    const full = (n) => PAGE.height - (n < 2 ? INDEX.top : 0);
    const entriesOf = (cols) =>
      cols.reduce((n, c) => n + c.placed.filter(([b]) => !b.head).length, 0);
    const poured = pour(full);
    const sheets = Math.ceil(poured.length / 2);
    const few = sheets > 1 && entriesOf(poured.slice(2 * (sheets - 1))) < INDEX_FEW;
    const top = (n) => (n < 2 ? INDEX.top : 0);
    /** Columns that end at the same height: those of every page (`all`), or of the last page only. */
    const evenOut = (all) => {
      // `foot`: where a column may end at the lowest, measured from the head of the page.
      for (let foot = 100; foot < PAGE.height; foot += 6) {
        const evened = (n) => all || n >= 2 * (sheets - 1);
        const even = pour((n) => (evened(n) ? Math.min(foot - top(n), full(n)) : full(n)));
        if (even.length <= 2 * sheets) return even;
      }
      return poured;
    };
    const footOf = (cols) =>
      Math.max(...cols.slice(2 * (sheets - 1)).map((c, k) => top(2 * (sheets - 1) + k) + c.y));
    // `below`: px that the picture credits need under the index. Where they fit under one of
    // the two ways and not under the other, that way is taken: a page less, and no thin pages.
    const ways = few ? [evenOut(true), evenOut(false)] : [evenOut(false)];
    const columns =
      (below && ways.find((cols) => footOf(cols) + below <= PAGE.height + 0.5)) || ways[0];
    const pages = [];
    for (let n = 0; n < columns.length; n += 2) {
      const pair = columns.slice(n, n + 2);
      const top = n < 2 ? INDEX.top : 0;
      const html = pair
        .map((c, k) =>
          c.placed.map(([b, y]) => b.html(k * (colW + INDEX.gutter), top + y)).join(""),
        )
        .join("");
      const title = n
        ? ""
        : `<h1 id="exercises">${put(INDEX_TITLE, DISPLAY.contents, 0, PAGE.body, -8)}</h1>`;
      const foot = top + Math.max(...pair.map((c) => c.y));
      pages.push({
        kind: "index",
        head: bookTitle,
        body: `${title}<ul>${html}</ul>`,
        fill: foot / PAGE.height,
        foot,
        // judge.mjs: every column opens with the name of a chapter.
        headless: pair.filter((c) => !c.placed[0][0].head).length,
      });
    }
    return pages;
  }

  /** The sources of the pictures, in the order of the book, each with its page. */
  function creditPages(list, where, bookTitle, from = 0) {
    const st = { family: "Literata", size: 11.4, lh: 15.5, cls: "t-index" };
    const pages = [];
    let html = "";
    let y = from + 62;
    const flush = () => {
      const title = pages.length
        ? ""
        : `<h1 id="picture-credits">${put(CREDITS_TITLE, DISPLAY.contents, 0, PAGE.body, from - 8)}</h1>`;
      const body = `${title}<ul>${html}</ul>`;
      pages.push({ kind: "credits", head: bookTitle, body, fill: y / PAGE.height });
      html = "";
      y = 0;
    };
    const set = list.map((f) => ({
      f,
      lines: T.breakLines(f.block.source, st, { width: PAGE.body - 40, align: "left" }),
    }));
    // The white between the entries closes up a little rather than send two lines to a new page.
    const high = set.reduce((sum, e) => sum + e.lines.length * st.lh, 0);
    const room = (PAGE.height - from - 62 - high) / Math.max(1, set.length - 1);
    const gap = room >= 3 ? Math.min(5.5, room) : 5.5;
    for (const { f, lines } of set) {
      const own = lines.length * st.lh;
      if (y + own > PAGE.height + 0.5) flush();
      const page = figure(where[f.anchor], 0, 24, 0, "t-index");
      const said = lines.map((l, i) =>
        lineHtml(linePart(l, st, null, 40, PAGE.body - 40), i * st.lh),
      );
      html += `<li>${linked(f.anchor, y, own, `${page}${APART}${said.join("")}`)}</li>`;
      y += own + gap;
    }
    flush();
    return pages;
  }
  /** The height that a few credits take under the index, title and white above it included; 0 = a page of their own. */
  const CREDITS_UNDER = { above: 64, most: 6 };

  window.BookPages = { build };
})();
